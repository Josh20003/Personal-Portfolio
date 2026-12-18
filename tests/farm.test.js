import test from 'node:test'
import assert from 'node:assert/strict'
import { createWorld, patrol } from '../src/world/simulation.js'
import { distance, points, project } from '../src/utils/route.js'
import {
  available,
  createFarm,
  farmPose,
  gather,
  ripe,
  saveFarm,
  restoreFarm,
} from '../src/world/farm.js'
import { goal, harvestKey, reward } from '../src/data/harvest.js'
import { claimHarvest, fresh, loadGame } from '../src/dungeon/progress.js'

test('Pip works the actual aisles, varies tools, stores hay, rests and returns at dawn', () => {
  const w = createWorld(),
    a = w.farmer,
    f = a.farm
  let seed = 19
  f.rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const visited = new Set(),
    frames = new Set(),
    harvested = new Set()
  let rest = false,
    tools = false,
    water = false
  for (let i = 0; i < 6000; i++) {
    const prev = a.point,
      feet = a.lanePoint ?? prev,
      sec = (i / 20) % 240
    patrol(
      w,
      0.05,
      sec >= 180,
      sec < 38 ? 'morning' : sec < 82 ? 'midday' : sec < 120 ? 'afternoon' : 'evening',
    )
    assert.ok(distance(prev, a.point) <= a.speed * 0.05 + 0.001)
    assert.ok(distance(feet, a.lanePoint ?? a.point) <= a.speed * 0.05 * 1.65 + 0.001)
    for (const npc of w.npcs)
      if (npc !== a) assert.ok(distance(a.lanePoint ?? a.point, npc.point) > 15)
    assert.ok(project(a.point, 0.0001))
    for (const p of f.plots)
      assert.ok(
        !(a.point.x > p.x && a.point.x < p.x + p.w && a.point.y > p.y && a.point.y < p.y + p.h),
      )
    if (a.point.y > 495 && a.point.y < 524 && a.point.x > 1370 && a.point.x < 1550)
      assert.equal(a.point.x, 1466)
    if (f.state === 'HARVESTING') {
      assert.equal(a.point, f.plot.work)
      assert.equal(a.dir, f.plot.facing)
      frames.add(farmPose(a).cell)
      harvested.add(f.plot.id)
    }
    if (f.state === 'CARRYING_HAY') assert.ok(f.carrying)
    if (f.state === 'COLLECTING') assert.ok(!ripe(f.plot))
    if (a.activity === 'seated') {
      assert.equal(a.point, points.fountainEast)
      rest = true
    }
    if (f.tools) tools = true
    if (f.plots.some((p) => p.watered)) water = true
    visited.add(f.state)
  }
  assert.deepEqual(
    visited,
    new Set([
      'IDLE',
      'WALK_TO_CROP',
      'INSPECT_CROP',
      'HARVESTING',
      'COLLECTING',
      'CARRYING_HAY',
      'STORING_HAY',
      'WATERING',
      'RESTING',
      'RETURNING',
    ]),
  )
  assert.ok(tools && water && rest)
  assert.ok(harvested.size >= 3)
  assert.equal(frames.size, 8)
  assert.ok(f.hay > 0 && f.hay <= 6)
  assert.ok(!f.offDuty)
  assert.equal(f.quest, -1)
})
test('five distinct harvests require arrival, exclude Pip’s patch, and regrow on simulation time', () => {
  const w = createWorld(),
    f = w.farmer.farm
  f.rng = () => 0.28
  for (let i = 0; i < 24; i++) patrol(w, 0.05)
  f.quest = 0
  f.playerPlot = f.plot
  w.player.point = f.plot.point
  assert.equal(gather(w), false)
  for (let n = 0; n < goal; n++) {
    const p = available(f)[0]
    f.playerPlot = p
    assert.equal(gather(w), false)
    w.player.point = p.point
    assert.equal(gather(w), true)
    f.playerPlot = p
    assert.equal(gather(w), false)
    assert.equal(f.quest, n + 1)
  }
  f.playerPlot = null
  w.farmer.hover = true
  const pos = w.farmer.point
  for (let i = 0; i < 1100; i++) patrol(w, 0.05)
  assert.equal(pos, w.farmer.point)
  assert.ok(f.plots.every(ripe))
  assert.equal(f.quest, goal)
})
test('field progress survives reload and a deferred reward credits one adventure only', () => {
  const data = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) },
    configurable: true,
  })
  try {
    const f = createFarm()
    f.quest = 3
    f.plots[0].age = 12
    f.plots[0].watered = true
    f.hay = 3
    saveFarm(f)
    const copy = createFarm()
    restoreFarm(copy)
    assert.deepEqual(copy.plots, f.plots)
    assert.equal(copy.quest, 3)
    assert.equal(copy.hay, 3)
    data.set(harvestKey, 'pending')
    assert.equal(loadGame(), null)
    const p = claimHarvest(fresh('Mage'))
    assert.ok(p.wheatBrooch)
    assert.equal(p.gold, reward.gold)
    assert.equal(p.xp, reward.xp)
    assert.equal(loadGame().xp, reward.xp)
    assert.equal(claimHarvest(fresh('Archer')).gold, 0)
  } finally {
    delete globalThis.localStorage
  }
})
