import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import LoadBoundary from '../LoadBoundary'
import Icon from '../Icon'
import { machines } from '../../world/arcade'
import './ArcadeSection.css'
const SnakeGame = lazy(() => import('./SnakeGame'))
const Playfield = lazy(() => import('../arcade/Playfield'))
export default function ArcadeSection({ game, close, blocked }) {
  const host = useRef(null)
  const { name } = machines.find((m) => m.id === game)
  useLayoutEffect(() => {
    if (!blocked) host.current.focus({ preventScroll: true })
  }, [blocked])
  return (
    <div
      className="frame-game"
      id="arcade"
      aria-label={name}
      role="region"
      tabIndex={-1}
      inert={blocked}
      ref={host}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.repeat) {
          e.preventDefault()
          close()
        }
      }}
    >
      <div className="frame-title">
        <Icon name="game" />
        <h3>{name}</h3>
        <button
          className="control"
          aria-label="Exit game"
          title="Exit game (Escape)"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      <LoadBoundary name={name} onClose={close}>
        <Suspense fallback={<p role="status">Loading game…</p>}>
          {game === 'snake' ? <SnakeGame /> : <Playfield id={game} />}
        </Suspense>
      </LoadBoundary>
    </div>
  )
}
