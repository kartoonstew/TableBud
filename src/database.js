import init from 'sql.js'
import binary from 'sql.js/dist/sql-wasm-browser.wasm?url&inline'
import schema from '../research/shop.sql?raw'

let instance
export function database() {
  if (!instance) {
    const wasmBinary = Uint8Array.from(atob(binary.split(',')[1]), (c) =>
      c.charCodeAt(0),
    )
    instance = init({ wasmBinary }).then((SQL) => {
      const db = new SQL.Database()
      db.run(schema)
      return db
    })
  }
  return instance
}
// Guided reports use generated SELECT statements. Practice trials roll back changes to this shared fixture.
export function report(db, sql, title) {
  const stmt = db.prepare(sql)
  try {
    const columns = stmt.getColumnNames(),
      rows = []
    while (stmt.step()) rows.push(stmt.get())
    return { title, columns, rows }
  } finally {
    stmt.free()
  }
}
