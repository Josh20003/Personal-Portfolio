import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { Buffer } from 'node:buffer'
import { clips, dogs, dogFrames, chaseRules } from '../src/data/dogs.js'
import { villagers } from '../src/data/npcs.js'
import { points, project, distance } from '../src/utils/route.js'
import { createWorld, patrol, advance } from '../src/world/simulation.js'
import { companions, updateCompanions, tryChase, greet, interact } from '../src/world/companions.js'

// The project's source-art writer uses one IDAT chunk with unfiltered RGBA rows.
// Read actual output pixels so an empty or repeated strip cannot pass as animation.
function sheet(name, width, height, columns, rows) {
  const data = readFileSync(new URL('../public/' + name + '.png', import.meta.url))
  assert.equal(data.readUInt32BE(16), width * columns)
  assert.equal(data.readUInt32BE(20), height * rows)
  const start = data.indexOf('IDAT') + 4
  const raw = inflateSync(data.subarray(start, start + data.readUInt32BE(start - 8)))
  const stride = width * columns * 4 + 1
  return (row, first, count) => {
    const cells = new Set()
    for (let i = first; i < first + count; i++) {
      const pixels = Buffer.concat(
        Array.from({ length: height }, (_, y) => {
          const pos = (row * height + y) * stride + 1 + i * width * 4
          return raw.subarray(pos, pos + width * 4)
        }),
      )
      assert.ok(pixels.includes(255), name + ' has a blank cell')
      cells.add(pixels.toString('base64'))
    }
    return cells.size
  }
}
test('both dogs change poses in every direction of every generated clip', () => {
  for (const { id } of dogs) {
    const variants = sheet(id, 48, 40, dogFrames, clips.length * 4)
    for (const [i, clip] of clips.entries())
      for (let dir = 0; dir < 4; dir++) {
        const count = variants(i * 4 + dir, 0, dogFrames)
        assert.ok(
          count >= (['run', 'walk', 'chase'].includes(clip) ? 4 : 2),
          id + ' ' + clip + ' ' + dir + ' ' + count,
        )
      }
  }
})
test('player and villagers have distinct directional walking and running frames', () => {
  for (const id of ['josh', ...villagers.map((v) => v.id)]) {
    const variants = sheet(id, 24, 36, 11, 4)
    for (let dir = 0; dir < 4; dir++) {
      assert.equal(variants(dir, 2, 4), 4, id + ' walk ' + dir)
      assert.equal(variants(dir, 6, 4), 4, id + ' run ' + dir)
      assert.ok(variants(dir, 2, 8) > 4)
    }
  }
})

function tick(pack, w, dt = 0.016) {
  patrol(w, dt)
  updateCompanions(pack, w, dt)
}
test('independent schedules include naps, stretching, food, running, grass and following', () => {
  const w = createWorld(),
    pack = companions(() => 0.27)
  const seen = [new Set(), new Set()]
  // Wait along Georgy's route so his proximity check can start a follow.
  w.player.point = points.garden
  let alexRest = 0,
    georgyRest = 0,
    grass = false
  // The roaming guard crosses Alex's path later in the day than Nico used to.
  for (let i = 0; i < 12000; i++) {
    const prev = pack.all.map((a) => a.point)
    tick(pack, w)
    pack.all.forEach((a, k) => {
      seen[k].add(a.state)
      seen[k].add(a.clip)
      assert.ok(distance(prev[k], a.point) <= 0.016 * 210 + 0.001)
      assert.ok(a.frame >= 0 && a.frame < dogFrames)
      if (i % 10 === 0) assert.ok(project(a.point, 0.0001), a.spec.name + ' left the paths')
      if (a.state === 'eating') assert.equal(a.point, points[a.spec.food])
    })
    if (pack.georgy.spec.runs.some((id) => points[id] === pack.georgy.point)) grass = true
    if (['resting', 'sleeping'].includes(pack.alex.state)) alexRest++
    if (pack.georgy.state === 'resting') georgyRest++
  }
  assert.ok(alexRest > georgyRest * 2)
  assert.ok(grass)
  for (const state of [
    'running',
    'exploring',
    'resting',
    'following',
    'affection',
    'eating',
    'run',
    'walk',
  ])
    assert.ok(seen[0].has(state), state)
  for (const state of [
    'sleeping',
    'waking',
    'wake',
    'stretch',
    'wandering',
    'eating',
    'chasing',
    'returning',
    'resting',
  ])
    assert.ok(seen[1].has(state), state)
})
test('greetings, waking, petting and a moving player change dog behavior', () => {
  const pack = companions(() => 0.8),
    w = createWorld()
  const { georgy: g, alex: a } = pack
  greet(pack, a)
  assert.equal(a.clip, 'sleep')
  interact(pack, a, 'wake')
  assert.equal(a.clip, 'stretch')
  interact(pack, a, 'pet')
  assert.equal(a.clip, 'happy')
  greet(pack, g)
  interact(pack, g, 'pet')
  assert.equal(g.clip, 'happy')
  for (let i = 0; i < 230; i++) {
    if (i < 95) advance(w.player, 0.016, [1, 0])
    tick(pack, w)
  }
  assert.equal(g.state, 'following')
  assert.ok(distance(g.point, w.player.point) < 45)
  assert.notEqual(a.state, 'affection')
})

