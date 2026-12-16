import React from 'react'
import {
  ArrowUpRight,
  CaretDown,
  MagnifyingGlass,
  Graph,
  Database,
} from '@phosphor-icons/react'
import { tracks, chapters } from './advanced.js'
import './plans.css'

const icons = [MagnifyingGlass, Graph, Database]
export function PlanLinks({ openPlan, compact = false }) {
  return (
    <div className={compact ? 'plan-links compact' : 'plan-links'}>
      <div className="eyebrow">Advanced · Planned</div>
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

export function Plans({ track, openPlan }) {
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
      <div key={track} className="planned">
        <p>{entry}</p>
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
            {chapters[id].lessons.map(
              ({
                id,
                title,
                goal,
                predict,
                activity,
                result,
                transfer,
                refs,
              }) => (
                <details key={id}>
                  <summary>
                    <b>{id}</b>
                    {title}
                    <CaretDown />
                  </summary>
                  <div className="plan-body">
                    <p>{goal}</p>
                    <p className="predict">
                      <strong>Predict</strong> {predict}
                    </p>
                    <p>
                      <strong>Try it</strong> {activity}
                    </p>
                    <p>
                      <strong>What to notice</strong> {result}
                    </p>
                    <p>
                      <strong>New challenge</strong> {transfer}
                    </p>
                    <div className="plan-refs">
                      {refs.map(({ title, url }) => (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          key={url}
                        >
                          {title}
                          <ArrowUpRight />
                        </a>
                      ))}
                    </div>
                  </div>
                </details>
              ),
            )}
          </React.Fragment>
        ))}
        <p className="preview-note">
          These lesson plans are previews. Only playable lessons count toward
          your progress.
        </p>
      </div>
    </>
  )
}
