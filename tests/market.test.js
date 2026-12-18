import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, restore } from '../src/dungeon/progress.js'
import { stats } from '../src/dungeon/items.js'
import { start, drink, tick, hit, hurt } from '../src/dungeon/combat.js'
import { products, productById, purchase, remaining, restockDays } from '../src/data/market.js'
import { villagers } from '../src/data/npcs.js'
import { patrol, createWorld } from '../src/world/simulation.js'
import { merchantPose } from '../src/world/merchant.js'
import { companions, updateCompanions } from '../src/world/companions.js'

const morning = { phase: 'morning', day: 0 }
test('Nico stays put through day, night and nearby chases, alternating work and rest', () => {
  const world = createWorld()
  const index = villagers.findIndex((v) => v.id === 'trader')
  const nico = world.npcs[index],
    position = { ...villagers[index].station }
  const pack = companions(() => 0.1)
  for (const phase of ['morning', 'afternoon', 'sunset', 'night']) {
    const actions = new Set()
    for (let i = 0; i < 1200; i++) {
      patrol(world, 0.05, phase === 'night')
      updateCompanions(pack, world, 0.05)
      merchantPose(nico, phase, 0.05, false)
      actions.add(nico.activity)
      assert.deepEqual(nico.point, position)
      assert.equal(nico.path.length, 0)
      assert.equal(nico.speed, 0)
      assert.notEqual(pack.chase?.npc, nico)
    }
    if (phase === 'night') assert.deepEqual([...actions], ['rest'])
    else {
      assert.ok(actions.has('bread') && actions.has('produce'))
      assert.ok(actions.has(phase === 'sunset' ? 'count' : 'wave'))
    }
  }
})

test('all ten products debit actual gold, stack, save and restock at the next dawn', () => {
  const p = fresh('Archer', 14)
  p.gold = 2000
  for (const item of products) {
    const before = p.stock[item.id],
      balance = p.gold
    const quote = { id: item.id, quantity: item.stock, revision: p.market.revision }
    assert.equal(purchase(p, quote, morning), null)
    assert.equal(p.stock[item.id], before + item.stock)
    assert.equal(p.gold, balance - item.price * item.stock)
    const saved = restore(JSON.parse(JSON.stringify(p)))
    assert.equal(saved.stock[item.id], p.stock[item.id])
    assert.equal(remaining(saved.market, item, 0), 0)
    assert.equal(remaining(saved.market, item, restockDays), item.stock)
    assert.equal(
      purchase(saved, { ...quote, quantity: 1, revision: saved.market.revision }, morning),
      'Out of stock!',
    )
  }
  assert.equal(products.length, 10)
  assert.equal(
    purchase(
      p,
      { id: 'bread', quantity: 1, revision: p.market.revision },
      { ...morning, day: restockDays },
    ),
    null,
  )
  assert.deepEqual(p.market.sold, { bread: 1 })
  const old = fresh('Archer')
  delete old.market
  delete old.stock.bread
  assert.equal(restore(old).stock.bread, 0)
  assert.equal(restore(old).stock.heal, 3)
})
test('malformed orders, low gold, closed hours, overselling and replay leave the save unchanged', () => {
  const p = fresh('Mage', 36)
  const quote = { id: 'apple', quantity: 1, revision: 0 }
  assert.equal(purchase(p, quote, morning), 'Not enough gold!')
  assert.equal(purchase(null, quote, morning), 'Choose a class in the dungeon first.')
  p.gold = 500
  const snapshot = JSON.stringify(p)
  for (const quantity of [-1, 0, 0.5, NaN, Infinity, 7, '1', undefined])
    assert.ok(purchase(p, { ...quote, quantity }, morning))
  for (const id of ['constructor', '__proto__', 'missing', null, ['apple']])
    assert.ok(purchase(p, { ...quote, id }, morning))
  assert.ok(purchase(p, quote, { ...morning, phase: 'night' }))
  assert.equal(JSON.stringify(p), snapshot)
  assert.equal(purchase(p, quote, morning), null)
  assert.ok(purchase(p, quote, morning))
  assert.equal(p.gold, 492)
  assert.equal(p.stock.apple, 1)
})

function game() {
  const p = fresh('Mage', 25)
  p.gold = 500
  const g = start(p)
  g.enemies = []
  return g
}
function eat(g, id) {
  assert.equal(purchase(g.p, { id, quantity: 1, revision: g.p.market.revision }, morning), null)
  const stack = g.p.stock[id]
  assert.equal(drink(g, id), true)
  assert.equal(g.p.stock[id], stack - 1)
}
test('each instant consumable restores the correct resource and respects the shared cooldown', () => {
  for (const id of ['bread', 'berry', 'apple', 'meat', 'carrot', 'heal', 'focus']) {
    const g = game(),
      p = g.p
    p.hp = 1
    p.mp = 1
    const effect = productById[id].effect
    const stat = effect.hp ? 'hp' : 'mp'
    eat(g, id)
    assert.equal(p[stat], 1 + Math.ceil(stats(p)[stat] * effect[stat]))
    assert.equal(drink(g, 'heal'), false)
  }
})
test('fish, mushroom and soup affect recovery, damage and defense only during their durations', () => {
  const fish = game()
  fish.p.hp = 1
  eat(fish, 'fish')
  tick(fish, 16)
  const recovered = fish.p.hp
  assert.ok(Math.abs(recovered - (1 + stats(fish.p).hp * 0.3)) < 1e-6)
  tick(fish, 1)
  assert.equal(fish.p.hp, recovered)
  const mushroom = game()
  function damage(g) {
    const enemy = { point: g.hero.point, hp: 500, kind: 'slime' }
    g.p.seed = 67231
    hit(g, enemy, 2, 'bolt', g.aim)
    return 500 - enemy.hp
  }
  const base = damage(mushroom)
  eat(mushroom, 'mushroom')
  assert.ok(damage(mushroom) > base)
  tick(mushroom, 20)
  assert.equal(damage(mushroom), base)
  const soup = game()
  eat(soup, 'soup')
  const before = soup.p.hp
  hurt(soup, 30, soup.hero.point)
  const protectedHP = soup.p.hp
  tick(soup, 30)
  hurt(soup, 30, soup.hero.point)
  assert.ok(before - protectedHP < protectedHP - soup.p.hp)
})
