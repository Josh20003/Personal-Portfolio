import { useLayoutEffect, useRef, useState } from 'react'
import { projects } from '../../data/projects'
import { skills } from '../../data/skills'
import { stages, stations, developerDialogue } from '../../world/projectsHouse'
import { play } from '../../utils/SoundManager'
import Icon from '../Icon'
import StationPanel from '../skill-house/StationPanel'
import { ProjectStory, ProjectLinks } from '../projects/ProjectCard'
import './ProjectsPanel.css'

const desk = stations.find((s) => s.id === 'details')
const technologies = skills.filter((skill) => skill.projects.length)
const categories = Object.groupBy(technologies, (t) => t.category)

function ProjectPicker({ selected, select }) {
  return (
    <label className="branch-choice project-choice">
      Project
      <select
        value={selected.id}
        onChange={(e) => select(projects.find((p) => p.id === e.target.value))}
      >
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
    </label>
  )
}

function Featured({ inspect }) {
  return (
    <div className="project-shelf">
      {projects.map((p) => (
        <button
          className="project-preview"
          key={p.id}
          onClick={() => inspect(p)}
          aria-label={'Inspect ' + p.title}
        >
          <img alt="" src={p.image} />
          <span>
            <small>{p.category}</small>
            <strong>{p.title}</strong>
            <span>{p.shortDescription}</span>
            <small>{p.technologies.join(' · ')}</small>
          </span>
          <Icon name="turn" size={18} />
        </button>
      ))}
    </div>
  )
}

function Stack({ tech, choose, inspect }) {
  const matches = tech.projects
  return (
    <div className="stack-view">
      <label className="branch-choice compact-tool">
        Technology
        <select
          value={tech.name}
          onChange={(e) => {
            choose(technologies.find((item) => item.name === e.target.value))
            play('select')
          }}
        >
          {Object.entries(categories).map(([category, list]) => (
            <optgroup label={category} key={category}>
              {list.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <div className="tool-groups">
        {Object.entries(categories).map(([category, list]) => (
          <div key={category}>
            <small>{category}</small>
            {list.map((t) => (
              <button
                key={t.name}
                className="tool-chip"
                aria-pressed={t === tech}
                onClick={() => {
                  choose(t)
                  play('select')
                }}
              >
                {/^[A-Z]+$/.test(t.icon) ? (
                  <b aria-hidden="true">{t.icon}</b>
                ) : (
                  <Icon name={t.icon} size={17} />
                )}
                {t.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="related-work" aria-live="polite">
        <h3>{tech.name}</h3>
        <p>{tech.description}</p>
        <small>Used in</small>
        {matches.map((p) => (
          <button key={p.id} onClick={() => inspect(p)}>
            <img src={p.image} alt="" />
            {p.title}
            <Icon name="turn" size={16} />
          </button>
        ))}
      </div>
    </div>
  )
}

function BuildLog({ project }) {
  return (
    <div className="project-log">
      <h3>{project.title}</h3>
      <ol>
        {stages.map((stage) => (
          <li key={stage}>
            <strong>{stage}</strong>
            {project.milestones
              ?.filter((m) => m.stage === stage)
              .map((m) => (
                <div key={m.description}>
                  <small>{[m.date, m.status].filter(Boolean).join(' · ')}</small>
                  <p>{m.description}</p>
                </div>
              ))}
          </li>
        ))}
      </ol>
      {project.achievement ? (
        <p>{project.achievement}</p>
      ) : (
        !project.milestones?.length && <p>No milestones have been recorded for this project.</p>
      )}
      {project.decision && (
        <div className="build-note">
          <small>Development note</small>
          <p>{project.decision}</p>
        </div>
      )}
    </div>
  )
}

function Developer({ close }) {
  const [line, setLine] = useState(0)
  const last = line === developerDialogue.length - 1
  return (
    <>
      <div className="mentor-speech">
        <span key={line} className="developer-portrait" aria-hidden="true" />
        <p aria-live="polite">{developerDialogue[line]}</p>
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

export default function ProjectsPanel({ station, selected, select, close }) {
  const [expanded, setExpanded] = useState(false)
  const [tech, choose] = useState(
    () => technologies.find((t) => t.name === 'React') ?? technologies[0],
  )
  const trigger = useRef(null)
  useLayoutEffect(() => {
    if (!expanded && trigger.current?.isConnected) trigger.current.focus({ preventScroll: true })
  }, [expanded])
  function inspect(project) {
    select(project)
    trigger.current = document.activeElement
    play('book')
    setExpanded(true)
  }
  const picker = <ProjectPicker selected={selected} select={select} />
  const detail = (
    <>
      {picker}
      <div className="quest-story desk-record">
        <ProjectStory project={selected} workstation />
        <ProjectLinks project={selected} />
      </div>
    </>
  )
  let body
  switch (station.id) {
    case 'featured':
      body = <Featured inspect={inspect} />
      break
    case 'details':
      body = detail
      break
    case 'log':
      body = (
        <>
          {picker}
          <BuildLog project={selected} />
        </>
      )
      break
    case 'stack':
      body = <Stack tech={tech} choose={choose} inspect={inspect} />
      break
    case 'trader':
      body = <Developer close={close} />
      break
  }
  // Keep the selected technology and scroll position while inspecting a project.
  return (
    <>
      <div inert={expanded} className="exhibit">
        <StationPanel station={station} close={close}>
          {body}
        </StationPanel>
      </div>
      {expanded && (
        <StationPanel station={desk} close={() => setExpanded(false)}>
          {detail}
        </StationPanel>
      )}
    </>
  )
}
