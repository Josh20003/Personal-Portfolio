// IDs are the same stack keys used by the dungeon inventory and potion shortcuts.
export const products = [
  ['bread', 'Bread', 'Food', 10, 8, 'Restore 18% of maximum health.', { hp: 0.18 }],
  ['apple', 'Apple', 'Food', 8, 6, 'Restore 14% of maximum health.', { hp: 0.14 }],
  ['carrot', 'Carrot', 'Ingredients', 6, 7, 'Restore 15% mana or stamina.', { mp: 0.15 }],
  [
    'fish',
    'Fish',
    'Ingredients',
    15,
    4,
    'Recover 2% of maximum health per second for 15 seconds.',
    { duration: 15, regen: 0.02 },
  ],
  [
    'mushroom',
    'Mushroom',
    'Ingredients',
    12,
    4,
    'Gain 15% attack for 20 seconds.',
    { duration: 20, attack: 0.15 },
  ],
  ['berry', 'Berry', 'Ingredients', 5, 9, 'Restore 8% of maximum health.', { hp: 0.08 }],
  ['meat', 'Cooked Meat', 'Food', 20, 3, 'Restore 36% of maximum health.', { hp: 0.36 }],
  [
    'soup',
    'Vegetable Soup',
    'Food',
    18,
    3,
    'Take 20% less damage for 30 seconds.',
    { duration: 30, guard: 0.2 },
  ],
  ['heal', 'Health Potion', 'Potions', 25, 4, 'Restore 45% of maximum health.', { hp: 0.45 }],
  ['focus', 'Mana Potion', 'Potions', 25, 4, 'Restore 60% mana or stamina.', { mp: 0.6 }],
].map(([id, name, category, price, stock, description, effect], icon) => ({
  id,
  name,
  category,
  price,
  stock,
  description,
  effect,
  icon,
}))
export const productById = Object.fromEntries(products.map((item) => [item.id, item]))
export const restockDays = 1
export const marketPeriod = (day) => Math.floor(day / restockDays)

export function restoreMarket(data) {
  const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0)
  const sold = {}
  for (const { id, stock } of products) {
    const n = count(data?.sold?.[id])
    if (n) sold[id] = Math.min(n, stock)
  }
  return { period: count(data?.period), revision: count(data?.revision), sold }
}

export function remaining(market, item, day) {
  return item.stock - (market && market.period >= marketPeriod(day) ? market.sold[item.id] || 0 : 0)
}

// Commit against the latest save only once per confirmed quote. A new dawn
// resets the sold counts lazily, without writes during browsing or rendering.
export function purchase(hero, { id, quantity, revision }, { day, phase }) {
  if (phase === 'night') return 'Closed until morning.'
  if (!hero) return 'Choose a class in the dungeon first.'
  if (
    typeof id !== 'string' ||
    !Object.hasOwn(productById, id) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  )
    return 'Invalid order.'
  const { market } = hero
  if (market.revision !== revision || market.period > marketPeriod(day))
    return 'The shop has changed. Please review your order.'
  const item = productById[id]
  if (quantity > remaining(market, item, day)) return 'Out of stock!'
  const cost = quantity * item.price
  if (hero.gold < cost) return 'Not enough gold!'
  if (hero.stock[id] + quantity > 1e6) return 'Inventory stack full.'
  if (market.period < marketPeriod(day)) {
    market.period = marketPeriod(day)
    market.sold = {}
  }
  hero.gold -= cost
  hero.stock[id] += quantity
  market.sold[id] = (market.sold[id] || 0) + quantity
  market.revision++
  return null
}
