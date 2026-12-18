import { dogs } from '../data/dogs.js'
import { actor, advance, face } from './simulation.js'
import { distance } from '../utils/route.js'
export const spot = (x, y, activity, dir, seat) => ({ x, y, activity, dir, seat })
const pick = (list) => list[Math.floor(Math.random() * list.length)]
export function indoorLife({
  people: villagers,
  places,
  lounge,
  walk,
  snack,
  indoorPath,
  walkable,
  start,
  wait,
  chatter,
  chase,
  developer,
  tour,
}) {
  const all = [...villagers, ...dogs].map((spec, i) => {
    const pet = i >= villagers.length
    const at = pet ? lounge[i - villagers.length] : places[start[i]]
    const name = spec.name
    return {
      ...actor(at, spec.pace ?? spec.walk, i),
      dir: at.dir,
      id: spec.id,
      name,
      icon: pet ? 'heart' : 'user',
      dialogue: !pet,
      action: pet ? 'Pet ' + name : undefined,
      pet,
      visitor: true,
      spec: pet ? spec : null,
      pace: spec.pace * 1.8 || spec.walk,
      home: at,
      at,
      sign: at.seat ?? [at.x, at.y - 56],
      line: pet ? spec.text.pet : chatter[i],
      state: at.activity,
      clip: pet ? 'sleep' : null,
      wait: wait[i],
      seatIndex: spec.seatIndex ?? i + 1,
      developer: spec.id === developer,
      tourIndex: 0,
      timer: 0,
      cooldown: 0,
      yielded: 0,
    }
  })
  const people = all.filter((a) => !a.pet)
  const alex = all.find((a) => a.id === 'alex')
  let chaseTime = 0,
    chaseCooldown = 18,
    prey
  function settle(a, at, seconds) {
    a.at = at
    if (a.developer) seconds = at.activity === 'typing' ? 12 : 3.4
    a.arrival = 0
    a.state = at.activity ?? 'idle'
    a.dir = at.dir ?? a.dir
    a.wait =
      seconds ?? (a.state === 'sleep' ? (a === alex ? 24 : 6) : a.pet ? 2 : 4 + Math.random() * 9)
    a.timer = 0
    a.running = false
    a.frame = 0
  }
  function go(a, to, run = false) {
    if (!to) return
    const path = indoorPath(a.point, to)
    if (!path.length) return
    if (a.at?.seat) a.dismount = { from: a.at.seat, time: 0 }
    a.path = path
    a.to = to
    a.at = null
    a.timer = 0
    a.running = run
    a.speed = run ? (a.spec?.run ?? 224) : a.pace
    a.state = run ? 'running' : 'walking'
  }
  function stopChase() {
    if (!prey) return
    prey.reaction = null
    prey = null
    chaseCooldown = 50
    go(alex, alex.home)
  }
  function dogChoice(a, player) {
    if (a.state === 'sleep' || a.state === 'wake') {
      a.state = a.state === 'sleep' ? 'wake' : 'stretch'
      a.timer = 0
      a.wait = 0.95
      return
    }
    if (a === alex) {
      if (a.state === 'stretch' && chaseCooldown <= 0) {
        prey = people
          .filter((n) => !n.at?.seat && !n.held)
          .sort((b, c) => distance(a.point, b.point) - distance(a.point, c.point))[0]
        if (prey) {
          chaseTime = 4.4
          prey.reaction = 'surprised'
          go(prey, chase[0], true)
          go(a, prey.point, true)
          return
        }
      }
      go(a, a.at === a.home ? pick([snack, walk[0], walk[1]]) : a.home)
    } else if (a.state !== 'happy' && Math.random() < 0.38) {
      const p = [-58, 58]
        .map((dx) => spot(player.x + dx, player.y, 'happy', dx < 0 ? 'right' : 'left'))
        .find(walkable)
      go(a, p ?? snack, true)
    } else go(a, pick([...walk, a.home].filter((s) => s !== a.at)), Math.random() < 0.66)
  }
  function update(dt, player, animals = true) {
    chaseCooldown -= dt
    if (prey) {
      chaseTime -= dt
      if (chaseTime <= 0 || alex.held || prey.held || !animals) stopChase()
      else {
        prey.reaction = chaseTime > 3.9 ? 'surprised' : 'fleeing'
        if (!prey.path.length) go(prey, prey.point.x > 900 ? chase[0] : chase[1], true)
        if (!alex.path.length || distance(alex.to, prey.point) > 50) go(alex, prey.point, true)
      }
    }
    for (const a of all) {
      a.cooldown = Math.max(0, a.cooldown - dt)
      if (a.held || (a.pet && !animals)) continue
      a.timer += dt
      if (a.arrival < 0.32) a.arrival += dt
      if (a.dismount) {
        a.dismount.time += dt
        if (a.dismount.time >= 0.32) a.dismount = null
        else {
          a.dir = face({ x: a.dismount.from[0], y: a.dismount.from[1] }, a.point)
          a.frame = (Math.floor(a.dismount.time * 12) % 4) + 2
          if (a.pet) {
            a.clip = 'run'
            a.frame = Math.floor(a.dismount.time * 24)
          }
          continue
        }
      }
      if (a.path.length) {
        const blocked = people.some(
          (n) =>
            n !== a &&
            distance(a.point, n.point) < 49 &&
            distance(a.path[0], n.point) < distance(a.point, n.point),
        )
        if (blocked && a.yielded < 0.45 && !a.running) {
          a.yielded += dt
          a.frame = 0
          continue
        }
        if (!blocked) a.yielded = 0
        advance(a, dt)
        if (!a.path.length) settle(a, a.to)
      } else {
        advance(a, dt)
        if (a.state === 'playing' || a.state === 'pool' || a.state === 'talking') {
          if (a.timer % (a.state === 'playing' ? 0.86 : 2.3) < 0.43) a.frame = 10
        }
        if (a.state === 'idle' && a.timer > 2) a.dir = 'up'
        if (a.developer && a.at?.activity === 'typing') {
          const phase = a.timer % 7
          a.state = phase < 4.4 ? 'typing' : phase < 5.7 ? 'sitting' : 'looking'
          a.dir = a.state === 'looking' ? 'left' : 'up'
          a.frame = a.state === 'typing' && a.timer % 0.48 < 0.25 ? 10 : 0
        }
        a.wait -= dt
        if (a.wait <= 0) {
          if (a.pet) dogChoice(a, player)
          else if (a.developer) {
            const next = tour[a.tourIndex % tour.length]
            a.tourIndex++
            go(a, next)
          } else {
            const choices = places.filter(
              (p) =>
                (!developer || !tour.includes(p)) &&
                distance(p, player) > 65 &&
                !people.some((n) => n.at === p || (n.path.length && n.to === p)),
            )
            const partner = people.find((n) => n.state === 'talking' && n !== a)
            const near = partner && choices.find((p) => p.activity === 'talking')
            go(a, near ?? pick(choices))
          }
        }
      }
      a.sign = a.at?.seat ?? [a.point.x, a.point.y - 40]
      if (a.pet) {
        a.clip = a.path.length
          ? a === alex && prey
            ? 'chase'
            : a.running
              ? 'run'
              : 'walk'
          : a.state
        a.frame =
          Math.floor(
            a.path.length
              ? (a.travel * 8) / (a.running ? a.spec.runStride : a.spec.stride)
              : a.timer * (a.clip === 'sleep' ? 2.7 : 8),
          ) % 8
      }
    }
  }
  function greet(a, player) {
    if (a === prey || a === alex) stopChase()
    a.dir = face(a.point, player)
    a.wait = Math.max(a.wait, 1.8)
    a.cooldown = 2
    a.frame = a.pet ? 3 : 10
    if (a.pet) {
      a.clip = 'happy'
      a.state = 'happy'
      a.timer = 0
    }
  }
  return { all, update, greet }
}
