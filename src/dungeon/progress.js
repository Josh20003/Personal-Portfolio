import { harvestKey, reward as harvestReward } from '../data/harvest.js'
import { restoreMarket } from '../data/market.js'
import { classes, cleanSkills } from './skills.js'
import { gear, addGear, stats, supplies, fit, capacity } from './items.js'
import { read, save } from '../utils/storage.js'
export const key = 'village.chronicles.v2'
export const quests = [
  [
    'Main story',
    'Into the deep',
    'Investigate the arch above Pine Ridge.',
    'Reach floor',
    'depth',
    2,
    30,
  ],
  ['Side quest', 'A sticky situation', 'Clear the old cisterns.', 'Defeat slimes', 'slime', 10, 65],
  [
    'Monster hunting',
    'The last watch',
    'Put the restless guards to rest.',
    'Defeat skeletons',
    'skeleton',
    5,
    60,
  ],
  [
    'Exploration',
    'Behind the stone',
    'Find the gold cracks in the masonry.',
    'Open secret passages',
    'secrets',
    3,
    70,
  ],
  [
    'Collection',
    'Light in the dark',
    'Collect bright minerals from chests and enemies.',
    'Collect ancient crystals',
    'shard',
    5,
    40,
  ],
  [
    'Boss challenge',
    'Breaker of chains',
    'End the Guardian’s watch and release the sanctuary.',
    'Defeat the Guardian',
    'guardian',
    1,
    160,
  ],
].map(([category, name, description, objective, stat, count, reward]) => ({
  category,
  name,
  description,
  objective,
  stat,
  count,
  reward,
}))
export function fresh(job, seed = Math.floor(Math.random() * 2147483646) + 1) {
  if (!Object.hasOwn(classes, job)) throw Error('Unknown class')
  const p = {
    version: 2,
    job,
    seed,
    layout: seed % 997,
    level: 1,
    xp: 0,
    passive: 0,
    gold: 0,
    floor: 1,
    marks: {},
    counts: { depth: 1 },
    serial: 0,
    bag: [],
    worn: [],
    stock: {
      ...Object.fromEntries(Object.keys(supplies).map((k) => [k, 0])),
      heal: 3,
      focus: 2,
      fury: 1,
    },
    market: restoreMarket(),
  }
  Object.defineProperty(p, 'job', {
    value: job,
    writable: false,
    enumerable: true,
    configurable: false,
  })
  cleanSkills(p, {})
  addGear(p, 0, 0)
  p.worn[0] = 1
  const s = stats(p)
  p.hp = s.hp
  p.mp = s.mp
  return p
}
export function roll(p) {
  p.seed = (p.seed * 16807) % 2147483647
  return p.seed / 2147483647
}
export const needed = (l) => 36 + l * 12
export function count(p, stat, n = 1) {
  const before = p.counts[stat] || 0
  p.counts[stat] = before + n
  const quest = quests.find((q) => q.stat === stat && before < q.count && p.counts[stat] >= q.count)
  if (quest) {
    p.gold += quest.reward
    return quest.name + ' complete · +' + quest.reward + ' gold'
  }
}
export function experience(p, n) {
  p.xp += n
  const start = p.level
  while (p.xp >= needed(p.level) && p.level < 50) {
    p.xp -= needed(p.level)
    p.level++
    p.points += 2
    const s = stats(p)
    p.hp = s.hp
    p.mp = s.mp
  }
  if (p.level === 50) p.xp = 0
  return start !== p.level
}
export function reward(p, enemy) {
  const boss = enemy.kind === 'guardian',
    elite = enemy.elite
  const gold = boss ? 100 : elite ? 25 : 5 + Math.floor(roll(p) * 6)
  const xp = boss ? 180 : elite ? 54 : 21 + p.floor * 3
  p.gold += gold
  p.stock.bone++
  const quest = count(p, enemy.kind)
  let item
  if (elite || boss) p.stock.relic++
  if (!boss && (roll(p) < 0.31 || elite)) {
    const r = roll(p)
    item = addGear(
      p,
      Math.floor(roll(p) * 8),
      Math.max(elite ? 2 : 0, r < 0.015 ? 4 : r < 0.075 ? 3 : r < 0.22 ? 2 : r < 0.52 ? 1 : 0),
      roll(p) < 0.4,
    )
  } else if (!boss && roll(p) < 0.16) {
    const k = roll(p) < 0.6 ? 'heal' : 'focus'
    p.stock[k]++
    item = supplies[k][0]
  }
  return { gold, xp, item, quest, levelUp: experience(p, xp) }
}
const integer = (n, max, def = 0) => (Number.isSafeInteger(n) && n >= 0 && n <= max ? n : def)
export function restore(data) {
  if (
    !data ||
    ![1, 2].includes(data.version) ||
    !Object.hasOwn(classes, data.job) ||
    !Array.isArray(data.bag)
  )
    return null
  const p = fresh(data.job, integer(data.seed, 2147483646) || 1)
  p.layout = integer(data.layout, 996)
  p.level = integer(data.level, 50) || 1
  p.xp = integer(data.xp, needed(p.level) - 1)
  p.gold = integer(data.gold, 1e8)
  p.market = restoreMarket(data.market)
  if (data.wheatBrooch === true) p.wheatBrooch = true
  cleanSkills(p, data)
  for (const k of Object.keys(supplies)) p.stock[k] = integer(data.stock?.[k], 1e6)
  const bag = []
  for (const g of data.bag.slice(0, capacity)) {
    if (
      !g ||
      !integer(g.id, 1e8) ||
      bag.some((i) => i.id === g.id) ||
      integer(g.slot, 7, -1) < 0 ||
      integer(g.tier, 4, -1) < 0
    )
      continue
    bag.push(gear(p.job, g.slot, g.tier, g.id, g.alt === true))
  }
  p.bag = bag
  p.worn = []
  for (const g of bag) if (data.worn?.[g.slot] === g.id) p.worn[g.slot] = g.id
  p.serial = Math.max(0, ...bag.map((g) => g.id))
  for (const { stat } of quests) p.counts[stat] = integer(data.counts?.[stat], 1e6)
  p.counts.depth = integer(p.counts.depth, 5) || 1
  p.floor = integer(data.floor, p.counts.depth) || 1
  for (const [k, val] of Object.entries(data.marks ?? {}))
    if (/^[1-5]-(kill\d+|secret|loot|boss|treasure|key|gate)$/.test(k) && val === true)
      p.marks[k] = true
  p.hp = Number.isFinite(data.hp) ? Math.max(0, data.hp) : classes[p.job].hp
  p.mp = Number.isFinite(data.mp) ? Math.max(0, data.mp) : 0
  fit(p)
  return p
}
let volatile
function decode(raw) {
  try {
    return restore(JSON.parse(raw))
  } catch {
    return null
  }
}
// The village quest can be completed before the player chooses a class.
// Mark the character first so a retry between the two writes cannot pay twice.
export function claimHarvest(p) {
  if (!p || read(harvestKey) !== 'pending') return p
  if (!p.wheatBrooch) {
    p.wheatBrooch = true
    p.gold += harvestReward.gold
    experience(p, harvestReward.xp)
  }
  if (saveGame(p)) save(harvestKey, 'paid')
  return p
}
export function loadGame() {
  return claimHarvest(
    decode(volatile) ||
      decode(read(key)) ||
      decode(read(key + '.backup')) ||
      decode(read('village.chronicles.v1')),
  )
}
export function saveGame(p) {
  const raw = JSON.stringify(p)
  const old = read(key)
  if (old === raw) {
    volatile = null
    return true
  }
  if (old && decode(old)) save(key + '.backup', old)
  save(key, raw)
  const ok = read(key) === raw
  volatile = ok ? null : raw
  return ok
}
