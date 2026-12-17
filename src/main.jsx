import { workshops, workshopAfter } from './fieldwork.js'
import { Workshop } from './Workshop.jsx'
import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  SidebarSimple,
  BookOpen,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
  ArrowCounterClockwise,
  ArrowsOutSimple,
  ArrowsInSimple,
  CaretRight,
  CaretDown,
  Check,
  Lightbulb,
  MapTrifold,
  Plant as Sprout,
  Key,
  Graph,
  PuzzlePiece,
  Path,
  X,
  CursorClick,
  CheckCircle,
  MagnifyingGlass,
  ArrowUpRight,
  WarningCircle,
} from '@phosphor-icons/react'
import { Bud, Hills } from './art'
import { ProgressPanel } from './ProgressPanel.jsx'
import { Lab } from './Lab.jsx'
import { labKeys, validLabs, countLabs, recommendLab } from './labs.js'
import { PlanLinks, Plans, RepairLink } from './Plans.jsx'
import { lessons, glossary } from './course'
import { initial, advance, restoreProgress, taskPrompt } from './model'
import { Exercise } from './Exercises'
import './style.css'
import { Shop } from './Shop.jsx'

import { LearningPath, CheckIn } from './Path.jsx'
import { stages, stageFor, bridges, nextLesson } from './guidance'
const icons = [Sprout, Key, Graph]

const number = (i) => String(i + 1).padStart(2, '0')
const storageKey = 'tablebud-v1'
function load() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {}
  } catch {
    return {}
  }
}
const saved = restoreProgress(load())
const narrow = () => window.matchMedia('(max-width: 800px)').matches

