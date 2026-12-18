import test from 'node:test'
import assert from 'node:assert/strict'
import {
  start,
  cast,
  tick,
  dodge,
  toward,
  hit,
  hurt,
  interact,
  drink,
  nearest,
  recover,
} from '../src/dungeon/combat.js'
import { fresh, restore, saveGame, loadGame, key, quests } from '../src/dungeon/progress.js'
import { classes, train, assign, trees, scaled, equipped } from '../src/dungeon/skills.js'
import { distance } from '../src/utils/route.js'
import { stats, equip, forge, addGear, sell, craft } from '../src/dungeon/items.js'
import { center, makeMap } from '../src/dungeon/map.js'

function advanceTime(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 60); i++) tick(g, 1 / 60)
}
function trained(job) {
  const p = fresh(job, 38)
  p.level = 8
  p.points = 14
  for (const a of trees[job].slice(1)) assert.ok(train(p, a.id))
  return p
}

test('skills enforce class, order, points, upgrades, slot types and save validation', () => {
  for (const job of Object.keys(classes)) {
    const p = fresh(job, 2),
      [basic, skill, second, , ultimate] = trees[job]
    assert.equal(train(p, skill.id), false)
    p.level = 6
    p.points = 10
    assert.equal(train(p, ultimate.id), false)
    assert.ok(train(p, skill.id))
    assert.ok(train(p, second.id))
    const before = scaled(p, skill)
    assert.ok(train(p, skill.id))
    assert.ok(scaled(p, skill).power > before.power)
    assert.ok(scaled(p, skill).cooldown < before.cooldown)
    assert.ok(assign(p, skill.id, 2))
    assert.equal(p.slots[1], second.id)
    assert.equal(assign(p, basic.id, 1), false)
    assert.equal(assign(p, skill.id, 4), false)
    const clean = restore(JSON.parse(JSON.stringify(p)))
    assert.deepEqual(clean.slots, p.slots)
    assert.deepEqual(clean.ranks, p.ranks)
    assert.equal(clean.points, p.points)
    const other = Object.keys(classes).find((k) => k !== job)
    const foreign = trees[other][1].id
    p.ranks[foreign] = 1
    assert.equal(train(p, foreign), false)
    assert.equal(assign(p, foreign, 2), false)
    p.slots[1] = foreign
    assert.equal(cast(start(p), 1), false)
    const fixed = restore(p)
    assert.ok(!fixed.slots.includes(foreign))
    assert.ok(!fixed.ranks[foreign])
    assert.throws(() => {
      p.job = other
    })
  }
})

test('direction, walls, reach, cooldowns, energy, dodging, death and recovery matter', () => {
  const g = start(fresh('Swordsman')),
    e = g.enemies[0]
  assert.ok(cast(g, 0))
  assert.equal(e.hp, e.max)
  assert.equal(cast(g, 0), false)
  g.hero.point = center(16, 16)
  g.aim = { x: 0, y: 1 }
  advanceTime(g, 0.44)
  cast(g, 0)
  assert.equal(e.hp, e.max)
  g.aim.y = -1
  advanceTime(g, 0.44)
  cast(g, 0)
  assert.ok(e.hp < e.max)
  assert.ok(dodge(g))
  assert.equal(dodge(g), false)
  const prev = g.p.hp,
    at = g.hero.point
  hurt(g, 100, e.point)
  assert.equal(g.p.hp, prev)
  tick(g, 0.05)
  assert.ok(distance(at, g.hero.point) > 0)
  advanceTime(g, 0.6)
  g.p.gold = 100
  hurt(g, 4000, e.point)
  advanceTime(g, 1)
  assert.equal(g.state, 'dead')
  assert.equal(g.p.gold, 94)
  recover(g.p)
  assert.equal(g.p.hp, stats(g.p).hp)
  const m = start(trained('Mage'))
  m.p.mp = 0
  assert.equal(cast(m, 1), false)
  m.p.mp = 80
  m.hero.point = center(12, 15)
  m.enemies = [m.enemies[0]]
  m.enemies[0].point = center(12, 13)
  assert.ok(cast(m, 0))
  advanceTime(m, 0.25)
  assert.equal(m.enemies[0].hp, m.enemies[0].max)
  assert.ok(m.map.walkable(m.hero.point))
})

