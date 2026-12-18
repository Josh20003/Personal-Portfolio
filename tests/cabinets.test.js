import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arcadeLife } from '../src/world/arcadeLife.js'
import { entrance, indoorPath, walkable, nearbyStation, stations } from '../src/world/arcade.js'
import { newRound, flip, tick, turn } from '../src/world/cabinet.js'

test('all cabinet, desk and exit paths use the same walkable floor', () => {
  for (const from of [entrance, ...stations.map((s) => s.point)]) {
    for (const target of stations) {
      const path = indoorPath(from, target.point)
      assert.deepEqual(path.at(-1), target.point)
      assert.equal(nearbyStation(target.point), target)
      let prev = from
      for (const p of path) {
        for (let i = 0; i <= 50; i++)
          assert.ok(
            walkable({
              x: prev.x + ((p.x - prev.x) * i) / 50,
              y: prev.y + ((p.y - prev.y) * i) / 50,
            }),
          )
        prev = p
      }
    }
  }
  for (const [x, y] of [
    [125, 450],
    [620, 420],
    [1355, 542],
    [405, 618],
    [978, 827],
    [840, 900],
    [100, 412],
  ])
    assert.equal(walkable({ x, y }), false)
})

test('villagers and pets navigate furniture, wake, play, chase and settle again', (t) => {
  let seed = 8
  t.mock.method(Math, 'random', () => (seed = (seed * 16807) % 2147483647) / 2147483647)
  const life = arcadeLife(),
    seen = life.all.map(() => new Set())
  let chases = 0,
    last = -100,
    active = false
  for (let i = 0; i < 12000; i++) {
    life.update(0.025, entrance)
    for (const [j, a] of life.all.entries()) {
      assert.ok(walkable(a.point), a.id + ' off floor at ' + JSON.stringify(a.point))
      seen[j].add(a.clip ?? a.state)
      if (a.reaction) seen[j].add(a.reaction)
    }
    const chasing = life.all.some((a) => a.reaction)
    if (chasing && !active) {
      assert.ok(i * 0.025 - last >= 50)
      last = i * 0.025
      chases++
    }
    if (chasing) assert.ok(i * 0.025 - last < 4.6)
    active = chasing
  }
  assert.ok(chases >= 2)
  for (const states of seen.slice(0, 5)) assert.ok(states.has('walking'))
  for (const state of [
    'sitting',
    'playing',
    'watching',
    'talking',
    'fleeing',
    'sleep',
    'wake',
    'stretch',
    'eat',
    'chase',
    'happy',
    'run',
  ]) {
    assert.ok(
      seen.some((set) => set.has(state)),
      state,
    )
  }
  for (const pet of life.all.filter((a) => a.pet)) {
    life.greet(pet, entrance)
    assert.equal(pet.clip, 'happy')
    assert.ok(pet.cooldown > 0)
  }
})
test('Fetch Run awards pickups, jumps clear of a rock, freezes on pause and ends on impact', () => {
  const g = newRound('fetch')
  g.status = 'playing'
  g.objects = [
    { kind: 'ball', x: 56, h: 14 },
    { kind: 'treat', x: 61, h: 9 },
  ]
  tick(g, 0.03)
  assert.equal(g.score, 150)
  turn(g, 'up')
  for (let i = 0; i < 7; i++) tick(g, 0.05)
  assert.ok(g.y > 40)
  g.objects = [{ kind: 'rock', x: 55, h: 0 }]
  tick(g, 0.03)
  assert.equal(g.status, 'playing')
  g.status = 'paused'
  const snap = structuredClone(g)
  tick(g, 4)
  assert.deepEqual(g, snap)
  g.status = 'playing'
  for (let i = 0; i < 18; i++) tick(g, 0.05)
  g.objects = [{ kind: 'rock', x: 55, h: 0 }]
  tick(g, 0.02)
  assert.equal(g.status, 'over')
})
test('Snack Hunt respects hedges, allows all ten pickups and times out', () => {
  const g = newRound('snack')
  g.status = 'playing'
  tick(g, 0.5)
  function move(game, key) {
    turn(game, key, true)
    tick(game, 0.2)
  }
  for (let i = 0; i < 3; i++) move(g, 'right')
  assert.equal(g.cell, 2)
  const queue = [g],
    visited = new Set([g.cell])
  while (queue.length) {
    const node = queue.shift()
    for (const key of ['up', 'left', 'down', 'right']) {
      const other = structuredClone(node)
      move(other, key)
      if (!visited.has(other.cell)) {
        visited.add(other.cell)
        queue.push(other)
      }
    }
  }
  for (const cell of g.food) assert.ok(visited.has(cell))
  const finish = structuredClone(g)
  finish.food = new Set([1])
  move(finish, 'left')
  assert.equal(finish.status, 'won')
  tick(g, 45)
  assert.equal(g.status, 'over')
})
test('Rune Memory ignores repeat taps, hides wrong answers and completes each difficulty', () => {
  for (const n of [4, 6, 8]) {
    const g = newRound('runes', n)
    g.status = 'playing'
    flip(g, 0)
    flip(g, 0)
    assert.equal(g.moves, 0)
    flip(
      g,
      g.deck.findIndex((v) => v !== g.deck[0]),
    )
    tick(g, 0.8)
    assert.equal(g.open.length, 0)
    for (let i = 0; i < n; i++) {
      flip(g, g.deck.indexOf(i))
      flip(g, g.deck.lastIndexOf(i))
    }
    assert.equal(g.status, 'won')
    assert.equal(g.moves, n + 1)
    assert.ok(g.score >= 100 * n)
  }
})
