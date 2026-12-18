import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  entrance,
  stations,
  walkable,
  indoorPath,
  steerInside,
  nearbyStation,
  workshopLife,
} from '../src/world/projectsHouse.js'
import { actor, advance } from '../src/world/simulation.js'
import { distance } from '../src/utils/route.js'

test('every workshop station can be reached from every other without crossing furniture', () => {
  for (const from of stations)
    for (const target of stations) {
      const a = actor(from.point, 218)
      a.path = indoorPath(from.point, target.point)
      assert.ok(a.path.length, from.id + ' to ' + target.id)
      while (a.path.length) {
        advance(a, 1 / 60)
        assert.ok(walkable(a.point))
      }
      assert.equal(nearbyStation(a.point), target)
    }
  const a = actor(entrance, 360)
  a.running = true
  for (let i = 0; i < 20; i++) advance(a, 0.04, [0, -1], steerInside)
  assert.ok(a.point.y >= 653 && a.point.y < 670)
  for (const [x, y] of [
    [837, 560],
    [335, 512],
    [1440, 401],
    [517, 720],
    [1190, 541],
    [1320, 710],
    [87, 767],
    [500, 820],
    [835, 898],
  ]) {
    assert.deepEqual(indoorPath(entrance, { x, y }), [])
  }
})
test('the workshop tour, feeding, play and return to bed remain on valid paths', (t) => {
  let seed = 8
  t.mock.method(Math, 'random', () => (seed = (seed * 16807) % 2147483647) / 2147483647)
  const life = workshopLife()
  const seen = Object.fromEntries(life.all.map((a) => [a.id, new Set()]))
  const dev = life.all.find((a) => a.developer)
  let returned = false,
    chase = -Infinity,
    chasing = false,
    afterChase = false
  const deskFrames = new Set()
  for (let i = 0; i < 12000; i++) {
    const previous = life.all.map((a) => a.point)
    life.update(0.025, entrance)
    for (const [j, a] of life.all.entries()) {
      assert.ok(walkable(a.point))
      assert.ok(distance(previous[j], a.point) <= a.speed * 0.025 + 0.001, a.id + ' moved too far')
      seen[a.id].add(a.clip ?? a.state)
      if (a === dev && a.state === 'typing') {
        deskFrames.add(a.frame)
        if (seen.trader.has('watching')) returned = true
      }
      if (a.id === 'alex' && a.clip === 'sleep' && Number.isFinite(chase)) afterChase = true
    }
    const running = life.all.some((a) => a.reaction)
    if (running && !chasing) {
      assert.ok(i * 0.025 - chase >= 50)
      chase = i * 0.025
    }
    if (running) assert.ok(i * 0.025 - chase < 4.6)
    chasing = running
  }
  assert.ok(returned && afterChase)
  assert.ok(deskFrames.size > 1)
  for (const state of ['sitting', 'looking', 'walking', 'typing', 'watching'])
    assert.ok(seen.trader.has(state), state)
  for (const state of ['stretch', 'wake', 'chase', 'walk', 'sleep', 'eat'])
    assert.ok(seen.alex.has(state), 'Alex ' + state)
  for (const state of ['run', 'walk', 'sleep', 'eat', 'happy', 'sit', 'rest'])
    assert.ok(seen.georgy.has(state), 'Georgy ' + state)
  for (const pet of life.all.filter((a) => a.pet)) {
    life.greet(pet, entrance)
    assert.equal(pet.clip, 'happy')
    assert.ok(pet.cooldown > 0)
  }
})