test('each class executes its own five abilities with timed hitboxes or projectiles', () => {
  for (const job of Object.keys(classes))
    for (let slot = 0; slot < 5; slot++) {
      const p = trained(job),
        g = start(p),
        s = equipped(p, slot)
      g.hero.point = center(16, 16)
      const e = g.enemies[0],
        other = g.enemies[1]
      e.point = center(16, 15)
      other.point = center(16, 14)
      for (const enemy of [e, other]) {
        enemy.state = 'stun'
        enemy.timer = 6
        enemy.hp = enemy.max = 2000
      }
      const initial = p.mp
      assert.ok(cast(g, slot), s.id)
      assert.equal(p.mp, initial - s.cost)
      assert.ok(!cast(g, slot))
      if (s.id === 'spread') assert.equal(g.bolts.length, 5)
      if (s.id === 'evade') {
        assert.ok(g.inv > 0)
        tick(g, 0.05)
        assert.ok(g.hero.point.y < center(16, 16).y)
        continue
      }
      advanceTime(g, 0.95)
      assert.ok(e.hp < e.max, s.id)
      if (['pierce', 'fire', 'nova', 'spin', 'storm', 'rain'].includes(s.id))
        assert.ok(other.hp < other.max, s.id)
      if (s.id === 'ice') assert.ok(e.slow > 0)
      if (s.id === 'bash') assert.ok(e.timer < 1 && e.state === 'stun')
    }
})

test('equipment, crafting, selling, potions and save recovery', () => {
  const p = fresh('Archer'),
    g = start(p),
    a = stats(p)
  addGear(p, 0, 3)
  assert.ok(equip(p, 2))
  assert.ok(stats(p).attack > a.attack)
  assert.equal(sell(p, 2), false)
  p.gold = 45
  p.stock.relic = 1
  p.stock.shard = 2
  assert.ok(forge(p, 2))
  assert.equal(p.bag[1].tier, 4)
  assert.ok(equip(p, 2))
  assert.ok(sell(p, 2))
  p.hp = 20
  assert.ok(drink(g, 'heal'))
  assert.ok(p.hp > 20)
  assert.ok(!drink(g, 'heal'))
  p.stock.bone = 3
  assert.ok(craft(p))
  const store = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    configurable: true,
  })
  try {
    assert.ok(saveGame(p))
    p.gold++
    assert.ok(saveGame(p))
    assert.equal(loadGame().gold, p.gold)
    store.set(key, 'malformed')
    assert.equal(loadGame().gold, p.gold - 1)
    const old = { ...p, version: 1 }
    assert.equal(restore(old).version, 2)
    assert.equal(restore({ ...p, job: 'Wizard' }), null)
    assert.equal(restore({ ...p, version: 20 }), null)
  } finally {
    delete globalThis.localStorage
  }
})

