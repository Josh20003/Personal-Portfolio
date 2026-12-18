import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { bestScore, save } from '../../utils/storage'
import { size, start, step } from '../../utils/snake'
import { play } from '../../utils/SoundManager'
import './SnakeGame.css'

const keys = new Map([
  ['arrowup', 'up'],
  ['arrowright', 'right'],
  ['arrowdown', 'down'],
  ['arrowleft', 'left'],
  ['w', 'up'],
  ['d', 'right'],
  ['s', 'down'],
  ['a', 'left'],
])
const labels = {
  ready: 'Snake Dungeon',
  over: 'Game over',
  won: 'Board cleared!',
  paused: 'Paused',
}
const controls = {
  ready: 'Start game',
  playing: 'Pause',
  paused: 'Resume',
  over: 'Play again',
  won: 'Play again',
}
const arrows = { up: '▲', left: '◀', right: '▶', down: '▼' }

function paint(canvas, game) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 320, 320)
  function block(cell, color, inset) {
    ctx.fillStyle = color
    ctx.fillRect(
      (cell % size) * 16 + inset,
      Math.floor(cell / size) * 16 + inset,
      16 - inset * 2,
      16 - inset * 2,
    )
  }
  if (game.food !== null) {
    block(game.food, '#ffb050', 2)
    block(game.food, '#fff0bd', 6)
  }
  game.body.forEach((cell, i) => block(cell, i ? '#4db587' : '#abf99b', 1))
  const head = game.body[0]
  ctx.fillStyle = '#13263a'
  const x = (head % size) * 16,
    y = Math.floor(head / size) * 16
  const eyes = { right: [10, 4, 10, 9], left: [3, 4, 3, 9], up: [4, 3, 9, 3], down: [4, 10, 9, 10] }
  const [a, b, c, d] = eyes[game.direction]
  ctx.fillRect(x + a, y + b, 3, 3)
  ctx.fillRect(x + c, y + d, 3, 3)
}

export default function SnakeGame() {
  const canvas = useRef(null)
  const area = useRef(null)
  const pending = useRef(null)
  const frame = useRef(null)
  const visible = useRef(false)
  const [game, setGame] = useState(() => ({ ...start(), status: 'ready' }))
  const [best, setBest] = useState(bestScore)
  const { status, score } = game

  function cancelTick() {
    cancelAnimationFrame(frame.current)
    frame.current = null
    pending.current = null
  }

  function restart() {
    cancelTick()
    play('select')
    setGame(start())
    canvas.current.focus({ preventScroll: true })
  }

  function toggle() {
    if (status !== 'playing' && status !== 'paused') return restart()
    cancelTick()
    setGame((g) => ({ ...g, status: g.status === 'playing' ? 'paused' : 'playing' }))
    canvas.current.focus({ preventScroll: true })
  }

  useEffect(() => {
    function pause() {
      cancelTick()
      setGame((g) => (g.status === 'playing' ? { ...g, status: 'paused' } : g))
    }
    function background() {
      if (document.hidden) pause()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.intersectionRatio >= 0.55
        if (!visible.current) pause()
      },
      { threshold: [0.55] },
    )
    observer.observe(canvas.current)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', background)
    document.addEventListener('village:pause', pause)
    return () => {
      observer.disconnect()
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', background)
      document.removeEventListener('village:pause', pause)
    }
  }, [])

  useEffect(() => {
    paint(canvas.current, game)
    if (status === 'won' || status === 'over') play(status === 'won' ? 'confirm' : 'over')
    if (status !== 'playing') return
    const then = performance.now()
    function update(now) {
      if (now - then < game.speed) {
        frame.current = requestAnimationFrame(update)
        return
      }
      const moved = step(game, pending.current)
      pending.current = null
      if (moved.score > game.score) {
        play('eat')
        const high = Math.max(bestScore(), moved.score, best)
        save('village.snake.v2.best', high)
        setBest(high)
      }
      // A queued frame must never undo a pause or replace a restarted board.
      setGame((current) => (current === game ? moved : current))
    }
    frame.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame.current)
  }, [game, status, best])

  const keydown = useEffectEvent((event) => {
    if (
      !visible.current ||
      area.current.closest('[inert]') ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.defaultPrevented
    )
      return
    const element = event.target
    if (element.closest('dialog, input, textarea, select, a, summary, [contenteditable]')) return
    if (element.closest('button') && (event.key === ' ' || !area.current.contains(element))) return
    if (event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) toggle()
    }
    const turn = keys.get(event.key.toLowerCase())
    if (!turn || status !== 'playing') return
    event.preventDefault()
    if (!pending.current) pending.current = turn
  })
  useEffect(() => {
    function handleKey(event) {
      keydown(event)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <div className="game panel" ref={area}>
      <div className="cabinet">
        <div className="hud">
          <span>
            Score <b>{score}</b>
          </span>
          <span>
            Best <b>{best}</b>
          </span>
        </div>
        <div className="screen">
          <canvas
            width="320"
            height="320"
            ref={canvas}
            tabIndex="0"
            aria-label="Snake board"
            aria-describedby="rules"
          />
          {status !== 'playing' && (
            <div className="overlay">
              <strong role="status">{labels[status]}</strong>
              {status === 'ready' && <small>Grab gold. Avoid your tail.</small>}
              <button className="primary" onClick={toggle}>
                {controls[status]}
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="game-actions">
        <h3>How to play</h3>
        <p className="pace">
          Speed <b>{(1000 / game.speed).toFixed(1)} steps per second</b>
        </p>
        <p id="rules">
          Collect the gold squares. Each one adds 100 points and speeds you up. Cross an edge to
          wrap around. Avoid your tail.
        </p>
        <p className="keyboard">
          Steer with the arrow keys or WASD. Press Space to start, pause or resume.
        </p>
        <div className="pad" aria-label="Direction buttons" role="group">
          {Object.entries(arrows).map(([turn, arrow]) => (
            <button
              key={turn}
              className={turn}
              aria-label={'Move ' + turn}
              disabled={status !== 'playing'}
              onClick={() => {
                if (!pending.current) pending.current = turn
              }}
            >
              {arrow}
            </button>
          ))}
        </div>
        <div className="game-buttons">
          {status === 'playing' && (
            <button className="primary" onClick={toggle}>
              Pause
            </button>
          )}
          {status !== 'ready' && (
            <button className="secondary" onClick={restart}>
              Restart
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
