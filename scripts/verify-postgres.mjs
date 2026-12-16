// This optional check creates its own short-lived cluster using a private Unix socket.
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { reports } from '../research/reports.js'

const dir = mkdtempSync('/tmp/tablebud-')
const data = dir + '/data'
const args = [
  '-X',
  '-qAt',
  '-h',
  dir,
  '-d',
  'postgres',
  '-U',
  'test_owner',
  '-p',
  '5432',
  '-v',
  'ON_ERROR_STOP=1',
]
const env = {
  PATH: process.env.PATH,
  LANG: 'C',
  PGCONNECT_TIMEOUT: '3',
  PGOPTIONS: '-c statement_timeout=10000',
}
function run(cmd, args, input) {
  return execFileSync(cmd, args, { env, input, encoding: 'utf8' }).trim()
}
const sql = (text) => run('psql', args, text)
let started = false
try {
  run('initdb', [
    '-D',
    data,
    '-U',
    'test_owner',
    '--locale=C',
    '--encoding=UTF8',
    '--auth-local=trust',
    '--auth-host=reject',
  ])
  run('pg_ctl', [
    '-D',
    data,
    '-l',
    dir + '/log',
    '-o',
    '-p 5432 -k ' + dir + " -c listen_addresses=''",
    '-w',
    'start',
  ])
  started = true
  console.log(sql('SHOW server_version'))
  const fixture = readFileSync(
    new URL('../research/shop.sql', import.meta.url),
    'utf8',
  )
  for (const [lesson, query, expected] of reports) {
    const actual = sql(
      fixture + '\nCOPY (' + query + ") TO STDOUT WITH NULL AS 'NULL'\x3b",
    )
    assert.equal(
      actual,
      expected.map((row) => row.map((v) => v ?? 'NULL').join('\t')).join('\n'),
      'Lesson ' + lesson + ' · ' + query,
    )
  }
  console.log(reports.length + ' report checks passed')
  sql(
    'CREATE TABLE stock(item_id integer primary key,qty integer check(qty>=0)); INSERT INTO stock VALUES(12,1);',
  )
  const change =
    'UPDATE stock SET qty=qty-1 WHERE item_id=12 AND qty>0 RETURNING item_id;'
  for (const outcome of ['COMMIT', 'ROLLBACK']) {
    sql('UPDATE stock SET qty=1;')
    const a = spawn('psql', args, { env })
    const closed = once(a, 'close')
    try {
      a.stdin.write('BEGIN ISOLATION LEVEL READ COMMITTED; ' + change + '\n')
      const [first] = await once(a.stdout, 'data')
      assert.equal(first.toString().trim(), '12')
      const b = spawn('psql', args, {
        env: { ...env, PGAPPNAME: 'second_buyer' },
      })
      let rows = ''
      b.stdout.on('data', (chunk) => {
        rows += chunk
      })
      const second = once(b, 'close')
      b.stdin.end(
        'BEGIN ISOLATION LEVEL READ COMMITTED; ' + change + ' COMMIT;',
      )
      let waiting = false
      for (let i = 0; i < 60 && !waiting; i++) {
        waiting =
          sql(
            "SELECT count(*) FROM pg_stat_activity WHERE application_name='second_buyer' AND wait_event_type='Lock';",
          ) === '1'
        if (!waiting) await delay(25)
      }
      assert.ok(waiting, 'The second buyer should wait on a lock')
      a.stdin.end(outcome + ';\n')
      assert.equal((await closed)[0], 0)
      assert.equal((await second)[0], 0)
      assert.equal(rows.trim(), outcome === 'COMMIT' ? '' : '12')
      assert.equal(sql('SELECT qty FROM stock;'), '0')
      console.log(
        'First buyer ' +
          outcome +
          ' · second buyer claimed ' +
          (rows.trim() ? 1 : 0) +
          ' pot',
      )
    } finally {
      if (a.exitCode === null) a.kill()
    }
  }
} finally {
  if (started) run('pg_ctl', ['-D', data, '-m', 'immediate', '-w', 'stop'])
  rmSync(dir, { force: true, recursive: true })
}
