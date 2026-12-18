import test from 'node:test'
import assert from 'node:assert/strict'
import { actor, advance } from '../src/world/simulation.js'
import {
  entrance,
  indoorPath,
  nearbyStation,
  stations,
  steerInside,
  walkable,
} from '../src/world/skillHouse.js'
import { drills, reading } from '../src/data/academy.js'
import { skills } from '../src/data/skills.js'
import { safeLink } from '../src/utils/links.js'

test('every pair of stations connects around solid objects and ends with one correct prompt', () => {
  for (const a of stations)
    for (const b of stations) {
      const player = actor(a.point, 360)
      player.path = indoorPath(a.point, b.point)
      assert.equal(player.path.at(-1), b.point, a.id + ' to ' + b.id)
      while (player.path.length) {
        advance(player, 0.01)
        assert.ok(walkable(player.point), JSON.stringify(player.point))
      }
      assert.equal(nearbyStation(player.point), b)
    }
})

test('taps reach the lounge, study seats, library aisle and the gaps between the dummies', () => {
  for (const [x, y] of [
    [260, 505],
    [175, 676],
    [307, 823],
    [844, 319],
    [1320, 372],
    [1456, 445],
    [685, 700],
    [859, 882],
  ]) {
    const point = { x, y }
    const path = indoorPath(entrance, point)
    assert.equal(path.at(-1), point, JSON.stringify(point))
  }
})

test('walls, fireplace, furniture, training props and altar reject entry by click and by foot', () => {
  for (const [x, y] of [
    [12, 345],
    [850, 270],
    [853, 900],
    [200, 376],
    [140, 475],
    [310, 740],
    [480, 610],
    [850, 550],
    [718, 528],
    [991, 520],
    [492, 383],
    [1243, 380],
    [1397, 380],
    [1511, 370],
    [1388, 775],
    [1210, 612],
    [1133, 370],
    [679, 768],
  ]) {
    assert.deepEqual(indoorPath(entrance, { x, y }), [], JSON.stringify({ x, y }))
  }
  const player = actor(entrance, 360)
  for (let i = 0; i < 80; i++) advance(player, 0.05, [0, -1], steerInside)
  assert.ok(player.point.y > 623 && player.point.y < 642)
  for (let i = 0; i < 100; i++) advance(player, 0.05, [0, 1], steerInside)
  assert.ok(player.point.y <= 888 && player.point.y > 870)
  assert.equal(nearbyStation(player.point).id, 'exit')
})

test('journal references existing skills and all exercises have one answer with feedback', () => {
  for (const { id, url } of reading) {
    assert.ok(skills.some((s) => s.id === id))
    assert.ok(safeLink(url))
  }
  for (const round of drills)
    for (const task of round.tasks) {
      assert.ok(task.options[task.correct] && task.explanation)
      assert.equal(new Set(task.options).size, task.options.length)
    }
})
