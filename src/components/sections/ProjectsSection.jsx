import { useState } from 'react'
import { journalSections, learningPlan } from '../../data/projects'
import QuestBook from '../projects/QuestBook'
import Icon from '../Icon'
import './ProjectsSection.css'

export default function ProjectsSection({ initialQuery = '' }) {
  const [section, setSection] = useState('Projects')
  const [query, setQuery] = useState(initialQuery)
  const entries = journalSections[section]
  const noun = section === 'Certificate' ? 'certificates' : section.toLowerCase()
  const prompt = section === 'Projects' ? 'Search projects or tools' : 'Search ' + noun
  const search = query.trim().toLowerCase()
  function matchesSearch(entry) {
    return [
      entry.title,
      entry.category,
      entry.type,
      entry.issuer,
      entry.date,
      entry.achievement,
      entry.shortDescription,
      entry.fullDescription,
      ...(entry.technologies ?? []),
      section === 'Badges' ? entry.status : '',
    ]
      .join(' ')
      .toLowerCase()
      .includes(search)
  }
  const matches = entries.filter(matchesSearch)
  const showPlan = section === 'Certificate' && matchesSearch(learningPlan)

  function selectSection(name) {
    if (name === section) return
    setSection(name)
    setQuery('')
  }

  return (
    <>
      <div className="filters">
        <div role="group" aria-label="Journal section">
          {Object.keys(journalSections).map((name) => (
            <button key={name} aria-pressed={section === name} onClick={() => selectSection(name)}>
              {name}
            </button>
          ))}
        </div>
        <label className="journal-search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder={prompt}
            aria-label={prompt}
            disabled={!entries.length}
            maxLength="100"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="sr-only" role="status">
        {matches.length} {noun}
        {showPlan && ' and 1 learning plan'} found
      </p>
      {/* A new filter starts the visible journal on its covers. */}
      {matches.length ? (
        <QuestBook key={section + '/' + search} entries={matches} section={section} />
      ) : (
        !showPlan && (
          <div className="empty panel">
            <img
              src={entries.length ? '/journal.svg' : '/' + noun + '.svg'}
              alt=""
              width="76"
              height="64"
            />
            <h3>{entries.length ? 'No matching ' + noun : 'No ' + noun + ' yet'}</h3>
            {!!entries.length && <p>Try another search term.</p>}
            <button
              className="secondary"
              onClick={() => (entries.length ? setQuery('') : selectSection('Projects'))}
            >
              {entries.length ? 'Clear filters' : 'Browse projects'}
            </button>
          </div>
        )
      )}
      {showPlan && (
        <aside className="learning-plan panel" aria-label={learningPlan.category}>
          <Icon name="book" />
          <div>
            <strong>{learningPlan.category}</strong>
            <p>
              {learningPlan.title} · {learningPlan.issuer} · {learningPlan.date}
            </p>
          </div>
        </aside>
      )}
    </>
  )
}
