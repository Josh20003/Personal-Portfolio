import { useRef, useEffect, useState } from 'react'
import { play } from '../../utils/SoundManager'
import { read, save } from '../../utils/storage'
import { newRound, turn, flip, tick, drawRound } from '../../world/cabinet'
import Icon from '../Icon'
const directions = {
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
}
const symbols = ['sun', 'shield', 'bolt', 'heart', 'trophy', 'book', 'game', 'compass']
const help = {
  fetch: 'Jump over rocks with Space or a tap. Catch balls and treats.',
  snack: 'Collect all 10 snacks in 45 seconds. Use WASD or arrows. Hold Shift to run.',
  runes: 'Turn over two tiles at a time. Match every pair in as few turns as possible.',
}
const labels = { ready: 'Start game', paused: 'Resume', over: 'Play again', won: 'Play again' }
const captions = { paused: 'Paused', over: 'Game over', won: 'Quest complete!' }

function snapshot(g) {
  return {
    score: g.score,
    status: g.status,
    meters: Math.floor(g.distance / 10),
    seconds: g.id === 'snack' ? Math.ceil(g.time) : Math.floor(g.elapsed),
    moves: g.moves,
    tiles: g.deck?.map((value, i) => (g.matched.includes(i) || g.open.includes(i) ? value : null)),
  }
}
export default function Playfield({ id }) {
  const key = 'village.arcade.' + id
  const host = useRef(null)
  const field = useRef(null)
  const api = useRef(null)
  const [view, setView] = useState(() => snapshot(newRound(id)))
  const [best, setBest] = useState(() => Number(read(key)) || 0)
  const [pairs, setPairs] = useState(4)
  const memory = id === 'runes'
  const playing = view.status === 'playing'
  useEffect(() => {
    const root = host.current
    const canvas = field.current
    const ctx = canvas?.getContext('2d')
    const img = new Image()
    const abort = new AbortController()
    const listen = (target, event, handler) =>
      target.addEventListener(event, handler, { signal: abort.signal })
    let g = newRound(id, pairs),
      raf,
      last,
      held,
      run,
      prior
    function paint() {
      if (ctx) drawRound(ctx, g, img)
    }
    function sync() {
      const next = snapshot(g)
      if (prior?.score < g.score) {
        play('eat')
        setBest((old) => Math.max(old, g.score))
        if (g.score > Number(read(key))) save(key, g.score)
      }
      if (prior?.status !== g.status && ['over', 'won'].includes(g.status))
        play(g.status === 'won' ? 'confirm' : 'over')
      prior = next
      setView(next)
      paint()
    }
    function step(now) {
      if (g.status !== 'playing') return
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
      last = now
      if (held && id === 'snack') turn(g, held, run)
      const count = g.open?.length
      tick(g, dt)
      if (
        g.status !== prior.status ||
        g.score !== prior.score ||
        count !== g.open?.length ||
        (id === 'fetch'
          ? Math.floor(g.distance / 10) !== prior.meters
          : id === 'snack'
            ? Math.ceil(g.time) !== prior.seconds
            : Math.floor(g.elapsed) !== prior.seconds)
      )
        sync()
      else paint()
      if (g.status === 'playing') raf = requestAnimationFrame(step)
    }
    function pause() {
      held = null
      if (g.status !== 'playing') return
      g.status = 'paused'
      cancelAnimationFrame(raf)
      sync()
    }
    function start(restart = false) {
      cancelAnimationFrame(raf)
      if (restart || g.status !== 'paused') g = newRound(id, pairs)
      g.status = 'playing'
      last = null
      held = null
      play('confirm')
      sync()
      root.focus({ preventScroll: true })
      raf = requestAnimationFrame(step)
    }
    function press(dir, sprint) {
      held = dir
      run = sprint
      turn(g, dir, sprint)
    }
    api.current = {
      start,
      pause,
      press,
      lift: () => {
        held = null
      },
      flip: (i) => {
        flip(g, i)
        play('select')
        sync()
      },
    }
    listen(root, 'keydown', (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.closest('select')) return
      const k = e.key.toLowerCase()
      if (k === 'p' || (k === ' ' && !e.target.closest('button'))) {
        e.preventDefault()
        if (e.repeat) return
        if (g.status !== 'playing') start()
        else if (k === ' ' && id === 'fetch') turn(g, 'up')
        else pause()
      } else if (directions[k] && !memory) {
        e.preventDefault()
        if (!e.repeat) press(directions[k], e.shiftKey)
      }
    })
    listen(window, 'keyup', (e) => {
      if (directions[e.key.toLowerCase()] === held) held = null
    })
    listen(window, 'blur', pause)
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pause()
    })
    listen(document, 'village:pause', pause)
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) pause()
    })
    observer.observe(root)
    if (ctx) {
      listen(img, 'load', paint)
      img.src = id === 'fetch' ? '/georgy.png' : '/alex.png'
    }
    sync()
    return () => {
      cancelAnimationFrame(raf)
      abort.abort()
      observer.disconnect()
    }
  }, [id, key, memory, pairs])
  return (
    <div className="playfield" tabIndex={0} ref={host}>
      <div className="scoreline">
        <span>
          Score <b>{view.score}</b>
        </span>
        {memory ? (
          <span>
            {view.moves} moves · {view.seconds}s
          </span>
        ) : (
          <span>{id === 'fetch' ? view.meters + ' m' : view.seconds + 's'}</span>
        )}
        <span>
          Best <b>{best}</b>
        </span>
      </div>
      <div className="playstage">
        {memory ? (
          <div className="rune-grid" style={{ '--rows': pairs / 2 }} inert={!playing}>
            {view.tiles.map((symbol, i) => (
              <button
                key={i}
                className={symbol === null ? '' : 'revealed'}
                aria-label={'Tile ' + (i + 1) + (symbol === null ? '' : ', ' + symbols[symbol])}
                onClick={() => api.current.flip(i)}
              >
                <Icon name={symbol === null ? 'lock' : symbols[symbol]} size={31} />
              </button>
            ))}
          </div>
        ) : (
          <canvas
            ref={field}
            width="320"
            height="192"
            aria-label={
              id === 'fetch' ? 'Georgy running on the meadow' : 'Alex in the snack garden'
            }
            onPointerDown={() => {
              if (id === 'fetch') api.current.press('up')
            }}
          />
        )}
        {!playing && (
          <div className="round-menu">
            {captions[view.status] && <strong role="status">{captions[view.status]}</strong>}
            {view.status === 'ready' && <p>{help[id]}</p>}
            {memory && view.status !== 'paused' && (
              <select
                aria-label="Difficulty"
                value={pairs}
                onChange={(e) => setPairs(Number(e.target.value))}
              >
                {[4, 6, 8].map((n) => (
                  <option value={n} key={n}>
                    {n} pairs
                  </option>
                ))}
              </select>
            )}
            <button className="primary" onClick={() => api.current.start()}>
              {labels[view.status]}
            </button>
          </div>
        )}
      </div>
      <div className="playbar">
        {playing && id === 'snack' && (
          <div className="hunt-pad">
            {['left', 'up', 'down', 'right'].map((dir) => (
              <button
                key={dir}
                className={'control ' + dir}
                aria-label={'Move ' + dir}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  api.current.press(dir, true)
                }}
                onLostPointerCapture={() => api.current.lift()}
                onClick={(e) => {
                  if (!e.detail) {
                    api.current.press(dir)
                    api.current.lift()
                  }
                }}
              >
                <Icon name="up" />
              </button>
            ))}
          </div>
        )}
        {playing && id === 'fetch' && (
          <button className="primary" onClick={() => api.current.press('up')}>
            Jump
          </button>
        )}
        {playing && (
          <button className="secondary" onClick={() => api.current.pause()}>
            Pause
          </button>
        )}
        {view.status !== 'ready' && (
          <button className="secondary" onClick={() => api.current.start(true)}>
            Restart
          </button>
        )}
      </div>
    </div>
  )
}
