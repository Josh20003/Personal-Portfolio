import { bounds, points, route, distance, interpolate, steer } from '../utils/route.js'
import { createFarm, farmPeriod, tendFarm } from './farm.js'
import { villagers } from '../data/npcs.js'

export function actor(point, speed, index = 0) {
  return {
    point,
    speed,
    dir: 'down',
    frame: 0,
    travel: 0,
    running: false,
    rest: index * 0.39,
    path: [],
    stop: 0,
    wait: 0,
  }
}
export function createWorld() {
  const npcs = villagers.map((npc, i) =>
    actor(npc.station ?? points[npc.stops[0]], npc.pace, i + 1),
  )
  const farmer = npcs.find((_, i) => villagers[i].id === 'farmer')
  farmer.farm = createFarm()
  return {
    player: { ...actor(points.start, 164), dir: 'up' },
    npcs,
    farmer,
    goal: null,
  }
}

export function go(world, point, goal = null) {
  const path = route(world.player.point, point)
  if (!path.length) return false
  world.goal = goal
  world.player.path = path.slice(1)
  return true
}
export function cancel(world) {
  world.goal = null
  world.player.path = []
}
export function face(a, b) {
  const x = b.x - a.x,
    y = b.y - a.y
  return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'
}
function idle(a, dt) {
  a.rest += dt
  a.frame = (a.rest + 2.4) % 3.7 > 3.53 ? 1 : 0
  a.travel = 0
}
// Walk and run strides cover 64 and 84 world pixels, independent of frame rate.
export function advance(a, dt, input, direction = steer) {
  let budget = a.speed * dt
  let moved = 0
  while (budget > 0) {
    const next = input ? direction(a.point, ...input, budget) : a.path[0]
    if (!next) break
    const d = distance(a.point, next)
    if (d > 0) a.dir = face(a.point, next)
    else if (input) break
    if (d <= budget) {
      a.point = next
      if (!input) a.path.shift()
      budget = budget - d < 0.00001 ? 0 : budget - d
      moved += d
    } else {
      const ratio = budget / d
      a.point = interpolate(a.point, next, ratio)
      moved += budget
      break
    }
  }
  const step = a.running ? 42 : 32
  const before = Math.floor(a.travel / step)
  a.travel += moved
  const footfall = Math.floor(a.travel / step) !== before
  if (!moved || (!input && !a.path.length)) idle(a, dt)
  else {
    a.frame = (a.running ? 6 : 2) + (Math.floor(a.travel / (a.running ? 21 : 16)) % 4)
    a.rest = 0
  }
  return footfall
}

export function seatTaken(world, id) {
  return (
    world.goal === id ||
    [world.player, ...world.npcs].some((a) => a.activity === 'seated' && a.point.id === id)
  )
}
export function patrol(
  world,
  dt,
  night = false,
  period = night ? 'evening' : farmPeriod('cycle', world.farmer.farm.clock),
) {
  world.npcs.forEach((a, i) => {
    const spec = villagers[i]
    if (spec.station) return
    if (a.reaction) {
      a.activity = ''
      return
    }
    if (
      a.farm &&
      (a.activity === 'farming' || a.activity === 'seated' || (!a.wait && !a.path.length))
    ) {
      tendFarm(world, dt, period, advance, seatTaken)
      return
    }
    if (a.hover || world.goal === spec.id || a.wait > 0) {
      a.wait = Math.max(0, a.wait - dt)
      idle(a, dt)
      if (a.activity === 'chat') a.dir = a.rest % 3 < 1.5 ? 'right' : 'left'
      return
    }
    if (!a.path.length) {
      a.activity = ''
      const stops = (night && spec.nightStops) || spec.stops
      for (let count = 0; count < stops.length; count++) {
        a.stop = (a.stop + 1) % stops.length
        const next = points[stops[a.stop]]
        if (
          next.bench &&
          (seatTaken(world, next.id) || world.npcs.some((n) => n !== a && n.path.at(-1) === next))
        )
          continue
        a.path = route(a.point, next).slice(1)
        if (a.path.length) break
      }
      if (!a.path.length) {
        a.wait = 1
        return
      }
    }
    const destination = a.path.at(-1)
    if (destination.bench && seatTaken(world, destination.id)) {
      a.path = []
      idle(a, dt)
      return
    }
    // Yield to a stationary villager only while approaching a shared junction.
    const blocked = world.npcs.some(
      (other, j) =>
        j !== i &&
        (other.wait > 0 || j < i) &&
        distance(a.point, other.point) < 31 &&
        distance(a.path[0], other.point) < distance(a.point, other.point),
    )
    if (blocked) {
      idle(a, dt)
      return
    }
    advance(a, dt)
    if (!a.path.length) {
      a.activity = a.point.bench
        ? 'seated'
        : a.point.id === 'arcade' ||
            world.npcs.some((other) => other !== a && distance(a.point, other.point) < 80)
          ? 'chat'
          : ''
      a.wait = (a.activity ? 5 : 1.8) + i * 0.43
      a.dir = 'down'
    }
  })
}

const clamp = (v, max) => Math.max(0, Math.min(max, v))
export function camera(width, height, focus, zoom = 1) {
  const scale = Math.max(width / bounds.width, height / bounds.height) * zoom
  return frameCamera(width, height, focus, scale, bounds)
}
export function frameCamera(width, height, focus, scale, size) {
  const offset = (center, span, room) =>
    span >= room ? (room - span) / 2 : clamp(center - span / 2, room - span)
  const x = offset(focus.x, width / scale, size.width)
  const y = offset(focus.y, height / scale, size.height)
  return { x, y, scale }
}
export function follow(current, target, dt) {
  const k = 1 - Math.exp(-dt * 8)
  for (const key of ['x', 'y', 'scale']) {
    const delta = target[key] - current[key]
    current[key] = Math.abs(delta) < 0.0001 ? target[key] : current[key] + delta * k
  }
  return current
}
