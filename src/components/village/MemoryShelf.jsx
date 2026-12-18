import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { albums } from '../../data/memories'
import { play, preferences } from '../../utils/SoundManager'
import { read, save } from '../../utils/storage'
import Icon from '../Icon'
import CharacterSprite from './CharacterSprite'
import './MemoryShelf.css'

const digits = (n) => String(n).padStart(2, '0')

function Cover({ album, index, choose, selected }) {
  return (
    <div className={'memory-volume ' + album.id} data-selected={selected || undefined}>
      <button
        className="memory-cover"
        aria-label={album.title}
        aria-describedby={album.id + '-blurb'}
        onClick={choose}
      >
        <span className="memory-binding" />
        <span className="album-trim" />
        <span className="album-trim lower" />
        <span className="volume-number">VOL. {digits(index + 1)}</span>
        <span className="memory-cameo">
          <CharacterSprite id={album.id} />
        </span>
        <strong>
          {album.name}’s
          <br />
          Memories
        </strong>
        <span className="memory-breed">{album.breed}</span>
        <span className="cover-paw">
          <Icon name="paw" />
        </span>
      </button>
      <span id={album.id + '-blurb'} className="memory-blurb">
        {album.description}
      </span>
    </div>
  )
}

function Print({ photo, enlarge }) {
  const [failed, setFailed] = useState(false)
  if (!photo?.src || failed)
    return (
      <span className="empty-print">
        <Icon name="paw" />A place for a memory
      </span>
    )
  return (
    <button
      className="memory-print"
      onClick={(e) => enlarge(photo, e.currentTarget)}
      aria-label={'Enlarge ' + photo.caption}
    >
      <img src={photo.src} alt={photo.alt} draggable="false" onError={() => setFailed(true)} />
      <span>{photo.caption}</span>
    </button>
  )
}

function Page({ page, side, enlarge }) {
  const { photos, layout, dedication } = page
  const prints = side === 'left' ? photos.slice(0, 1) : photos.slice(1)
  return (
    <div className={'album-page ' + side + ' ' + layout} data-prints={prints.length}>
      <span className="paper-corner" />
      <span className="paper-corner lower" />
      {dedication ? (
        side === 'left' ? (
          <>
            <span className="dedication-paw" aria-hidden="true">
              <Icon name="paw" />
            </span>
            <span className="album-inscription">{dedication.message}</span>
          </>
        ) : (
          <strong className="album-dedication">
            {dedication.title} <span>{dedication.years}</span>
          </strong>
        )
      ) : prints.length ? (
        prints.map((photo) => <Print key={photo.src} photo={photo} enlarge={enlarge} />)
      ) : (
        <span className="album-inscription">
          <Icon name="paw" size={34} />
          {photos[0]?.description || photos[0]?.caption || 'A place for a memory'}
        </span>
      )}
      <i aria-hidden="true">
        <Icon name={side === 'left' ? 'paw' : 'heart'} />
      </i>
    </div>
  )
}

function Spread({ album, index, from, enlarge, turn }) {
  const page = album.pages[index]
  const old = album.pages[from]
  const forward = from < index
  const leaf = (p, side) => <Page page={p} side={side} enlarge={enlarge} />
  return (
    <div className="memory-spread">
      <div className="memory-paper">
        {leaf(old && forward ? old : page, 'left')}
        {leaf(old && !forward ? old : page, 'right')}
        {old && (
          <div
            className={'memory-leaf ' + (forward ? 'forward' : 'backward')}
            inert
            aria-hidden="true"
          >
            <div>{leaf(old, forward ? 'right' : 'left')}</div>
            <div>{leaf(page, forward ? 'left' : 'right')}</div>
          </div>
        )}
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            className={'paper-edge ' + (dir < 0 ? 'left' : 'right')}
            aria-label={dir < 0 ? 'Turn back at left edge' : 'Turn forward at right edge'}
            tabIndex={-1}
            disabled={index + dir < 0 || index + dir >= album.pages.length}
            onClick={() => turn(dir)}
          />
        ))}
      </div>
    </div>
  )
}

