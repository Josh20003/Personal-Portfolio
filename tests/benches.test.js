import test from 'node:test'
import assert from 'node:assert/strict'
import { benches, points, steer } from '../src/utils/route.js'
import { advance, cancel, createWorld, go, patrol, seatTaken } from '../src/world/simulation.js'

test('every seat is reachable, reserved during travel and released on cancellation', () => {
  for (const { id, from } of benches) {
    const w = createWorld()
    assert.equal(go(w, points[id], id), true)
    assert.equal(seatTaken(w, id), true)
    cancel(w)
    assert.equal(seatTaken(w, id), false)
    go(w, points[id], id)
    for (let i = 0; i < 300 && w.player.path.length; i++) advance(w.player, 0.05)
    assert.equal(w.player.point, points[id])
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      assert.equal(steer(w.player.point, x, y), points[from])
    }
  }
})

test('villagers sit, leave and share all five benches without double booking', () => {
  const w = createWorld()
  const used = new Set(),
    visitors = new Set(),
    left = new Set()
  for (let i = 0; i < 6000; i++) {
    patrol(w, 0.05)
    const occupied = new Set()
    for (const npc of w.npcs) {
      if (npc.activity !== 'seated') {
        if (visitors.has(npc)) left.add(npc)
        continue
      }
      const { id, bench } = npc.point
      assert.equal(bench, true)
      assert.equal(seatTaken(w, id), true)
      assert.equal(occupied.has(id), false)
      occupied.add(id)
      used.add(id)
      visitors.add(npc)
    }
  }
  assert.deepEqual(used, new Set(benches.map((s) => s.id)))
  assert.deepEqual(visitors, new Set(w.npcs.filter((n) => n.speed > 0)))
  assert.equal(left.size, visitors.size)
})

test('a villager en route yields to the player and avoids their seat through day and night', () => {
  const w = createWorld()
  const seat = points.bench
  const npc = w.npcs[3]
  npc.path = [seat]
  go(w, seat, seat.id)
  patrol(w, 0.05)
  assert.equal(npc.path.length, 0)
  while (w.player.path.length) {
    advance(w.player, 0.05)
    patrol(w, 0.05)
  }
  cancel(w)
  w.player.activity = 'seated'
  let otherSits = false
  for (let i = 0; i < 4800; i++) {
    patrol(w, 0.05, i >= 2400)
    for (const visitor of w.npcs) {
      assert.notEqual(visitor.path.at(-1), seat)
      if (visitor.activity === 'seated') {
        otherSits = true
        assert.notEqual(visitor.point, seat)
      }
    }
  }
  assert.ok(otherSits)
  w.player.activity = ''
  assert.equal(seatTaken(w, seat.id), false)
})
