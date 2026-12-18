import { dogs, followRules, chaseRules } from '../data/dogs.js'
import { villagers } from '../data/npcs.js'
import { distance, points, route } from '../utils/route.js'
import { actor, advance, face } from './simulation.js'

const choose = (list, rng) => list[Math.floor(rng() * list.length)]
const duration = ([low, high], rng) => low + rng() * (high - low)
const cost = (path) => path.slice(1).reduce((n, p, i) => n + distance(path[i], p), 0)
const toward = (dog, p) => {
  if (distance(dog.point, p) > 1) dog.dir = face(dog.point, p)
}
const moving = new Set(['run', 'walk', 'chase'])

function pose(dog, clip) {
  if (dog.clip === clip) return
  dog.clip = clip
  dog.clock = 0
  dog.frame = 0
  dog.travel = 0
}
function stay(dog, state, seconds, clip) {
  dog.state = state
  dog.remaining = seconds
  dog.path = []
  dog.destination = null
  pose(dog, clip)
}
function travel(dog, state, target, clip) {
  const path = route(dog.point, points[target])
  if (path.length < 2) return false
  dog.state = state
  dog.destination = target
  dog.path = path.slice(1)
  dog.speed = clip === 'walk' ? dog.spec.walk : dog.spec.run
  pose(dog, clip)
  return true
}
function nextPlace(dog, places, rng) {
  const options = places.filter(
    (id) => id !== dog.lastPlace && distance(dog.point, points[id]) > 40,
  )
  return choose(options.length ? options : places, rng)
}
export function companions(rng = Math.random, rules = chaseRules) {
  const [georgy, alex] = dogs.map((spec) => ({
    ...actor(points[spec.spawn], spec.walk),
    spec,
    clock: 0,
    lastPlace: spec.spawn,
    cooldown: 0,
    mealIn: spec.id === 'alex' ? 31 : 23,
    leg: 0,
    checkIn: rules.checkEvery,
  }))
  stay(georgy, 'idle', 2.4, 'look')
  stay(alex, 'sleeping', 8, 'sleep')
  return { georgy, alex, all: [georgy, alex], rng, rules, chase: null }
}

function stepDog(dog, dt) {
  advance(dog, dt)
  const stride = dog.clip === 'walk' ? dog.spec.stride : dog.spec.runStride
  dog.frame = Math.floor((dog.travel * 8) / stride) % 8
}
export function animateRest(dog, dt) {
  dog.clock += dt
  const duration = { sleep: 2.8, eat: 1.15, happy: 0.85, wake: 1.05, stretch: 1.4 }[dog.clip] ?? 2.1
  dog.frame = Math.floor((dog.clock * 8) / duration) % 8
}
function followPlayer(g, world, dt) {
  const p = world.player.point
  g.remaining -= dt
  if (g.remaining <= 0) {
    g.cooldown = followRules.cooldown
    stay(g, 'resting', 3, 'sit')
    return
  }
  g.checkIn -= dt
  if (g.checkIn <= 0) {
    g.checkIn = 0.22
    g.path = route(g.point, p).slice(1)
  }
  const gap = distance(g.point, p)
  if (gap < followRules.gap || !g.path.length) {
    g.path = []
    toward(g, p)
    pose(g, g.state === 'affection' ? 'happy' : 'idle')
    animateRest(g, dt)
    return
  }
  const fast = gap > 98 || world.player.running
  g.speed = fast ? g.spec.run + 38 : g.spec.walk
  pose(g, fast ? 'run' : 'walk')
  stepDog(g, dt)
}

