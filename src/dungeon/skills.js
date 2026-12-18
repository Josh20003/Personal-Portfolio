export const classes = {
  Mage: {
    hp: 85,
    mp: 150,
    attack: 12,
    defense: 5,
    agility: 9,
    crit: 5,
    color: '#c2a3ff',
    weapon: 'Magic Staff',
    resource: 'Mana',
    difficulty: 'Advanced',
    role: 'Master of elements',
    style: 'Cast from afar. Freeze groups and shatter them with lightning.',
    passive: 'Attunement',
    bonus: 'Cheaper spells and stronger magic',
  },
  Swordsman: {
    hp: 150,
    mp: 70,
    attack: 16,
    defense: 14,
    agility: 7,
    crit: 5,
    color: '#ffcd68',
    weapon: 'Sword and Shield',
    resource: 'Stamina',
    difficulty: 'Beginner',
    role: 'Master of melee',
    style: 'Block frontal hits between swings. Break guards and control a crowd.',
    passive: 'Iron guard',
    bonus: 'More armor, health and melee damage',
  },
  Archer: {
    hp: 105,
    mp: 90,
    attack: 14,
    defense: 7,
    agility: 16,
    crit: 12,
    color: '#75efab',
    weapon: 'Bow and Arrows',
    resource: 'Stamina',
    difficulty: 'Intermediate',
    role: 'Master of precision',
    style: 'Stay mobile. Pierce a line of foes or shower an area with arrows.',
    passive: 'Deadeye',
    bonus: 'Faster shots and more critical hits',
  },
}
const entries = {
  Mage: [
    [
      'bolt',
      'Arcane Bolt',
      '✦',
      2,
      0.39,
      1.18,
      310,
      0,
      'Send a bolt of arcane energy straight ahead.',
    ],
    [
      'fire',
      'Fireball',
      '☀',
      21,
      2.8,
      2.35,
      308,
      64,
      'An ember explodes on contact with a foe or wall.',
    ],
    [
      'ice',
      'Ice Shard',
      '❄',
      18,
      3,
      1.9,
      332,
      0,
      'A glacial shard slows its victim for three seconds.',
    ],
    [
      'spark',
      'Lightning Strike',
      'ϟ',
      30,
      4.1,
      3.8,
      300,
      43,
      'Strike the nearest visible foe in your aim with chain lightning.',
    ],
    [
      'nova',
      'Arcane Explosion',
      '✵',
      50,
      9,
      5.2,
      230,
      115,
      'Detonate a rune at a target or in front of you.',
    ],
  ],
  Swordsman: [
    [
      'slash',
      'Sword Slash',
      '⚔',
      0,
      0.41,
      1,
      66,
      0,
      'Swing through a forward arc. Face a blow while idle to guard.',
    ],
    ['heavy', 'Heavy Strike', '✦', 13, 2.2, 2.45, 79, 0, 'A weighty cleave that knocks foes back.'],
    [
      'bash',
      'Shield Bash',
      '◆',
      12,
      3,
      1.45,
      65,
      0,
      'Break a block and interrupt a foe for 1.5 seconds.',
    ],
    ['spin', 'Whirlwind', '✺', 21, 4.4, 1, 0, 91, 'Cut all around you three times as you move.'],
    [
      'storm',
      'Blade Storm',
      '✵',
      33,
      8,
      1.35,
      0,
      111,
      'Unleash five rapid, armor-breaking sweeps.',
    ],
  ],
  Archer: [
    ['shot', 'Quick Shot', '➶', 0, 0.34, 1, 365, 0, 'Loose a fast arrow along your aim.'],
    [
      'pierce',
      'Piercing Arrow',
      '➵',
      13,
      2.1,
      1.95,
      396,
      0,
      'Penetrate an entire line of enemies.',
    ],
    ['spread', 'Multi-Shot', '⋙', 17, 3.3, 1.1, 315, 0, 'Five arrows fan out in front of you.'],
    [
      'evade',
      'Evasive Roll',
      '»',
      13,
      3.5,
      0,
      117,
      0,
      'Roll through danger with extended invulnerability.',
    ],
    [
      'rain',
      'Rain of Arrows',
      '⇣',
      36,
      9,
      1.23,
      270,
      94,
      'Mark an area and strike it in four volleys.',
    ],
  ],
}
export const trees = Object.fromEntries(
  Object.entries(entries).map(([job, list]) => [
    job,
    list.map(([id, name, icon, cost, cooldown, power, range, radius, description], i) => ({
      job,
      id,
      name,
      icon,
      cost,
      cooldown,
      power,
      range,
      radius,
      description,
      animation: id,
      type: ['Basic', 'Active', 'Active', 'Active', 'Ultimate'][i],
      level: [1, 2, 3, 4, 6][i],
      points: 1,
      max: 3,
      requires: [[], [0], [0], [1], [2, 3]][i].map((n) => list[n][0]),
    })),
  ]),
)
export function skill(p, id) {
  return trees[p.job]?.find((s) => s.id === id)
}
export function allowed(p, s) {
  return !!s && s.job === p.job && p.level >= s.level && s.requires.every((k) => known(p, k))
}
export function known(p, id) {
  const s = skill(p, id)
  return allowed(p, s) && Number.isInteger(p.ranks[id]) && p.ranks[id] > 0 && p.ranks[id] <= s.max
}
export function equipped(p, index) {
  if (!Number.isInteger(index) || index < 0 || index > 4) return
  const id = p.slots[index],
    s = skill(p, id)
  if (!known(p, id) || p.slots.indexOf(id) !== index) return
  if (index === 0 ? s.type !== 'Basic' : index === 4 ? s.type !== 'Ultimate' : s.type !== 'Active')
    return
  return s
}
export function assign(p, id, index) {
  const s = skill(p, id)
  if (!known(p, id) || s.type !== 'Active' || ![1, 2, 3].includes(index)) return false
  const prev = p.slots.indexOf(id)
  if (prev === index) return false
  if (prev > 0) p.slots[prev] = p.slots[index]
  p.slots[index] = id
  return true
}
export function train(p, id) {
  const s = skill(p, id)
  if (!allowed(p, s) || p.points < s.points || (p.ranks[id] || 0) >= s.max) return false
  p.points -= s.points
  p.ranks[id] = (p.ranks[id] || 0) + 1
  if (p.ranks[id] === 1) p.slots[s.type === 'Ultimate' ? 4 : p.slots.indexOf(null, 1)] = id
  return true
}
export function scaled(p, s, rank = p.ranks[s.id] || 1) {
  const n = rank - 1
  return {
    ...s,
    cost: Math.ceil(s.cost * (1 - (p.job === 'Mage' ? 0.04 * p.passive : 0) - n * 0.06)),
    power: s.power * (1 + 0.19 * n),
    cooldown:
      s.cooldown *
      (1 - 0.09 * n) *
      (p.job === 'Archer' && s.type === 'Basic' ? 1 - 0.06 * p.passive : 1),
    range: s.range + (s.range ? n * 6 : 0),
    radius: s.radius + (s.radius ? n * 6 : 0),
  }
}
export function cleanSkills(p, data) {
  const [basic, ...rest] = trees[p.job]
  p.ranks = { [basic.id]: 1 }
  p.points = 2 * (p.level - 1)
  p.slots = [basic.id, null, null, null, null]
  for (const s of [basic, ...rest]) {
    const rank = data.ranks?.[s.id]
    if (Number.isInteger(rank) && rank <= s.max)
      while ((p.ranks[s.id] || 0) < rank && train(p, s.id)) continue
  }
  p.passive = Math.min(p.points, 3, Number.isInteger(data.passive) ? Math.max(0, data.passive) : 0)
  p.points -= p.passive
  for (let i = 1; i < 4; i++) assign(p, data.slots?.[i], i)
}
