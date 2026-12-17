import { workshops } from './fieldwork.js'
import { countLabs } from './labs.js'
import React, { useEffect, useRef, useState } from 'react'
import {
  DownloadSimple,
  UploadSimple,
  CheckCircle,
} from '@phosphor-icons/react'
import { stages } from './guidance.js'
import { lessons } from './course.js'
import {
  backupLimit,
  exportProgress,
  readProgress,
  mergeProgress,
} from './progress.js'

export function ProgressPanel({ current, storageError, apply }) {
  const input = useRef()
  const [incoming, setIncoming] = useState(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const result = useRef()
  useEffect(() => {
    result.current?.scrollIntoView({ block: 'nearest' })
  }, [incoming, error, notice])
  const merged = incoming && mergeProgress(current, incoming)
  function download() {
    const url = URL.createObjectURL(
      new Blob([exportProgress(current)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download =
      'Tablebud-progress-' + new Date().toISOString().slice(0, 10) + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  async function selectFile(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    setError(false)
    setNotice('')
    setIncoming(null)
    setBusy(true)
    try {
      if (file.size > backupLimit) throw new Error('Too large')
      setIncoming(readProgress(await file.text()))
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="save-panel">
      <p>
        {storageError
          ? 'Browser storage is unavailable. Download a backup before closing this tab.'
          : 'Tablebud saves automatically in this browser. Clearing site data or leaving private browsing can erase your progress.'}
      </p>
      <div className="save-summary">
        {stages.map(({ ids, name }, i) => {
          const n = ids.filter((id) => current.completed.includes(id)).length
          return (
            <div key={name}>
              <strong>{name}</strong>
              <span>
                {n} / {ids.length} lessons
              </span>
              <span>
                {current.checks.includes(i) ? (
                  <>
                    <CheckCircle weight="fill" /> Practice done
                  </>
                ) : (
                  'Practice open'
                )}
              </span>
            </div>
          )
        })}
        <div>
          <strong>Practice</strong>
          <span>
            {
              Object.keys(workshops).filter((k) => current.labs?.[k]?.done)
                .length
            }{' '}
            / 4 workshops
          </span>
          <span>
            {Object.values(current.labs || {}).filter((x) => x.earned).length} /
            39 independent tasks
          </span>
        </div>
        <div>
          <strong>Advanced labs</strong>
          <span>{countLabs(current.labs)} / 32 lessons</span>
          <span>{countLabs(current.labs, true)} / 7 repairs</span>
        </div>
      </div>
      <h3>Move to another device</h3>
      <p>
        Download a backup here, then import the file in Tablebud on your other
        device. Each browser keeps its own copy. Playground changes are
        temporary.
      </p>
      <div className="save-actions">
        <button className="primary" onClick={download}>
          <DownloadSimple />
          Download backup
        </button>
        <input
          type="file"
          hidden
          accept=".json,application/json"
          onChange={selectFile}
          ref={input}
        />
        <button disabled={busy} onClick={() => input.current.click()}>
          <UploadSimple />
          Import backup
        </button>
      </div>
      {error && (
        <p ref={result} role="alert">
          That file couldn’t be read. Choose a Tablebud progress JSON file. Your
          progress is unchanged.
        </p>
      )}
      {merged && (
        <div ref={result} className="save-preview" aria-live="polite">
          <strong>Merge this backup?</strong>
          <p>
            You’ll have {merged.completed.length + countLabs(merged.labs)} of 44
            lessons, {countLabs(merged.labs, true)} of 7 repairs and{' '}
            {merged.checks.length} of {stages.length} practices complete. We’ll
            keep the furthest step in each lesson and use the backup’s place in
            the course.
          </p>
          <p>Foundation lesson in backup · {lessons[incoming.index].title}</p>
          <div className="save-actions">
            <button
              className="primary"
              onClick={() => {
                apply(merged)
                setNotice('Progress merged. Open Learning path to continue.')
                setIncoming(null)
              }}
            >
              Merge progress
            </button>
            <button onClick={() => setIncoming(null)}>Cancel</button>
          </div>
        </div>
      )}
      {notice && (
        <p ref={result} role="status">
          {notice}
        </p>
      )}
    </div>
  )
}
