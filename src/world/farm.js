import { points, route, distance, project } from '../utils/route.js'
import { read, save } from '../utils/storage.js'
import { goal } from '../data/harvest.js'

export const farmKey = 'village.farm.v1'
export function farmPeriod(time, elapsed) {
  if (time !== 'cycle') return time === 'sunset' || time === 'night' ? 'evening' : time
  const second = elapsed % 240
  if (second < 38) return 'morning'
  if (second < 82) return 'midday'
  return second < 120 ? 'afternoon' : 'evening'
}
export const clips = [
  'IDLE',
  'INSPECT_CROP',
  'HARVESTING',
  'COLLECTING',
  'CARRYING_HAY',
  'STORING_HAY',
  'WATERING',
  'RESTING',
  'TOOLS',
]
const growth = 54
export function createFarm(rng = Math.random) {
  const plots = Array.from({ length: 9 }, (_, id) => {
    const north = id < 5,
      slot = north ? id : id - 5,
      point = points[(north ? 'north' : 'south') + slot],
      facing = id % 2 ? 'left' : 'right'
    return {
      id,
      point,
      facing,
      // Position the hand on the near edge so the blade crosses the selected stalks.
      work: project({ x: point.x + (facing === 'left' ? 14 : -14), y: point.y }, 1),
      x: 1418 + slot * 37,
      y: north ? 386 : 437,
      w: id === 4 ? 39 : 37,
      h: north ? 49 : 52,
      age: growth,
      watered: false,
    }
  })
  return {
    plots,
    rng,
    hay: 0,
    quest: -1,
    playerPlot: null,
    plot: null,
    state: 'IDLE',
    elapsed: 0,
    clock: 0,
    duration: 0.42,
    nextBreak: 38,
    waterAt: 0,
    revision: 0,
    period: 'morning',
    carrying: false,
  }
}
export function restoreFarm(f) {
  let data
  try {
    data = JSON.parse(read(farmKey))
  } catch {
    return
  }
  if (!data) return
  if (Number.isInteger(data.quest) && data.quest >= 0 && data.quest <= goal) f.quest = data.quest
  if (Number.isInteger(data.hay)) f.hay = Math.max(0, Math.min(6, data.hay))
  for (const p of f.plots) {
    const v = data.plots?.[p.id]
    if (Number.isFinite(v?.age)) {
      p.age = Math.max(0, Math.min(growth, v.age))
      p.watered = v.watered === true
    }
  }
  // A suspended or newly loaded village must always have enough ripe wheat for the helper.
  let missing = goal - Math.max(0, f.quest) - f.plots.filter(ripe).length
  for (const p of [...f.plots].sort((a, b) => b.age - a.age))
    if (missing > 0 && !ripe(p)) {
      p.age = growth
      p.watered = false
      missing--
    }
}
export function saveFarm(f) {
  save(
    farmKey,
    JSON.stringify({
      quest: f.quest,
      hay: f.hay,
      plots: f.plots.map(({ age, watered }) => ({ age, watered })),
    }),
  )
}
export const ripe = (p) => p.age >= growth
export const growing = (p) => p.age >= growth * 0.44
export function available(f) {
  return f.plots.filter((p) => ripe(p) && p !== f.plot)
}
export function cut(f, p) {
  p.age = 0
  p.watered = false
  f.revision++
}
export function gather(world) {
  const f = world.farmer.farm,
    p = f.playerPlot
  if (
    !p ||
    f.quest < 0 ||
    f.quest >= goal ||
    !available(f).includes(p) ||
    distance(world.player.point, p.point) > 1
  )
    return false
  cut(f, p)
  f.playerPlot = null
  f.quest++
  return true
}
function enter(a, state, duration = 0, dir) {
  const f = a.farm
  f.state = state
  f.elapsed = 0
  a.wait = f.duration = duration
  a.frame = 0
  if (dir) a.dir = dir
}
function travel(a, state, to) {
  a.path = route(a.point, to).slice(1)
  enter(a, state)
}
function selectJob(world) {
  const a = world.farmer,
    f = a.farm
  const free = (p) =>
    p !== f.playerPlot &&
    distance(world.player.point, p.work) > 28 &&
    !world.npcs.some((n) => n !== a && distance(n.point, p.point) < 30)
  const ready = f.plots.filter(ripe)
  const dry = f.plots.filter((p) => !ripe(p) && !p.watered && free(p))
  const waterNow =
    dry.length &&
    f.clock >= f.waterAt &&
    (f.period === 'afternoon' || ready.length <= goal || f.clock - f.waterAt > 48 || f.rng() < 0.2)
  // Reserve the helper's five bundles even if the village is paused halfway through.
  const harvest = ready.length > goal - Math.max(0, f.quest)
  const candidates = waterNow ? dry : harvest ? ready.filter(free) : []
  if (!candidates.length || f.clock >= f.nextBreak) {
    f.nextBreak = f.clock + 33 + f.rng() * 20
    enter(a, 'RESTING', 3 + f.rng() * 3, 'down')
    return
  }
  const others = candidates.filter((p) => p.id !== f.last)
  const pool = others.length ? others : candidates
  f.plot = waterNow
    ? pool.reduce((best, p) => (p.age < best.age ? p : best))
    : pool[Math.floor(f.rng() * pool.length)]
  f.last = f.plot.id
  f.water = !!waterNow
  travel(a, 'WALK_TO_CROP', f.plot.work)
}
function taskDone(world) {
  const a = world.farmer,
    f = a.farm,
    p = f.plot
  switch (f.state) {
    case 'WALK_TO_CROP':
      enter(a, 'INSPECT_CROP', 1 + f.rng() * 0.55, p.facing)
      break
    case 'INSPECT_CROP':
      if (f.water && ripe(p)) {
        f.plot = null
        enter(a, 'IDLE', 0.6)
        break
      }
      enter(a, f.water ? 'WATERING' : 'HARVESTING', f.water ? 2.4 : 1.9, a.dir)
      break
    case 'HARVESTING':
      cut(f, p)
      enter(a, 'COLLECTING', 1.4)
      break
    case 'COLLECTING':
      f.plot = null
      f.carrying = true
      travel(a, 'CARRYING_HAY', points.hayLoft)
      break
    case 'CARRYING_HAY':
      enter(a, 'STORING_HAY', 1.45, 'right')
      break
    case 'STORING_HAY':
      f.hay = Math.min(6, f.hay + 1)
      f.carrying = false
      f.revision++
      enter(a, 'IDLE', 0.55 + f.rng() * 0.85, 'down')
      break
    case 'WATERING':
      if (!ripe(p)) {
        p.watered = true
        f.revision++
      }
      f.waterAt = f.clock + 6
      f.plot = null
      enter(a, 'IDLE', 0.75, 'down')
      break
    case 'RETURNING':
      if (a.point === points.wheat) {
        f.tools = true
        enter(a, 'RETURNING', 1.25, 'left')
      } else enter(a, 'RESTING', 5, 'down')
      break
    case 'RESTING':
      enter(a, 'IDLE', 0.9 + f.rng() * 0.65, f.rng() < 0.5 ? 'left' : 'right')
      break
    default:
      selectJob(world)
  }
}
// Keep route progress on the centre line and use the shoulder to pass on the
// public road. Lock the side for the whole encounter, including through turns.
function passOnRoad(world) {
  const a = world.farmer,
    f = a.farm
  a.lanePoint = null
  if (f.state !== 'RETURNING' || a.point.x >= points.stoneEast.x || !a.path.length) {
    f.passing = null
    return
  }
  const { x, y } = a.point
  let closest = 62,
    actor
  for (const n of [...world.npcs, world.player]) {
    if (n === a || n.point === points.fountainEast) continue
    const gap = distance(a.point, n.point)
    if (gap < closest) {
      closest = gap
      actor = n
    }
  }
  if (!actor) {
    f.passing = null
    return
  }
  if (!f.passing) {
    const shared = a.point.edge?.includes(actor.path[0]) && a.point.edge?.includes(actor.path[1])
    const [from, to] = (shared ? a.point.edge : actor.point.edge) ?? [a.point, a.path[0]]
    const dx = to.x - from.x,
      dy = to.y - from.y
    const side = dx * (actor.point.y - y) > dy * (actor.point.x - x) ? -1 : 1
    const scale = side / Math.max(1, Math.hypot(dx, dy))
    f.passing = { x: -dy * scale, y: dx * scale }
  }
  const amount = Math.min(
    24,
    (62 - closest) * 0.6,
    points.stoneEast.x - x,
    distance(a.point, points.eastFork),
  )
  a.lanePoint = { x: x + f.passing.x * amount, y: y + f.passing.y * amount }
  // At a bend another walker can cross the shoulder before reaching the junction.
  const d = distance(a.lanePoint, actor.point)
  if (d < 23 && d > 0) {
    a.lanePoint.x += ((a.lanePoint.x - actor.point.x) * (23 - d)) / d
    a.lanePoint.y += ((a.lanePoint.y - actor.point.y) * (23 - d)) / d
  }
}
export function tendFarm(world, dt, period, advance, seatTaken) {
  const a = world.farmer,
    f = a.farm
  if (a.activity !== 'seated') a.activity = 'farming'
  f.clock += dt
  for (const p of f.plots)
    if (!ripe(p)) {
      const sprout = growing(p)
      p.age = Math.min(growth, p.age + dt * (p.watered ? 2.4 : 1))
      if (sprout !== growing(p) || ripe(p)) {
        if (ripe(p)) p.watered = false
        f.revision++
      }
    }
  const evening = period === 'evening'
  if (f.period !== period) {
    f.period = period
    if (!evening && f.offDuty) {
      a.activity = 'farming'
      f.offDuty = false
      travel(a, 'RETURNING', points.farm)
    } else if (!evening && a.point === points.farm) enter(a, 'IDLE', 0.35, 'left')
  }
  if (a.hover || world.goal === 'farmer') return
  if (evening && f.offDuty) {
    if (a.activity === 'seated') {
      f.elapsed += dt
      a.frame = f.elapsed % 3 < 0.18 ? 1 : 0
      a.dir = 'down'
      return
    }
    if (a.path.at(-1) === points.fountainEast && seatTaken(world, 'fountainEast'))
      travel(a, 'RETURNING', points.eastFork)
  } else if (
    evening &&
    !f.carrying &&
    !['RETURNING', 'HARVESTING', 'COLLECTING', 'WATERING'].includes(f.state)
  ) {
    f.plot = null
    if (a.point !== points.farm) travel(a, 'RETURNING', points.wheat)
    else {
      f.offDuty = true
      travel(a, 'RETURNING', points.eastFork)
    }
  }
  if (a.path.length) {
    const blocked = world.npcs.some(
      (n) =>
        n !== a &&
        n.activity !== 'seated' &&
        (n.wait > 0 || n.hover) &&
        distance(a.point, n.point) < 30 &&
        distance(a.path[0], n.point) < distance(a.point, n.point),
    )
    if (blocked) {
      a.frame = 0
      return
    }
    const previous = a.lanePoint ?? a.point
    advance(a, dt)
    passOnRoad(world)
    const at = a.lanePoint ?? a.point
    const step = distance(previous, at)
    const limit = a.speed * dt * 1.65
    if (step > limit && a.path.length) {
      a.lanePoint = {
        x: previous.x + ((at.x - previous.x) * limit) / step,
        y: previous.y + ((at.y - previous.y) * limit) / step,
      }
    }
    if (a.path.length) return
    if (a.point === points.fountainEast) {
      a.activity = 'seated'
      enter(a, 'RESTING', 6, 'down')
      return
    }
  }
  if (evening && f.offDuty && a.point === points.eastFork) {
    if (!seatTaken(world, 'fountainEast')) travel(a, 'RETURNING', points.fountainEast)
    else {
      a.dir = 'down'
      a.frame = 0
    }
    return
  }
  f.elapsed += dt
  a.wait = Math.max(0, f.duration - f.elapsed)
  if (a.wait > 0) {
    a.frame = (f.elapsed + 0.2) % 2.1 < 0.16 ? 1 : 0
    if (f.state === 'RESTING' || f.state === 'IDLE')
      a.dir = ['down', 'left', 'down', 'right'][Math.floor(f.elapsed / 1.45) % 4]
    return
  }
  if (f.tools) {
    f.tools = false
    travel(a, 'RETURNING', points.farm)
  } else if (evening && a.point === points.farm) enter(a, 'RESTING', 6, 'down')
  else taskDone(world)
}

// Atlas rows are task × facing. Carrying uses the distance-driven walking frame.
export function farmPose(a) {
  const f = a.farm
  const clip = clips.indexOf(f.tools ? 'TOOLS' : f.state)
  if (clip < 0 || a.reaction || a.activity === 'seated') return null
  const idle = f.state === 'RESTING' || f.state === 'IDLE'
  const cell =
    f.carrying && f.state === 'CARRYING_HAY'
      ? a.frame >= 2
        ? a.frame - 2
        : 4
      : idle
        ? Math.floor(f.elapsed * 3) % 8
        : Math.min(7, Math.floor((8 * f.elapsed) / f.duration))
  return { clip, cell }
}