function nearby(rng = () => 0.1, overrides = {}) {
  const w = createWorld(),
    pack = companions(rng, { ...chaseRules, ...overrides })
  const npc = w.npcs[0]
  npc.point = points.garden
  pack.alex.point = points.lane
  pack.alex.state = 'idle'
  return { pack, w, npc }
}
test('chase gates reject sleep, food, distance, focus, active navigation, invalid paths and failed rolls', () => {
  const { pack, w, npc } = nearby()
  const a = pack.alex
  for (const changes of [
    { state: 'sleeping' },
    { state: 'waking' },
    { state: 'eating' },
    { mealIn: 0 },
    { hover: true },
    { cooldown: 1 },
    { point: points.summit },
    { point: { x: 628, y: 625 } },
  ]) {
    const saved = { hover: false, ...a }
    Object.assign(a, changes)
    assert.equal(tryChase(pack, w), false)
    Object.assign(a, saved)
  }
  npc.hover = true
  assert.equal(tryChase(pack, w), false)
  npc.hover = false
  w.goal = 'about'
  assert.equal(tryChase(pack, w), false)
  w.goal = null
  pack.rng = () => chaseRules.probability
  assert.equal(tryChase(pack, w), false)
  pack.rng = () => chaseRules.probability - 0.001
  assert.ok(tryChase(pack, w))
})
test('surprise, escape and recovery respect speed, road, cooldown, time and distance bounds', () => {
  for (const options of [{ duration: 1.25 }, { maxDistance: 86 }, {}]) {
    const { pack, w, npc } = nearby(() => 0.1, options)
    const a = pack.alex,
      original = npc.speed,
      r = pack.rules
    assert.ok(tryChase(pack, w))
    assert.equal(npc.reaction, 'surprised')
    let steps = 0,
      fled = false,
      covered = 0
    while (pack.chase && steps++ < 400) {
      const prev = npc.point,
        dog = a.point
      tick(pack, w)
      if (steps * 0.016 < r.surprise) assert.equal(npc.point, prev)
      if (npc.reaction === 'fleeing') {
        fled = true
        assert.equal(npc.running, true)
      }
      assert.ok(project(npc.point, 0.00001) && project(a.point, 0.00001))
      assert.ok(distance(npc.point, prev) <= r.fleeSpeed * 0.016 + 0.001)
      covered += distance(a.point, dog)
    }
    assert.ok(fled && covered > 0 && covered <= r.maxDistance + 0.001)
    assert.ok(steps * 0.016 <= r.duration + r.surprise + 0.033)
    assert.equal(npc.speed, original)
    assert.equal(npc.reaction, null)
    assert.equal(a.state, 'returning')
    assert.equal(a.cooldown, r.cooldown)
    const recovered = npc.point
    for (let i = 0; i < 60; i++) tick(pack, w)
    assert.equal(npc.point, recovered)
    for (let i = 0; i < 1200; i++) {
      tick(pack, w)
      assert.equal(pack.chase, null)
    }
    assert.notEqual(npc.point, recovered)
    assert.notEqual(a.state, 'chasing')
  }
})
test('interacting with a participant interrupts a chase without teleporting either one', () => {
  const { pack, w, npc } = nearby()
  assert.ok(tryChase(pack, w))
  for (let i = 0; i < 80; i++) tick(pack, w)
  const places = [pack.alex.point, npc.point]
  w.goal = villagers[0].id
  tick(pack, w)
  assert.equal(pack.chase, null)
  assert.deepEqual([pack.alex.point, npc.point], places)
  assert.equal(npc.speed, villagers[0].pace)
  assert.equal(npc.running, false)
})