function updateGeorgy(g, world, dt, rng) {
  if (g.state === 'affection' || g.state === 'following') {
    if (g.state === 'affection' && g.remaining < followRules.duration - 2) g.state = 'following'
    followPlayer(g, world, dt)
    return
  }
  if (
    g.cooldown <= 0 &&
    g.state !== 'eating' &&
    distance(g.point, world.player.point) < followRules.radius
  ) {
    g.checkIn -= dt
    if (g.checkIn <= 0) {
      g.checkIn = 2
      if (rng() < 0.5) {
        stay(g, 'affection', followRules.duration, 'happy')
        g.checkIn = 0
        return
      }
    }
  }
  if (g.path.length) {
    if (g.state === 'exploring' && g.social <= 0) {
      const friend = world.npcs.find((n) => !n.reaction && distance(n.point, g.point) < 52)
      if (friend) {
        g.social = 22
        toward(g, friend.point)
        stay(g, 'idle', 1.45, 'happy')
        return
      }
    }
    stepDog(g, dt)
    if (g.path.length) return
    g.lastPlace = g.destination
    g.dir = 'down'
    if (g.destination === g.spec.food) {
      g.mealIn = 38 + rng() * 28
      g.dir = 'right'
      stay(g, 'eating', 3.5, 'eat')
    } else if (g.state === 'running') {
      stay(g, 'resting', duration(g.spec.restSeconds, rng), choose(['sit', 'rest', 'happy'], rng))
    } else stay(g, 'idle', 1.5 + rng() * 2, choose(['idle', 'look'], rng))
    return
  }
  animateRest(g, dt)
  g.remaining -= dt
  if (g.remaining > 0) return
  if (g.mealIn <= 0 && g.point !== points[g.spec.food]) {
    travel(g, 'exploring', g.spec.food, 'walk')
  } else {
    const run = g.leg++ % 2 === 0
    const options = run ? g.spec.runs : g.spec.stops
    travel(g, run ? 'running' : 'exploring', nextPlace(g, options, rng), run ? 'run' : 'walk')
  }
}

// A villager runs down an existing road. Alex follows the same bends a short
// distance behind. Both start at their exact current position, including mid-edge.
const escapeStops = [
  'woodEast',
  'stoneEast',
  'northWest',
  'southEast',
  'southWest',
  'northEast',
  'junction',
  'square',
]
function escapePath(npc, approach, minimum, rng) {
  const before = approach.at(-2)
  const start = npc.point
  const away = escapeStops
    .map((id) => route(start, points[id]))
    .filter((path) => {
      if (path.length < 2 || cost(path) < minimum) return false
      const next = path[1]
      return (
        (start.x - before.x) * (next.x - start.x) + (start.y - before.y) * (next.y - start.y) >=
        -0.01
      )
    })
  return choose(away, rng)
}
export function tryChase(pack, world) {
  const { alex: a, rng, rules: r } = pack
  if (
    pack.chase ||
    a.cooldown > 0 ||
    !['wandering', 'resting', 'idle'].includes(a.state) ||
    a.hover ||
    world.goal ||
    a.mealIn <= 0
  )
    return false
  const nearby = world.npcs
    .map((npc, i) => ({ npc, i, d: distance(a.point, npc.point) }))
    .filter(
      ({ npc, i, d }) =>
        !villagers[i].station &&
        !npc.hover &&
        !npc.reaction &&
        npc.activity !== 'farming' &&
        npc.activity !== 'seated' &&
        d >= 44 &&
        d <= r.radius,
    )
    .sort((a, b) => a.d - b.d)
  if (!nearby.length || rng() >= r.probability) return false
  for (const { npc, i } of nearby) {
    const approach = route(a.point, npc.point)
    if (approach.length < 2 || cost(approach) > r.radius * 1.2) continue
    const escape = escapePath(npc, approach, Math.min(r.maxDistance, r.duration * r.fleeSpeed), rng)
    if (!escape) continue
    pack.chase = {
      npc,
      i,
      phase: 'surprise',
      elapsed: 0,
      covered: 0,
      escape,
      approach,
      originalSpeed: npc.speed,
      destination: npc.path.at(-1) ?? npc.point,
    }
    npc.reaction = 'surprised'
    npc.dir = face(npc.point, a.point)
    npc.frame = 0
    npc.travel = 0
    toward(a, npc.point)
    stay(a, 'chasing', r.surprise, 'look')
    return true
  }
  return false
}
export function endChase(pack) {
  const event = pack.chase
  if (!event) return
  const { npc, destination, originalSpeed } = event
  npc.speed = originalSpeed
  npc.running = false
  npc.reaction = null
  npc.frame = 0
  npc.travel = 0
  npc.wait = 1.35
  npc.path = route(npc.point, destination).slice(1)
  const { alex: a } = pack
  a.cooldown = pack.rules.cooldown
  pack.chase = null
  const bed = nextPlace(a, a.spec.naps, pack.rng)
  if (!travel(a, 'returning', bed, 'walk')) stay(a, 'resting', 4, 'sit')
}
function chaseStep(pack, world, dt) {
  const event = pack.chase
  const { alex: a, rules: r } = pack
  const { npc, i } = event
  if (a.hover || npc.hover || world.goal === a.spec.id || world.goal === villagers[i].id) {
    endChase(pack)
    return
  }
  event.elapsed += dt
  if (event.phase === 'surprise') {
    animateRest(a, dt)
    npc.frame = Math.floor(event.elapsed * 7) % 2
    if (event.elapsed < r.surprise) return
    event.phase = 'fleeing'
    event.elapsed = 0
    npc.reaction = 'fleeing'
    npc.path = event.escape.slice(1)
    npc.running = true
    npc.speed = r.fleeSpeed
    a.path = event.approach.slice(1).concat(npc.path)
    a.speed = a.spec.run
    pose(a, 'chase')
    return
  }
  const step = Math.min(
    dt,
    (r.maxDistance - event.covered) / Math.max(npc.speed, a.speed),
    r.duration - (event.elapsed - dt),
  )
  if (step > 0) {
    advance(npc, step)
    if (distance(a.point, npc.point) > 30) stepDog(a, step)
    else a.frame = 0
    event.covered += step * Math.max(npc.speed, a.speed)
  }
  if (
    event.elapsed >= r.duration ||
    event.covered >= r.maxDistance - 0.001 ||
    !npc.path.length ||
    !a.path.length
  )
    endChase(pack)
}

