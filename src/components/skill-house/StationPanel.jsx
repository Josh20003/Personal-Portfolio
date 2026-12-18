import { useLayoutEffect, useRef, useState } from 'react'
import { machines } from '../../world/arcade'
import { bestScore, read } from '../../utils/storage'
import { stations } from '../../world/skillHouse'
import { mentorDialogue, reading, drills } from '../../data/academy'
import { skills } from '../../data/skills'
import { projects } from '../../data/projects'
import { safeLink } from '../../utils/links'
import { play } from '../../utils/SoundManager'
import Icon from '../Icon'

function Source({ href, children }) {
  return (
    safeLink(href) && (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children} <Icon name="external" size={15} />
      </a>
    )
  )
}

function Learned() {
  const [category, setCategory] = useState('All')
  const groups = Object.groupBy(
    skills.filter((s) => s.status === 'Unlocked'),
    (s) => s.category,
  )
  return (
    <>
      <label className="branch-choice">
        Subject
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All subjects</option>
          {Object.keys(groups).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {Object.entries(groups).map(
        ([name, entries]) =>
          (category === 'All' || category === name) && (
            <div key={name} className="folio-entry">
              <h3>{name}</h3>
              {entries.map((s) => (
                <details key={s.id}>
                  <summary>{s.name}</summary>
                  <p>{s.application}</p>
                  <small>{s.projects.map((p) => p.title).join(' · ')}</small>
                </details>
              ))}
            </div>
          ),
      )}
    </>
  )
}

function Training() {
  const [round, setRound] = useState(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const task = round?.tasks[index]
  const answered = answers[index] !== undefined
  const heading = useRef(null)
  useLayoutEffect(() => {
    heading.current.closest('.academy-panel').scrollTop = 0
    heading.current.focus({ preventScroll: true })
  }, [round, index])
  function reset(level) {
    setRound(level)
    setIndex(0)
    setAnswers([])
  }
  if (!round)
    return (
      <>
        <h3 ref={heading} tabIndex={-1}>
          Choose a training round
        </h3>
        <p>
          Pick one answer per question. You’ll get feedback after each choice and a score at the
          end.
        </p>
        {drills.map((d) => (
          <button className="training-level secondary" key={d.level} onClick={() => reset(d)}>
            <span>
              <strong>{d.level}</strong>
              <small>{d.tasks.map((t) => t.topic).join(' · ')}</small>
            </span>
            <Icon name="arrow" />
          </button>
        ))}
      </>
    )
  if (!task)
    return (
      <>
        <h3 ref={heading} tabIndex={-1} role="status">
          Score — {answers.filter((a, i) => round.tasks[i].correct === a).length} / {answers.length}
        </h3>
        <p>This practice round leaves the skill tree unchanged.</p>
        {round.tasks.map((q, i) => (
          <p key={q.topic} className="round-result">
            {q.topic} · {q.correct === answers[i] ? 'Correct' : 'Review'}
            <small>{q.options[q.correct]}</small>
          </p>
        ))}
        <div className="answers">
          <button className="primary" onClick={() => reset(round)}>
            Try again
          </button>
          <button className="secondary" onClick={() => reset(null)}>
            Change difficulty
          </button>
        </div>
      </>
    )
  return (
    <div key={index}>
      <small>
        {round.level} · Question {index + 1} of {round.tasks.length}
      </small>
      <h3 ref={heading} tabIndex={-1}>
        {task.topic}
      </h3>
      <p>{task.question}</p>
      {task.options.map((option, i) => (
        <button
          key={option}
          className="secondary practice-answer"
          disabled={answered}
          data-answer={
            answered && (task.correct === i ? 'correct' : answers[index] === i ? 'wrong' : '')
          }
          onClick={() => {
            setAnswers([...answers, i])
            play(i === task.correct ? 'confirm' : 'select')
          }}
        >
          {option}
        </button>
      ))}
      <div role="status">
        {answered && (
          <p className="training-feedback">
            <strong>{answers[index] === task.correct ? 'Correct. ' : 'Incorrect. '}</strong>
            {task.explanation}
          </p>
        )}
      </div>
      {answered && (
        <button className="primary" autoFocus onClick={() => setIndex(index + 1)}>
          {index + 1 === round.tasks.length ? 'See results' : 'Next question'}
        </button>
      )}
    </div>
  )
}

function Mentor({ close }) {
  const [line, setLine] = useState(0)
  const last = line === mentorDialogue.length - 1
  return (
    <>
      <div className="mentor-speech">
        <span className="elder talking" key={line} aria-hidden="true" />
        <p aria-live="polite">{mentorDialogue[line]}</p>
      </div>
      <div className="answers">
        {line > 0 && (
          <button className="secondary" onClick={() => setLine(line - 1)}>
            Previous
          </button>
        )}
        <button
          className="primary"
          onClick={() => {
            play('select')
            if (last) close()
            else setLine(line + 1)
          }}
        >
          {last ? 'Finish' : 'Next'} <Icon name="arrow" size={17} />
        </button>
      </div>
    </>
  )
}

function Milestones() {
  return (
    <>
      <h3>Project milestones</h3>
      {projects.map((p) => (
        <article className="folio-entry" key={p.id}>
          <h3>
            <Icon name="trophy" />
            {p.title}
          </h3>
          <p>{p.achievement || p.shortDescription}</p>
          <Source href={p.githubUrl}>View {p.title} source</Source>
        </article>
      ))}
    </>
  )
}

function Journal() {
  return reading.map(({ id, title, url }) => {
    const skill = skills.find((s) => s.id === id)
    return (
      <article key={id} className="folio-entry">
        <h3>{skill.name}</h3>
        <p>{skill.application}</p>
        <small>{skill.projects.map((p) => p.title).join(' · ')}</small>
        <Source href={url}>{title}</Source>
      </article>
    )
  })
}

const views = {
  learned: Learned,
  practice: Training,
  mentor: Mentor,
  badges: Milestones,
  research: Journal,
  library: Journal,
}
export default function StationPanel({ station, close, travel, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    ref.current.querySelector('button').focus({ preventScroll: true })
  }, [station.id])
  const View = views[station.id]
  return (
    <div
      className="academy-overlay"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && !e.repeat) {
          e.preventDefault()
          close()
        }
      }}
    >
      <div
        role="dialog"
        className={'academy-panel ' + station.id}
        aria-labelledby={'station-title-' + station.id}
        ref={ref}
      >
        <div className="folio-head">
          <h2 id={'station-title-' + station.id}>
            <Icon name={station.icon} size={26} />
            {station.name}
          </h2>
          <button className="control" aria-label="Close station" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {station.id === 'guide' ? (
          <div id="academy-guide" className="academy-guide">
            <p>Choose a destination or character to interact.</p>
            {!station.destinations && (
              <button
                onClick={() =>
                  travel({
                    id: 'adventurer',
                    name: 'Adventurer skills',
                    icon: 'sword',
                    sign: [854, 291],
                  })
                }
              >
                <Icon name="sword" />
                Adventurer skills
                <Icon name="arrow" size={16} />
              </button>
            )}
            {(station.destinations ?? stations).map((s) => (
              <button key={s.id} onClick={() => travel(s)}>
                <Icon name={s.icon} />
                {s.name}
                <Icon name="arrow" size={16} />
              </button>
            ))}
          </div>
        ) : (
          <div className="folio-body">
            {children ??
              (station.id === 'scores' ? (
                machines.map((m) => {
                  const best =
                    m.id === 'snake' ? bestScore() : Number(read('village.arcade.' + m.id))
                  return (
                    <article className="folio-entry" key={m.id}>
                      <h3>
                        {m.name} · {best}
                      </h3>
                      <p>{best > 0 ? '★ First score earned' : 'Set a score to earn a star'}</p>
                    </article>
                  )
                })
              ) : station.visitor ? (
                <p>
                  {station.pet && '♥ '}
                  {station.line}
                </p>
              ) : (
                <View close={close} />
              ))}
          </div>
        )}
      </div>
    </div>
  )
}
