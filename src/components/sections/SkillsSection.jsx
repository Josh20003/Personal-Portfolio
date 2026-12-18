import { useLayoutEffect, useRef, useState } from 'react'
import Icon from '../Icon'
import { skills, exercises } from '../../data/skills'
import SkillGraph from '../skill-tree/SkillGraph'
import SkillDetails from '../skill-tree/SkillDetails'
import './SkillsSection.css'

export default function SkillsSection({ classic, house, showProject }) {
  const [list, setList] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const tools = house && expanded
  const [zoom, setZoom] = useState(100)
  const showList = classic || (tools && list)
  const scale = tools ? zoom / 100 : 1
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState('js')
  const [highlight, setHighlight] = useState(null)
  const [answers, setAnswers] = useState({})
  const viewport = useRef(null)
  const library = [...skills]
  if (!classic) {
    for (const [i, task] of exercises.entries()) {
      const previous = exercises[i - 1]
      const open = !previous || answers[previous.id] === previous.correct
      library.push({
        ...task,
        status: !open ? 'Locked' : answers[task.id] === task.correct ? 'Unlocked' : 'Available',
      })
    }
  }
  const matches =
    classic || tools
      ? library.filter(
          (n) =>
            (category === 'All' || category === n.category) &&
            (n.alias || n.name).toLowerCase().includes(query.trim().toLowerCase()),
        )
      : library
  const active = matches.find((n) => n.id === chosen) ?? matches[0]
  const centerX = active?.x,
    centerY = active?.y
  useLayoutEffect(() => {
    const el = viewport.current
    if (!el || !centerX) return
    const center = () =>
      el.scrollTo(centerX * scale - el.clientWidth / 2, centerY * scale - el.clientHeight / 2)
    center()
    const observer = new ResizeObserver(center)
    observer.observe(el)
    return () => observer.disconnect()
  }, [centerX, centerY, showList, scale])
  function reset() {
    setQuery('')
    setCategory('All')
    setChosen('js')
    setZoom(100)
  }
  function select(id) {
    if (!matches.some((n) => n.id === id)) {
      setQuery('')
      setCategory('All')
    }
    setChosen(id)
    document
      .getElementById('skill-details')
      ?.scrollIntoView({ block: 'nearest', container: 'nearest' })
  }
  const book = (
    <div className="skill-book panel">
      {(classic || tools) && (
        <>
          <div className="tree-tools">
            <input
              type="search"
              aria-label="Search skills"
              placeholder="Search skills"
              maxLength="60"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Skill branch"
            >
              <option value="All">All branches</option>
              {[...new Set(library.map((n) => n.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {house && (
              <>
                <button className="secondary" onClick={() => setList(!list)}>
                  <Icon name={list ? 'network' : 'menu'} size={17} />
                  {list ? 'Tree' : 'List'}
                </button>
                {!list && (
                  <div className="tree-zoom">
                    <button
                      className="control"
                      aria-label="Zoom out"
                      disabled={zoom <= 70}
                      onClick={() => setZoom(zoom - 10)}
                    >
                      <Icon name="minus" />
                    </button>
                    <output>{zoom}%</output>
                    <button
                      className="control"
                      aria-label="Zoom in"
                      disabled={zoom >= 150}
                      onClick={() => setZoom(zoom + 10)}
                    >
                      <Icon name="plus" />
                    </button>
                  </div>
                )}
              </>
            )}
            <button className="secondary" onClick={reset}>
              Reset
            </button>
          </div>
          <p role="status" className="sr-only">
            {matches.length} results
          </p>
        </>
      )}
      {!active ? (
        <div className="empty">
          <p>No matching skills</p>
          <button className="secondary" onClick={reset}>
            Clear skill filters
          </button>
        </div>
      ) : (
        <>
          {showList ? (
            <div className="skill-list">
              {matches.map((n) => (
                <button
                  className="secondary"
                  aria-pressed={active === n}
                  key={n.id}
                  onClick={() => select(n.id)}
                >
                  {n.name}
                </button>
              ))}
            </div>
          ) : (
            <SkillGraph
              nodes={matches}
              scale={scale}
              selected={active.id}
              highlight={highlight}
              setHighlight={setHighlight}
              select={select}
              viewport={viewport}
            />
          )}
          <SkillDetails
            skill={active}
            showProject={showProject}
            nodes={library}
            answers={answers}
            onAnswer={(i) => setAnswers({ ...answers, [active.id]: i })}
            select={select}
          />
        </>
      )}
    </div>
  )
  return (
    <>
      {book}
      {house && (
        <div className="academy-links">
          <a href="#home" className="secondary">
            <Icon name="map" size={18} />
            Return to Skill House
          </a>
          <button
            className="secondary"
            aria-expanded={expanded}
            onClick={(event) => {
              setExpanded(!expanded)
              event.currentTarget.closest('section').scrollIntoView({ behavior: 'instant' })
            }}
          >
            <Icon name="search" size={18} />
            {expanded ? 'Hide tree controls' : 'Tree controls'}
          </button>
        </div>
      )}
    </>
  )
}
