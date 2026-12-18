import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { journalSections } from '../../data/projects'
import { badgePages } from '../../data/badges'
import Icon from '../Icon'
import BadgePage from './BadgePage'
import ProjectCard from './ProjectCard'
import './QuestBook.css'

const spreadQuery = '(min-width: 48rem)'

function BookNavigation({ page, total, turn, busy }) {
  const previous = useRef(null)
  const next = useRef(null)
  const focusAfterTurn = useRef(null)
  useLayoutEffect(() => {
    focusAfterTurn.current?.focus({ preventScroll: true })
    focusAfterTurn.current = null
  }, [page])

  function navigate(step) {
    if (busy || page + step < 0 || page + step >= total) return
    // The control at a boundary becomes disabled. Keep keyboard focus in the book.
    if (page + step === total - 1) focusAfterTurn.current = previous.current
    if (page + step === 0) focusAfterTurn.current = next.current
    turn(page + step)
  }

  return (
    <div
      className="book-nav"
      role="group"
      aria-label="Journal pages"
      onKeyDown={(event) => {
        if (event.repeat && event.key === 'Enter') event.preventDefault()
        if (event.altKey || event.metaKey || event.ctrlKey) return
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
        event.preventDefault()
        if (!event.repeat) navigate(event.key === 'ArrowRight' ? 1 : -1)
      }}
    >
      <button
        type="button"
        ref={previous}
        disabled={page === 0}
        aria-disabled={busy || page === 0}
        aria-label="Previous page"
        aria-keyshortcuts="ArrowLeft"
        onClick={() => navigate(-1)}
      >
        <Icon name="turn" size={19} />
        <span>
          Previous<span className="page-word"> page</span>
        </span>
      </button>
      <span className="book-number" role="status" aria-atomic="true">
        <span>Page </span>
        {page + 1} <span>of</span> {total}
      </span>
      <button
        type="button"
        ref={next}
        disabled={page === total - 1}
        aria-disabled={busy || page === total - 1}
        aria-label="Next page"
        aria-keyshortcuts="ArrowRight"
        onClick={() => navigate(1)}
      >
        <span>
          Next<span className="page-word"> page</span>
        </span>
        <Icon name="turn" size={19} />
      </button>
    </div>
  )
}

export default function QuestBook({ entries, section }) {
  const [wide, setWide] = useState(() => matchMedia(spreadQuery).matches)
  const [anchor, setAnchor] = useState(0)
  const [outgoing, setOutgoing] = useState(null)
  const collection = section === 'Badges' ? badgePages(entries) : null
  const perPage = !collection && wide && entries.length > 1 ? 2 : 1
  const page = Math.floor(anchor / perPage)
  const total = collection?.length ?? Math.ceil(entries.length / perPage)
  const busy = outgoing !== null
  const desk = useRef(null)
  const indexTarget = useRef(null)

  useLayoutEffect(() => {
    if (busy || indexTarget.current === null) return
    const sheet = desk.current.children[indexTarget.current]
    sheet.querySelector('.quest-face:not([inert]) button')?.focus({ preventScroll: true })
    indexTarget.current = null
  }, [busy, page])

  useEffect(() => {
    const media = matchMedia(spreadQuery)
    function resize() {
      setWide(media.matches)
      setOutgoing(null)
    }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])

  useEffect(() => {
    if (!busy) return
    // Canceled CSS animations (e.g. a motion preference change) also release the controls.
    const turns = desk.current
      .getAnimations({ subtree: true })
      .filter((a) => a.animationName?.startsWith('leaf-'))
    let active = true
    Promise.allSettled(turns.map((a) => a.finished)).then(() => {
      if (active) setOutgoing(null)
    })
    return () => {
      active = false
    }
  }, [busy])

  function turn(target) {
    if (busy || target === page || target < 0 || target >= total) return
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setOutgoing(page)
    setAnchor(target * perPage)
  }

  // Stack pages in the same grid cells so the tallest cover sizes the entire book.
  // Only the current spread is interactive, and every card keeps its own flip state.
  function sheet(index, key, label, content) {
    const number = Math.floor(index / perPage)
    const visible = number === page
    const state = visible ? 'folio-active' : number === outgoing ? 'folio-leaving' : 'folio-stored'
    return (
      <div
        key={key}
        className={'book-sheet ' + (index % perPage ? 'recto' : 'verso') + ' ' + state}
        aria-hidden={!visible || busy}
        inert={!visible || busy}
      >
        <div className="folio-label">{label}</div>
        {content}
      </div>
    )
  }

  return (
    <div
      className={
        'quest-book ' + (collection ? 'single badge-book' : perPage === 2 ? 'spread' : 'single')
      }
      data-turn={busy ? (page > outgoing ? 'forward' : 'backward') : undefined}
    >
      <span className="brass top-left" aria-hidden="true" />
      <span className="brass top-right" aria-hidden="true" />
      <span className="brass bottom-left" aria-hidden="true" />
      <span className="brass bottom-right" aria-hidden="true" />
      <div className="book-desk" ref={desk}>
        {collection
          ? collection.map((items, i) =>
              sheet(
                i,
                items[0].id,
                <>
                  <Icon name="trophy" size={16} />
                  Badge collection
                </>,
                <BadgePage entries={items} />,
              ),
            )
          : entries.map((project, i) =>
              sheet(
                i,
                project.id,
                <>
                  <Icon
                    name={
                      section !== 'Projects'
                        ? 'shield'
                        : project.technologies.includes('Flutter')
                          ? 'phone'
                          : 'window'
                    }
                    size={16}
                  />
                  {project.category || section}
                </>,
                <ProjectCard
                  project={project}
                  number={journalSections[section].indexOf(project) + 1}
                />,
              ),
            )}
        {perPage === 2 &&
          entries.length % 2 === 1 &&
          sheet(
            entries.length,
            'index',
            'Chapter index',
            <div className="chapter-index">
              <img width="84" height="70" src="/journal.svg" alt="" />
              <ol>
                {entries.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={Math.floor(i / perPage) === page}
                      onClick={() => {
                        indexTarget.current = i
                        turn(Math.floor(i / perPage))
                      }}
                    >
                      {item.title}
                      <span>Page {Math.floor(i / perPage) + 1}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>,
          )}
      </div>
      {(!collection || total > 1) && (
        <BookNavigation page={page} total={total} turn={turn} busy={busy} />
      )}
    </div>
  )
}
