import React from 'react'
import {
  ArrowUpRight,
  CaretDown,
  CheckCircle,
  Wrench,
  ArrowRight,
  MagnifyingGlass,
  Graph,
  Database,
} from '@phosphor-icons/react'
import { tracks, chapters } from './advanced.js'
import { labs, optionalLab } from './labs.js'
import './plans.css'

const icons = [MagnifyingGlass, Graph, Database]
export function PlanLinks({ openPlan, compact = false }) {
  return (
    <div className={compact ? 'plan-links compact' : 'plan-links'}>
      <div className="eyebrow">Advanced labs</div>
      {tracks.map(({ name, chapters: ids }, i) => {
        const Icon = icons[i]
        return (
          <button key={name} onClick={() => openPlan(i)}>
            <Icon size={compact ? 17 : 20} />
            <strong>{name}</strong>
            {!compact && (
              <span>
                {ids.reduce((n, id) => n + chapters[id].lessons.length, 0)}{' '}
                lessons
              </span>
            )}
            <ArrowUpRight size={15} />
          </button>
        )
      })}
    </div>
  )
}

export function Plans({ track, openPlan, launch, progress }) {
  const { entry, scenario, chapters: ids } = tracks[track]
  return (
    <>
      <div className="plan-switch" role="group" aria-label="Advanced topics">
        {tracks.map(({ name }, i) => (
          <button
            key={name}
            aria-pressed={track === i}
            onClick={() => openPlan(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div key={track} className="planned lab-menu">
        <p>{entry}</p>
        {track === 0 && (
          <button className="road-row" onClick={() => launch('firstSql')}>
            Start with SELECT, FROM and WHERE <ArrowRight />
          </button>
        )}
        <details className="brief">
          <summary>
            About this scenario
            <CaretDown />
          </summary>
          <p>{scenario}</p>
        </details>
        {ids.map((id) => (
          <React.Fragment key={id}>
            <h3>{chapters[id].name}</h3>
            {chapters[id].lessons.map(({ id, title }) => (
              <button key={id} className="road-row" onClick={() => launch(id)}>
                <b>{id}</b>
                {title}
                {optionalLab(id) ? ' · Optional' : ''}
                <span>
                  {progress[id]?.done
                    ? progress[id]?.earned
                      ? 'Review'
                      : 'New challenge'
                    : progress[id]?.step
                      ? 'Continue'
                      : ''}
                </span>
                {progress[id]?.done ? (
                  <CheckCircle weight="fill" />
                ) : (
                  <ArrowRight />
                )}
              </button>
            ))}
            <RepairLink
              {...{ progress, launch }}
              after={chapters[id].lessons.at(-1).id}
            />
          </React.Fragment>
        ))}
      </div>
    </>
  )
}
export function RepairLink({ after, progress, launch }) {
  const id = 'fix' + after
  return (
    <button className="road-row repair-link" onClick={() => launch(id)}>
      {progress[id]?.done ? <CheckCircle weight="fill" /> : <Wrench />}
      <div>
        <strong>Troubleshoot · {labs[id].title}</strong>
        {progress[id]?.done && !progress[id]?.earned && ' · New challenge'}
      </div>
      <ArrowRight />
    </button>
  )
}
