import { play } from '../utils/SoundManager.js'
import { read } from '../utils/storage.js'
import { actor, advance, face, follow, frameCamera } from './simulation.js'
import { arrows, painter } from './controller.js'
import * as headquarters from './projectsHouse.js'
import * as school from './skillHouse.js'
import * as hall from './arcade.js'
import { civic, civicLife } from './civic.js'
import { arcadeLife } from './arcadeLife.js'

// Only the room's input, camera framing and navigation surface change. The
// foot pivot, atlas, walk/run cycle, stride sounds and camera easing are shared.
export function mountInterior(
  viewport,
  { open, showSection, sprinting, arcade, workshop, ambient, animals, house },
) {
  const layout = civic[house] ?? (workshop ? headquarters : arcade ? hall : school)
  const { entrance, indoorPath, nearbyStation, room, stations, steerInside } = layout
  const chapter = stations.find((station) => station.section && station.section !== 'skills')
  const scene = viewport.querySelector('.academy-scene')
  const mark = scene.querySelector('.waymark')
  const paint = painter(scene.querySelector('.student-player'))
  const life = civic[house]
    ? civicLife(house)
    : workshop
      ? headquarters.workshopLife()
      : arcade
        ? arcadeLife()
        : null
  const visitors = life?.all ?? []
  const controls = [...stations, ...visitors]
  const painters = visitors.map((a) => {
    const node = scene.querySelector('[data-stop="' + a.id + '"]')
    const render = painter(node)
    const seat = node.querySelector('.seat-pose')
    return () => {
      const seated = a.at?.seat
      const [sx, sy] = seated ?? a.dismount?.from ?? [a.point.x, a.point.y]
      const t = motion.matches
        ? 1
        : a.dismount
          ? 1 - a.dismount.time / 0.32
          : a.arrival < 0.32
            ? a.arrival / 0.32
            : 1
      const x = a.point.x + (sx - a.point.x) * t
      const y = a.point.y + (sy - a.point.y) * t - (a.pet ? Math.sin(t * Math.PI) * 23 : 0)
      render({ ...a, point: { x, y } })
      if (node.dataset.state !== a.state) node.dataset.state = a.state
      if (a.state === 'typing') {
        seat.style.backgroundPosition = ((Math.floor(a.timer * 8) % 4) * 100) / 3 + '% 0'
      } else if (seat && seated) {
        seat.style.backgroundPosition =
          (a.timer % 2.8 < 0.6 ? '100%' : '0%') +
          ' ' +
          ((a.seatIndex * 2 + Number(a.at.dir === 'right')) * 100) / 11 +
          '%'
      }
    }
  })
  const player = actor(entrance, 218)
  player.dir = 'up'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const keys = new Map()
  let seated = false
  const stand = { id: 'stand', action: 'Stand up' }
  let nearby,
    goal,
    last,
    frame,
    view,
    paused = false,
    inView = true,
    sprint = false
  const labels = stations.map((station) => [
    station,
    scene.querySelector(
      station.approach ? '[data-stop="' + station.id + '"]' : '.station-sign.' + station.id,
    ),
  ])
  let lastPoint, lastGoal, lastTransform
  const signal = new AbortController()
  function listen(el, type, fn) {
    el.addEventListener(type, fn, { signal: signal.signal })
  }
  function framing() {
    const w = viewport.clientWidth,
      h = viewport.clientHeight
    // Frame the profile and east bookcase together on the initial phone view.
    const library = house === 'about' && w < 650
    const scale = Math.max(
      Math.max(w / room.width, h / room.height),
      library
        ? Math.min(0.58, w / 930, h / 790)
        : w < 650
          ? Math.min(0.58, Math.max(0.42, h / 725))
          : 0.435,
    )
    const halfHeight = h / (2 * scale)
    let y = player.point.y - 70
    if (chapter) {
      // Keep the 58-unit sign below the room controls, with space for the player's feet.
      const signTop = chapter.sign[1] - 29
      y = Math.max(player.point.y - halfHeight + 32, Math.min(y, halfHeight + signTop - 58 / scale))
    } else if (w < 490) {
      y = Math.max(
        player.point.y - halfHeight + (arcade ? 42 : 68),
        Math.min(arcade ? halfHeight + 215 - 62 / scale : 505, y),
      )
    }
    // The build log is approached from the side. On phones, keep the exhibit
    // and its visitor in view together without pulling back the whole room.
    const exhibit = workshop && w < 650 && nearbyStation(player.point)
    const x = exhibit ? (player.point.x + exhibit.sign[0]) / 2 : player.point.x + (library ? 41 : 0)
    return frameCamera(w, h, { x, y }, scale, room)
  }
  function draw() {
    const transform = 'scale(' + view.scale + ') translate3d(' + -view.x + 'px,' + -view.y + 'px,0)'
    if (lastTransform !== transform) {
      scene.style.transform = transform
      lastTransform = transform
    }
    if (seated) paint({ ...player, point: { x: 184, y: 636 }, dir: 'right' })
    else paint(player)
    for (const render of painters) render()
    if (!life && lastPoint === player.point && lastGoal === goal) return
    lastPoint = player.point
    lastGoal = goal
    const next = seated ? stand : goal ? undefined : nearbyStation(player.point, visitors)
    nearby = next
    for (const [station, label] of labels) {
      if (!label) continue
      label.toggleAttribute('data-near', nearby === station)
      const [x, y] = station.sign
      label.toggleAttribute(
        'data-behind',
        Math.abs(x - player.point.x) < 150 && Math.abs(y - player.point.y + 52) < 73,
      )
    }
  }
  function resize() {
    view = framing()
    draw()
  }
  function release() {
    keys.clear()
    sprint = false
  }
  function stop() {
    release()
    seated = false
    scene.removeAttribute('data-seated')
    goal = null
    player.path = []
    player.frame = 0
    player.travel = 0
    mark.hidden = true
  }
  function schedule() {
    if (!frame && !paused && inView && !document.hidden) frame = requestAnimationFrame(update)
  }
  function pause(value) {
    if (paused === value) return
    paused = value
    scene.toggleAttribute('data-suspended', paused || !inView || document.hidden)
    stop()
    cancelAnimationFrame(frame)
    frame = null
    last = null
    if (!value) {
      viewport.focus({ preventScroll: true })
      schedule()
    }
    draw()
  }
  function activate(target = nearby) {
    if (!target || paused) return
    if (target.section) {
      stop()
      draw()
      play(target.section === 'skills' ? 'crystal' : 'book')
      showSection(target.section)
      return
    }
    if (target.id === 'stool' || target === stand) {
      const sit = !seated
      stop()
      seated = sit
      scene.toggleAttribute('data-seated', sit)
      viewport.focus({ preventScroll: true })
      if (motion.matches) resize()
      else draw()
      return
    }
    pause(true)
    player.dir =
      target.id === 'exit'
        ? 'down'
        : target.game
          ? 'up'
          : face(player.point, { x: target.sign[0], y: target.sign[1] })
    player.frame = 10
    if (target.visitor) life.greet(target, player.point)
    draw()
    if (target.id === 'memories') {
      if (read('village.albumQuiet') !== 'true') play('shelf')
    } else if (target.pet) play('pet')
    else if (target.id === 'stack') play('crystal')
    else
      play(['research', 'learned', 'featured', 'library'].includes(target.id) ? 'book' : 'confirm')
    open(target)
  }
  function finish() {
    mark.hidden = true
    if (goal) {
      const station = goal
      goal = null
      activate(station)
    }
  }
  function travel(station, point = station.point) {
    if (paused) return
    viewport.focus({ preventScroll: true })
    // Seats and physical objects are activated only after walking into reach.
    if (
      station &&
      (station === nearby || (!station.approach && (station.id !== 'stool' || seated)))
    )
      return activate(station)
    const path = indoorPath(player.point, point)
    if (!path.length) return
    stop()
    play('select')
    goal = station
    player.path = path
    draw()
    mark.hidden = false
    mark.style.left = point.x + 'px'
    mark.style.top = point.y + 'px'
    if (motion.matches) {
      player.point = point
      player.path = []
      finish()
      resize()
    }
    schedule()
  }
  function tap(e) {
    if (e.target.closest('[data-exhibit]')) return
    const id = e.target.closest('[data-stop]')?.dataset.stop
    if (id) {
      const station = controls.find((s) => s.id === id)
      if (station) travel(station)
      return
    }
    const rect = viewport.getBoundingClientRect()
    travel(null, {
      x: view.x + (e.clientX - rect.left) / view.scale,
      y: view.y + (e.clientY - rect.top) / view.scale,
    })
  }
  function move(key, down, running) {
    if (!down) return keys.delete(key)
    if (paused) return
    if (!keys.size) stop()
    keys.set(key, arrows[key])
    sprint = running
    schedule()
  }
  function keydown(e) {
    if (paused || !inView || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
    const key = e.key.toLowerCase()
    if (key === 'e' && !e.repeat) {
      e.preventDefault()
      activate()
    } else if (Object.hasOwn(arrows, key)) {
      e.preventDefault()
      move(key, true, e.shiftKey)
    } else if (key === 'shift') sprint = true
  }
  function update(now) {
    frame = null
    const dt = Math.min(0.05, (now - (last ?? now - 16)) / 1000)
    last = now
    player.running = sprint || sprinting
    player.speed = player.running ? 360 : 218
    const input = keys.size
      ? [...keys.values()].reduce(([x, y], [u, v]) => [x + u, y + v], [0, 0])
      : null
    if (advance(player, dt, input, steerInside)) play('wood')
    if (!player.path.length && !mark.hidden) finish()
    if (paused) return
    if (life && ambient && !motion.matches) life.update(dt, player.point, animals)
    const target = framing()
    if (motion.matches) view = target
    else follow(view, target, dt)
    draw()
    if (!motion.matches || keys.size || player.path.length || player.frame >= 2) schedule()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(viewport)
  listen(viewport, 'click', tap)
  const game = viewport.closest('.academy-game')
  listen(game, 'keydown', keydown)
  listen(game, 'focusout', (e) => {
    if (!game.contains(e.relatedTarget)) release()
  })
  listen(document, 'village:cancel', stop)
  listen(window, 'keyup', (e) => {
    if (e.key === 'Shift') sprint = false
    keys.delete(e.key.toLowerCase())
  })
  listen(window, 'blur', release)
  function visibility() {
    last = null
    scene.toggleAttribute('data-suspended', paused || !inView || document.hidden)
    if (!inView || document.hidden) {
      release()
      cancelAnimationFrame(frame)
      frame = null
    } else schedule()
  }
  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    visibility()
  })
  intersection.observe(viewport)
  listen(document, 'visibilitychange', visibility)
  resize()
  schedule()
  return {
    travel,
    controls,
    move,
    pause,
    destroy() {
      signal.abort()
      intersection.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