export default function MemoryShelf({ close }) {
  const root = useRef(null),
    lastBook = useRef(0),
    lastPhoto = useRef(null),
    pointer = useRef(null)
  const [album, setAlbum] = useState(null)
  const [mode, setMode] = useState('shelf')
  const [page, setPage] = useState(0)
  const [from, setFrom] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [quiet, setQuiet] = useState(() => read('village.albumQuiet') === 'true')
  const prefs = preferences()
  const muted = prefs.muted || !prefs.enabled || !prefs.volume || !prefs.effectsLevel
  const busy = mode === 'opening' || mode === 'closing' || from !== null
  const sound = (effect) => {
    if (!quiet) play(effect)
  }
  useLayoutEffect(() => {
    const el = root.current
    const focus = photo
      ? el.querySelector('.memory-enlarged button')
      : mode === 'shelf'
        ? el.querySelectorAll('.memory-cover')[lastBook.current]
        : mode === 'reading'
          ? (lastPhoto.current ?? el.querySelector('.memory-back'))
          : el
    focus?.focus({ preventScroll: true })
    if (!photo) lastPhoto.current = null
  }, [mode, photo])

  // Follow the journal's animation lifecycle. With motion disabled there is nothing to wait for.
  useEffect(() => {
    if (!busy) return
    let live = true
    const moving = root.current
      .getAnimations({ subtree: true })
      .filter((a) => ['memory-take', 'memory-turn'].includes(a.animationName))
    Promise.allSettled(moving.map((a) => a.finished)).then(() => {
      if (!live) return
      if (mode === 'closing') {
        setAlbum(null)
        setMode('shelf')
      } else if (mode === 'opening') setMode('reading')
      else setFrom(null)
    })
    return () => {
      live = false
    }
  }, [mode, busy])

  function choose(book, index) {
    if (mode !== 'shelf') return
    lastBook.current = index
    sound('book')
    setAlbum(book)
    setPage(0)
    setMode('opening')
  }
  function back() {
    if (photo) {
      setPhoto(null)
      return
    }
    if (mode === 'shelf') {
      close()
      return
    }
    if (busy) return
    sound('bookClose')
    setMode('closing')
  }
  function turn(dir) {
    if (busy || mode !== 'reading' || photo || !album.pages[page + dir]) return
    sound('page')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setFrom(page)
    setPage(page + dir)
    if (
      document.activeElement.closest('.memory-paper') ||
      page + dir === 0 ||
      page + dir === album.pages.length - 1
    )
      root.current.focus({ preventScroll: true })
  }
  function enlarge(p, print) {
    if (busy) return
    lastPhoto.current = print
    setPhoto(p)
  }
  function keyDown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') {
      e.preventDefault()
      if (!e.repeat) back()
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const right = e.key === 'ArrowRight'
      if (mode === 'shelf')
        root.current.querySelectorAll('.memory-cover')[Number(right)].focus({ preventScroll: true })
      else if (!e.repeat) turn(right ? 1 : -1)
    } else if (e.key === 'Tab') {
      const controls = [
        ...root.current.querySelectorAll('button:not(:disabled):not([tabindex="-1"])'),
      ].filter((b) => !b.closest('[inert]') && b.getClientRects().length)
      const n = controls.indexOf(document.activeElement)
      if (n === -1 || (e.shiftKey ? n === 0 : n === controls.length - 1)) {
        e.preventDefault()
        controls.at(e.shiftKey ? -1 : 0)?.focus({ preventScroll: true })
      }
    }
  }
  return (
    <div
      role="dialog"
      aria-label={photo?.caption ?? album?.title ?? 'Memory bookshelf'}
      tabIndex={-1}
      ref={root}
      className="memory-room"
      data-mode={mode}
      onKeyDown={keyDown}
      onAnimationStart={(e) => {
        if (e.animationName === 'memory-open' && mode === 'opening') sound('bookOpen')
      }}
    >
      <div className="memory-reader" inert={!!photo}>
        <div className="memory-bar">
          {album && (
            <button className="memory-back" onClick={back} aria-label="Return to bookshelf">
              <Icon name="book" />
              <span>Bookshelf</span>
            </button>
          )}
          <h2>{album?.title ?? 'Memory Bookshelf'}</h2>
          <div className="memory-tools">
            <button
              disabled={muted}
              aria-label={muted ? 'Sound off in village settings' : 'Album sounds'}
              aria-pressed={!muted && !quiet}
              onClick={() => {
                setQuiet(!quiet)
                save('village.albumQuiet', !quiet)
                if (quiet) play('book')
              }}
            >
              <Icon name={muted || quiet ? 'mute' : 'sound'} />
            </button>
            <button aria-label={album ? 'Close book' : 'Close bookshelf'} onClick={back}>
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="memory-stage">
          <div className="memory-dust" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 96) + 2 + '%',
                  top: ((i * 43) % 86) + 8 + '%',
                  animationDelay: i * -0.65 + 's',
                }}
              />
            ))}
          </div>
          {mode !== 'reading' && (
            <div className="memory-case" inert={!!album}>
              {albums.map((book, i) => (
                <Cover
                  key={book.id}
                  album={book}
                  index={i}
                  selected={book === album}
                  choose={() => choose(book, i)}
                />
              ))}
            </div>
          )}
          {album && (
            <div
              className={'memory-book ' + album.id}
              aria-busy={busy}
              inert={mode !== 'reading'}
              onPointerDown={(e) => {
                if (e.isPrimary) pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
              }}
              onPointerCancel={() => {
                pointer.current = null
              }}
              onPointerUp={(e) => {
                const p = pointer.current
                if (!p || p.id !== e.pointerId) return
                const dx = e.clientX - p.x
                p.swiped = Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(e.clientY - p.y) * 1.3
                if (p.swiped) turn(dx < 0 ? 1 : -1)
                // A browser can suppress the synthetic click after a fast swipe.
                // Use the same button action for a stationary touch on a print.
                else if (e.pointerType === 'touch' && Math.hypot(dx, e.clientY - p.y) < 12)
                  e.target.closest('.memory-print')?.click()
              }}
              onClickCapture={(e) => {
                if (e.detail && pointer.current?.swiped) {
                  e.stopPropagation()
                  pointer.current = null
                }
              }}
            >
              <Spread album={album} index={page} from={from} enlarge={enlarge} turn={turn} />
            </div>
          )}
        </div>
        {album && (
          <div
            className="memory-nav"
            aria-label="Album pages"
            role="group"
            inert={mode !== 'reading'}
          >
            <button
              aria-label="Previous page"
              disabled={!page}
              aria-disabled={busy || !page}
              onClick={() => turn(-1)}
            >
              <Icon name="turn" size={17} />
              <span>Previous</span>
            </button>
            <span role="status" aria-atomic="true">
              Page {digits(page + 1)} / {digits(album.pages.length)}
            </span>
            <button
              aria-label="Next page"
              disabled={page === album.pages.length - 1}
              aria-disabled={busy || page === album.pages.length - 1}
              onClick={() => turn(1)}
            >
              <span>Next</span>
              <Icon name="turn" size={17} />
            </button>
          </div>
        )}
      </div>
      {photo && (
        // Keep focus on the return button when a touch generates a follow-up mouse press.
        <div className="memory-enlarged" onMouseDown={(e) => e.preventDefault()}>
          <button onClick={back} aria-label="Return to album">
            <Icon name="close" />
          </button>
          <img src={photo.src} alt={photo.alt} draggable="false" />
          <p>
            {photo.caption}
            {photo.date && <time>{photo.date}</time>}
            {photo.description && <small>{photo.description}</small>}
          </p>
        </div>
      )}
    </div>
  )
}