function updateAlex(pack, world, dt) {
  const { alex: a, rng, rules } = pack

  a.checkIn -= dt
  if (a.checkIn <= 0) {
    a.checkIn = rules.checkEvery
    if (tryChase(pack, world)) return
  }
  if (a.path.length) {
    stepDog(a, dt)
    if (a.path.length) return
    a.lastPlace = a.destination
    a.dir = 'down'
    if (a.destination === a.spec.food) {
      a.mealIn = 50 + rng() * 30
      a.dir = 'right'
      stay(a, 'eating', 4.8, 'eat')
    } else if (a.spec.naps.includes(a.destination)) {
      stay(a, 'sleeping', duration(a.spec.napSeconds, rng), 'sleep')
    } else stay(a, 'resting', 4 + rng() * 4, choose(['sit', 'rest'], rng))
    return
  }
  animateRest(a, dt)
  a.remaining -= dt
  if (a.remaining > 0) return
  if (a.state === 'sleeping') stay(a, 'waking', 1.05, 'wake')
  else if (a.state === 'waking' && a.clip === 'wake') stay(a, 'waking', 1.4, 'stretch')
  else if (a.state === 'waking') stay(a, 'idle', 2.8, 'look')
  else if (a.mealIn <= 0 && a.point !== points[a.spec.food])
    travel(a, 'wandering', a.spec.food, 'walk')
  else if (a.state === 'resting' || a.state === 'eating' || a.state === 'affection') {
    const bed = nextPlace(a, a.spec.naps, rng)
    travel(a, 'returning', bed, rng() < 0.3 ? 'run' : 'walk')
  } else travel(a, 'wandering', nextPlace(a, a.spec.stops, rng), 'walk')
}

export function updateCompanions(pack, world, dt) {
  for (const dog of pack.all) {
    dog.cooldown = Math.max(0, dog.cooldown - dt)
    dog.social = Math.max(0, (dog.social ?? 0) - dt)
    dog.mealIn -= dt
    if (dog === pack.alex && pack.chase) {
      chaseStep(pack, world, dt)
      continue
    }
    if (dog.hover || world.goal === dog.spec.id) {
      if (moving.has(dog.clip)) dog.frame = 0
      continue
    }
    if (dog === pack.georgy) updateGeorgy(dog, world, dt, pack.rng)
    else updateAlex(pack, world, dt)
  }
}
export function greet(pack, dog) {
  if (dog === pack.alex) endChase(pack)
  if (dog.state !== 'sleeping') stay(dog, 'idle', 2, 'look')
  dog.dir = 'down'
}
export function interact(pack, dog, action) {
  dog.dir = 'down'
  dog.checkIn = 0
  if (action === 'wake') stay(dog, 'waking', 1.4, 'stretch')
  else stay(dog, 'affection', dog === pack.georgy ? followRules.duration : 3, 'happy')
}