test('map geometry, hidden passages and the locked gate cannot skip progression', () => {
  for (let f = 1; f <= 5; f++) {
    const p = fresh('Mage', 18)
    p.floor = f
    const g = start(p),
      m = g.map
    for (const a of m.spawns) assert.ok(m.indoorPath(m.start, a.point).length, a.id)
    if (f === 5) continue
    g.hero.point = center(16, 2)
    interact(g)
    assert.equal(p.floor, f)
    assert.ok(!m.walkable(center(23, 15)))
    g.hero.point = center(22, 15)
    interact(g)
    assert.ok(makeMap(p).indoorPath(g.hero.point, center(27, 15)).length)
    if (f === 2) {
      g.hero.point = center(16, 13)
      interact(g)
      assert.ok(!g.map.walkable(center(16, 12)))
    }
  }
})
test('the Guardian warns before a hit and protects phase changes', () => {
  const p = fresh('Mage', 7)
  p.floor = 5
  const g = start(p),
    boss = g.enemies[0]
  hit(g, boss, 10, 'bolt', g.aim)
  assert.equal(boss.hp, boss.max)
  g.hero.point = center(16, 9)
  advanceTime(g, 2.1)
  assert.equal(boss.state, 'wind')
  assert.equal(p.hp, 85)
  advanceTime(g, 0.98)
  assert.ok(p.hp < 85)
  hit(g, boss, 47, 'bolt', g.aim)
  assert.equal(boss.phase, 2)
  const hp = boss.hp
  hit(g, boss, 20, 'bolt', g.aim)
  assert.equal(hp, boss.hp)
  assert.equal(g.enemies.length, 3)
})
// Run the same simulation as the browser, using pathfinding and normal player commands.
// No level, equipment, enemy or checkpoint overrides in these playthroughs.
function playThrough(job, seed = 42) {
  const p = fresh(job, seed),
    g = start(p),
    seen = new Set()
  let time = 0,
    phase = 0
  for (let i = 0; i < 60 * 240; i++) {
    time += 1 / 60
    const h = g.hero
    if (i % 12 === 0 && g.state === 'play') {
      for (const s of trees[job].slice(1)) if (!p.ranks[s.id]) train(p, s.id)
      if (p.points >= 2) train(p, trees[job][0].id)
      if (p.hp < stats(p).hp * 0.5) drink(g, 'heal')
      for (const item of p.bag) {
        const current = p.bag.find((it) => it.id === p.worn[item.slot])
        if (!current || current.value < item.value) equip(p, item.id)
      }
      const foes = g.enemies.filter((a) => a.hp > 0)
      const target = foes.sort((a, b) => distance(a.point, h.point) - distance(b.point, h.point))[0]
      if (target) {
        const d = distance(h.point, target.point)
        const path = g.map.indoorPath(h.point, target.point)
        const canAim = g.map.clear(h.point, target.point)
        if (target.kind === 'guardian') {
          seen.add(target.phase)
          phase = target.phase
        }
        if (
          target.state === 'wind' &&
          target.timer < 0.33 &&
          distance(target.target, h.point) < target.radius + 9 &&
          g.cd.dodge <= 0
        ) {
          g.aim = toward(target.point, h.point)
          dodge(g)
        } else {
          const r = job === 'Swordsman' ? 49 : 152
          h.path = d > r || !canAim ? path : []
          if (canAim) {
            g.aim = toward(h.point, target.point)
            for (const slot of [4, 3, 2, 1, 0]) {
              const a = equipped(p, slot)
              if (a && a.id !== 'evade' && d < (a.range || a.radius) - 1 && cast(g, slot)) break
            }
          }
        }
      } else {
        const objects = g.map.objects
        const obj = ['key', 'gate', 'loot', 'secret', 'treasure', 'boss', 'exit']
          .map((id) => objects.find((o) => o.id === id))
          .find(Boolean)
        if (!obj) break
        if (nearest(g) === obj) {
          interact(g)
          h.path = []
        } else
          h.path = g.map.indoorPath(
            h.point,
            obj.id === 'gate' ? center(16, 13) : obj.id === 'secret' ? center(22, 15) : obj,
          )
      }
    }
    tick(g, 1 / 60)
    if (!g.map.walkable(g.hero.point)) throw Error('wall floor ' + p.floor)
    if (g.state === 'victory' || g.state === 'dead') break
  }
  assert.equal(p.marks['5-boss'], true)
  assert.ok(p.bag.some((item) => item.tier === 4 && item.slot === 0))
  for (const quest of quests) assert.ok(p.counts[quest.stat] >= quest.count, quest.name)
  return {
    job,
    floor: p.floor,
    level: p.level,
    state: g.state,
    phase,
    time: Math.round(time),
    hp: p.hp,
    potions: p.stock.heal,
    counts: p.counts,
    remaining: g.enemies.filter((e) => e.hp > 0).map((e) => [e.kind, e.hp]),
    pos: g.hero.point,
    seen: [...seen],
  }
}
for (const job of Object.keys(classes))
  test(job + ' clears five floors, six quests and all Guardian phases', () => {
    const result = playThrough(job)
    assert.equal(result.state, 'victory')
    assert.deepEqual(result.seen, [1, 2, 3])
    assert.equal(result.floor, 5)
  })