function Panel({
  type,
  close,
  go,
  completed,
  showPath,
  onPass,
  openPlan,
  progressProps,
  launch,
  progress,
}) {
  const dialog = useRef()
  const [term, setTerm] = useState('')
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  const entries = Object.entries(glossary).filter((row) =>
    row.join(' ').toLowerCase().includes(term.trim().toLowerCase()),
  )
  const planning = type.plan !== undefined
  useEffect(() => {
    dialog.current.scrollTop = 0
  }, [type])
  return (
    <dialog
      ref={dialog}
      className={planning ? 'plans' : undefined}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      aria-labelledby="panel-title"
    >
      <div className="panel">
        <div className="panel-top flex items-center justify-between">
          <h2 id="panel-title">
            {type === 'progress'
              ? 'Your progress'
              : planning
                ? 'Advanced lessons'
                : type === 'placement'
                  ? 'Find my starting point'
                  : type.check !== undefined
                    ? stages[type.check].review
                    : type === 'glossary'
                      ? 'Glossary'
                      : 'Course roadmap'}
          </h2>
          <button className="icon" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {type === 'progress' ? (
          <ProgressPanel {...progressProps} />
        ) : planning ? (
          <Plans
            {...{ progress, launch }}
            track={type.plan}
            openPlan={openPlan}
          />
        ) : type === 'placement' || type.check !== undefined ? (
          <CheckIn
            mode={type.check ?? type}
            {...{ go, completed, showPath, onPass }}
          />
        ) : type === 'glossary' ? (
          <>
            <label className="search flex items-center gap-2">
              <MagnifyingGlass size={20} />
              <input
                aria-label="Search glossary"
                placeholder="Search terms or definitions"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              />
            </label>
            <dl>
              {entries.map(([word, meaning]) => (
                <div key={word}>
                  <dt>{word}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
            {!entries.length && <p>No matching terms. Try “key” or “row”.</p>}
          </>
        ) : (
          <>
            <p>
              Start with a single plant and work toward reviewing a complete
              database. All 44 lessons are interactive. Expand a chapter to
              explore its exercises.
            </p>
            <h3>Available now</h3>
            {stages.map(({ name, title, ids }) => (
              <details key={name}>
                <summary>
                  {name} · {title}
                  <CaretDown />
                </summary>
                {ids.map((i) => (
                  <React.Fragment key={i}>
                    <button onClick={() => go(i)} className="road-row">
                      <b>{number(i)}</b>
                      {lessons[i].title}
                      {completed.includes(i) ? <CheckCircle /> : <ArrowRight />}
                    </button>
                    {workshopAfter(i + 1) && (
                      <button
                        onClick={() => launch(workshopAfter(i + 1))}
                        className="road-row"
                      >
                        Practice · {workshops[workshopAfter(i + 1)].title}
                        {progress[workshopAfter(i + 1)]?.done ? (
                          <CheckCircle />
                        ) : (
                          <ArrowRight />
                        )}
                      </button>
                    )}
                  </React.Fragment>
                ))}
              </details>
            ))}
            <PlanLinks openPlan={openPlan} />
          </>
        )}
      </div>
    </dialog>
  )
}

function App() {
  const readView = () =>
    location.hash.startsWith('#lab/') &&
    (labKeys.includes(location.hash.slice(5)) ||
      Object.hasOwn(workshops, location.hash.slice(5)))
      ? location.hash.slice(1)
      : location.hash === '#playground'
        ? 'playground'
        : location.hash === '#lesson'
          ? 'lesson'
          : 'path'
  const [view, setView] = useState(readView)
  const inLab = view.startsWith('lab/')
  const labId = view.slice(4)
  const [progress, setProgress] = useState(
    validLabs(saved.labs) ? saved.labs : {},
  )
  const launch = (id) => navigate('lab/' + id)
  const playing = view === 'playground'
  const overview = view === 'path'
  const [checks, setChecks] = useState(saved.checks || [])
  function changeView(page) {
    setView(page)
    setWide(false)
    setPanel('')
    if (narrow()) setNav(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const sync = () => changeView(readView())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  function navigate(page) {
    if (view !== page) location.hash = page
    changeView(page)
  }
  const toggleShop = (enable) => navigate(enable ? 'playground' : 'lesson')
  const showPath = () => navigate('path')
  const openPlan = (plan) => setPanel({ plan })
  const openCheck = (stage) =>
    setPanel(stage === 'placement' ? stage : { check: stage })
  const [index, setIndex] = useState(saved.index ?? 0)
  const [history, setHistory] = useState(saved.history || {})
  const [completed, setCompleted] = useState(saved.completed || [])
  const [night, setNight] = useState(saved.night || false)
  const [hint, setHint] = useState(false)
  const [panel, setPanel] = useState('')
  const [wide, setWide] = useState(false)
  const [nav, setNav] = useState(!narrow())
  const [storageError, setStorageError] = useState(false)
  const chapter = stageFor(index)
  const stage = stages[chapter]
  const [open, setOpen] = useState([chapter])
  const lesson = lessons[index]
  const state = history[index] || initial()
  const done = state.step === lesson.steps.length
  const nextId = nextLesson(index, completed)
  const stageDone = stage.ids.every((id) => completed.includes(id))
  const stageEnd = stageDone
  const last = nextId === null
  const interlude = workshopAfter(index + 1)
  const upcomingPractice = interlude && !progress[interlude]?.done
  const nextLabel = upcomingPractice
    ? 'Next practice'
    : last
      ? recommendLab(progress)
        ? 'Continue advanced'
        : 'Learning path'
      : nextId === index + 1
        ? 'Next lesson'
        : 'Resume course'
  const upcoming = upcomingPractice
    ? workshops[interlude].goal
    : last
      ? index === lessons.length - 1
        ? bridges[index]
        : 'Try the practice activity in a library to see how the idea carries over.'
      : nextId === index + 1
        ? bridges[index]
        : 'Here’s the next unfinished lesson in your path.'

  const instruction = taskPrompt(index, state)
  const taskRef = useRef()
  function revealTask() {
    requestAnimationFrame(() =>
      taskRef.current?.scrollIntoView({ block: 'nearest' }),
    )
  }
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          fkVersion: 2,
          labs: progress,
          index,
          history,
          completed,
          night,
          checks,
        }),
      )
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [index, history, completed, night, checks, progress])
  useEffect(() => {
    function key(e) {
      if (e.key === 'Escape' && !panel) {
        if (wide) setWide(false)
        else if (narrow()) setNav(false)
      }
    }
    function resize() {
      setNav(!narrow())
    }
    const query = window.matchMedia('(max-width: 800px)')
    query.addEventListener('change', resize)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      query.removeEventListener('change', resize)
    }
  }, [panel, wide])
  function go(i) {
    toggleShop(false)
    setIndex(i)
    setHint(false)
    setOpen([stageFor(i)])
  }
  const controls = useRef()
  function revealControls() {
    requestAnimationFrame(() =>
      controls.current?.scrollIntoView({ block: 'nearest' }),
    )
  }
  function action(value) {
    const next = advance(index, state, value)
    if (next.step === lesson.steps.length && !completed.includes(index))
      setCompleted([...completed, index])
    if (next.step !== state.step) setHint(false)
    if (next.step === lesson.steps.length) revealControls()
    else if (next.step !== state.step || next.error || index === 9) revealTask()
    setHistory({ ...history, [index]: next })
  }
  function reset() {
    setHistory({ ...history, [index]: initial() })
    revealTask()
    setHint(false)
  }
  function next() {
    if (upcomingPractice) return launch(interlude)
    if (last)
      recommendLab(progress) ? launch(recommendLab(progress)) : showPath()
    else go(nextId)
  }
  return (
    <div className={'app ' + (night ? 'night ' : '') + (wide ? 'wide' : '')}>
      {nav && !wide && (
        <>
          <button
            className="scrim"
            aria-label="Hide course outline"
            onClick={() => setNav(false)}
          />
          <aside>
            <div className="brand flex items-center">
              <Bud className="logo" />
              Tablebud
              <button
                onClick={() => setNav(false)}
                aria-label="Close sidebar"
                className="icon mobile ml-auto"
              >
                <X size={20} />
              </button>
            </div>
            <nav>
              <button
                className={
                  'chapter-btn path-btn flex items-center ' +
                  (overview ? 'lab-current' : '')
                }
                onClick={showPath}
              >
                <Path size={21} weight="duotone" /> Learning path
              </button>
              <h2>Course outline</h2>
              {stages.map(({ name, ids }, c) => {
                const Icon = icons[c],
                  expanded = open.includes(c)
                return (
                  <div className="chapter" key={name}>
                    <button
                      className={
                        'chapter-btn flex items-center ' +
                        (c === chapter && view === 'lesson' ? 'current' : '')
                      }
                      aria-expanded={expanded}
                      onClick={() =>
                        setOpen(
                          expanded ? open.filter((x) => x !== c) : [...open, c],
                        )
                      }
                    >
                      <Icon
                        size={21}
                        weight={
                          c === chapter && view === 'lesson'
                            ? 'duotone'
                            : 'regular'
                        }
                      />
                      {name}
                      {ids.every((id) => completed.includes(id)) && (
                        <CheckCircle size={16} weight="fill" />
                      )}
                      {expanded ? (
                        <CaretDown className="ml-auto" size={15} />
                      ) : (
                        <CaretRight className="ml-auto" size={15} />
                      )}
                    </button>
                    {expanded && (
                      <div className="lesson-list">
                        {ids.map((i) => (
                          <React.Fragment key={i}>
                            <button
                              key={i}
                              aria-current={
                                i === index && view === 'lesson'
                                  ? 'step'
                                  : undefined
                              }
                              onClick={() => go(i)}
                              className={
                                'lesson-link flex items-center ' +
                                (i === index && view === 'lesson'
                                  ? 'active '
                                  : '') +
                                (completed.includes(i) ? 'complete' : '')
                              }
                            >
                              <span className="dot">
                                {completed.includes(i) && (
                                  <Check size={11} weight="bold" />
                                )}
                              </span>
                              {lessons[i].title}
                            </button>
                            {workshopAfter(i + 1) && (
                              <button
                                className={
                                  'lesson-link flex items-center ' +
                                  (labId === workshopAfter(i + 1)
                                    ? 'active'
                                    : '')
                                }
                                onClick={() => launch(workshopAfter(i + 1))}
                              >
                                <span className="dot">
                                  {progress[workshopAfter(i + 1)]?.done && (
                                    <Check size={11} />
                                  )}
                                </span>
                                {workshops[workshopAfter(i + 1)].title}
                              </button>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
              <PlanLinks compact openPlan={openPlan} />
              <button
                className={
                  'chapter-btn flex items-center ' +
                  (playing ? 'lab-current' : '')
                }
                onClick={() => {
                  toggleShop(true)
                  if (narrow()) setNav(false)
                }}
              >
                <PuzzlePiece size={21} weight="duotone" />
                Playground
              </button>
              <button
                className="road flex items-center"
                onClick={() => setPanel('roadmap')}
              >
                <MapTrifold size={21} />
                Course roadmap
                <ArrowUpRight size={16} className="ml-auto" />
              </button>
            </nav>
            <div className="progress mt-auto">
              <div className="flex items-center justify-between">
                <span>Course progress</span>
                <span>{completed.length + countLabs(progress)} / 44</span>
              </div>
              <progress
                max={44}
                value={completed.length + countLabs(progress)}
                aria-label="Lessons completed"
              />
              <button
                className="save-open"
                onClick={() => setPanel('progress')}
              >
                Manage progress <ArrowUpRight size={15} />
              </button>
              {storageError && (
                <small>Progress is available for this session only.</small>
              )}
            </div>
            <Hills />
          </aside>
        </>
      )}
      <div className="main min-w-0 flex-1">
        {!wide && (
          <header className="flex items-center">
            <button
              className="icon"
              aria-label="Toggle sidebar"
              onClick={() => setNav(!nav)}
            >
              <SidebarSimple size={22} />
            </button>
            <span className="divider" />
            <button className="course path-crumb" onClick={showPath}>
              Relational databases
            </button>
            <CaretRight className="course" size={14} />
            <strong>
              {inLab
                ? Object.hasOwn(workshops, labId)
                  ? 'Foundation practice'
                  : labId.startsWith('fix')
                    ? 'Troubleshooting'
                    : 'Advanced labs'
                : playing
                  ? 'Playground'
                  : overview
                    ? 'Learning path'
                    : stage.name}
            </strong>
            <button
              className="glossary ml-auto flex items-center gap-2"
              aria-label="Glossary"
              onClick={() => setPanel('glossary')}
            >
              <BookOpen size={19} />
              <span>Glossary</span>
            </button>
            <span className="divider" />
            <button
              className="icon"
              aria-label={night ? 'Use light theme' : 'Use dark theme'}
              onClick={() => setNight(!night)}
            >
              {night ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </header>
        )}
        {inLab && Object.hasOwn(workshops, labId) ? (
          <Workshop
            key={labId}
            id={labId}
            {...{ progress, launch, go }}
            home={showPath}
            save={(s) => setProgress({ ...progress, [labId]: s })}
          />
        ) : inLab ? (
          <Lab
            key={labId}
            id={labId}
            {...{ progress, launch, openPlan, go }}
            home={showPath}
            save={(s) => setProgress({ ...progress, [labId]: s })}
          />
        ) : overview ? (
          <LearningPath
            {...{
              index,
              history,
              completed,
              checks,
              go,
              openCheck,
              openPlan,
              launch,
              progress,
            }}
            roadmap={() => setPanel('roadmap')}
          />
        ) : playing ? (
          <Shop back={() => toggleShop(false)} />
        ) : (
          <main key={index}>
            {!wide && (
              <section>
                <button className="eyebrow path-crumb" onClick={showPath}>
                  {stage.name} · Lesson {stage.ids.indexOf(index) + 1} of{' '}
                  {stage.ids.length}
                </button>
                <h1>{lesson.title}</h1>
                <p className="intro">
                  {(index === 11 && state.step >= 3
                    ? 'Try the same idea in a new setting. A library wants to track the **current address** of each branch. Each book belongs to one branch. Think about what happens when the last book leaves.'
                    : lesson.intro
                  )
                    .split('**')
                    .map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))}
                </p>
              </section>
            )}
            <div className="canvas">
              <div
                ref={taskRef}
                className="toolbar activity-task flex items-center"
              >
                <div
                  className="task flex items-center gap-2.5"
                  aria-live="polite"
                >
                  {done ? (
                    <CheckCircle size={21} weight="fill" />
                  ) : (
                    <CursorClick size={21} weight="bold" />
                  )}
                  {done ? (
                    last && completed.length === lessons.length ? (
                      'You’ve completed all 12 foundation lessons!'
                    ) : (
                      'Lesson complete'
                    )
                  ) : (
                    <div>
                      <span className="eyebrow">
                        {index === 9
                          ? 'Link'
                          : lesson.steps.length === 1
                            ? 'Your task'
                            : 'Step'}
                        {lesson.steps.length > 1 &&
                          ' ' + (state.step + 1) + ' of ' + lesson.steps.length}
                      </span>
                      {instruction}
                    </div>
                  )}
                </div>
                <button
                  className="icon ml-auto"
                  onClick={reset}
                  aria-label="Reset exercise"
                  title="Reset exercise"
                >
                  <ArrowCounterClockwise size={19} />
                </button>
                <button
                  className="icon"
                  onClick={() => setWide(!wide)}
                  aria-label={wide ? 'Exit focus mode' : 'Expand exercise'}
                  title={wide ? 'Exit focus mode' : 'Expand exercise'}
                >
                  {wide ? (
                    <ArrowsInSimple size={19} />
                  ) : (
                    <ArrowsOutSimple size={19} />
                  )}
                </button>
              </div>
              {state.error && (
                <div className="feedback error" role="alert">
                  <WarningCircle size={20} />
                  {state.message}
                </div>
              )}
              <div className="work">
                <Exercise
                  {...{ index, state, action, done }}
                  order={history[0]?.added}
                />
              </div>
            </div>
            <div aria-live="polite">
              {state.message && !state.error && (
                <div className="feedback">
                  <span>
                    <CheckCircle size={20} />
                  </span>
                  {state.message}
                </div>
              )}
            </div>
            {hint && !done && (
              <div className="feedback hint">
                <span>
                  <Lightbulb size={20} />
                </span>
                {lesson.hints[state.step]}
              </div>
            )}
            {done && (
              <div className="bridge">
                <div>
                  <div className="eyebrow">
                    {stageDone
                      ? stage.name + ' complete'
                      : last
                        ? 'Foundations complete'
                        : nextId === index + 1
                          ? 'Up next'
                          : 'Continue learning'}
                  </div>
                  <p>
                    {stageDone ? stage.outcome + ' ' : ''}
                    {upcoming}
                  </p>
                  {upcomingPractice ? (
                    <button className="next-title" onClick={next}>
                      {workshops[interlude].title} <ArrowRight size={16} />
                    </button>
                  ) : (
                    !last && (
                      <button className="next-title" onClick={next}>
                        {stageFor(nextId) !== chapter
                          ? stages[stageFor(nextId)].name + ' · '
                          : ''}
                        {lessons[nextId].title}
                        <ArrowRight size={16} />
                      </button>
                    )
                  )}
                </div>
                {stageEnd && (
                  <button
                    className="practice-btn"
                    onClick={() => openCheck(chapter)}
                  >
                    <BookOpen size={18} />
                    {checks.includes(chapter)
                      ? 'Repeat practice'
                      : 'Try a new example'}
                  </button>
                )}
              </div>
            )}
            {done && stageEnd && (
              <div className="lab-menu">
                <RepairLink
                  {...{ progress, launch }}
                  after={stage.ids.at(-1) + 1}
                />
              </div>
            )}
            <footer ref={controls} className="flex items-center">
              {index > 0 && (
                <button
                  className="back flex items-center gap-2"
                  aria-label="Back"
                  onClick={() => go(index - 1)}
                >
                  <ArrowLeft size={18} />
                  <span>Back</span>
                </button>
              )}
              {!done && (
                <button
                  className="hint-btn flex items-center gap-2"
                  aria-expanded={hint}
                  onClick={() => {
                    setHint(!hint)
                    if (!hint) revealControls()
                  }}
                >
                  <Lightbulb size={19} />
                  {hint ? 'Hide hint' : 'Show hint'}
                </button>
              )}
              {index >= 5 && index <= 8 && (
                <button
                  className="hint-btn flex items-center gap-2"
                  onClick={() => toggleShop(true)}
                  aria-label="Open playground"
                >
                  <PuzzlePiece size={20} />
                  <span className="hidden sm:inline">Playground</span>
                </button>
              )}
              {done && (
                <button
                  className="hint-btn flex items-center gap-2"
                  onClick={reset}
                >
                  <ArrowCounterClockwise size={18} />
                  Try again
                </button>
              )}
              {done && (
                <button
                  className="primary flex items-center gap-3 ml-auto"
                  onClick={next}
                >
                  {nextLabel}
                  <ArrowRight size={19} weight="bold" />
                </button>
              )}
            </footer>
          </main>
        )}
      </div>
      {panel && (
        <Panel
          type={panel}
          {...{ progress, launch }}
          progressProps={{
            current: { index, checks, history, completed, labs: progress },
            storageError,
            apply: (merged) => {
              setProgress(merged.labs || {})
              setHistory(merged.history)
              setCompleted(merged.completed)
              setChecks(merged.checks)
              setIndex(merged.index)
              setHint(false)
              setOpen([stageFor(merged.index)])
              if (view === 'lesson' && merged.index !== index)
                window.scrollTo(0, 0)
            },
          }}
          openPlan={openPlan}
          showPath={showPath}
          onPass={(c) => {
            if (!checks.includes(c)) setChecks([...checks, c])
          }}
          close={() => setPanel('')}
          go={go}
          completed={completed}
        />
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
