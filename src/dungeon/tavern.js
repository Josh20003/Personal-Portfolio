import { stats, supplies } from './items.js'

// Meals and cider are served at the bar. Only bottled supplies go into the pack.
export const tavernMenu = [
  {
    name: 'Food & Meals',
    short: 'Food',
    icon: 'wheat',
    items: [
      {
        id: 'stew',
        name: 'Mushroom Stew',
        description: 'Wild mushrooms with garlic and thyme.',
        price: 0,
      },
      {
        id: 'loaf',
        name: 'Honey Oat Bread',
        description: 'Warm oat bread glazed with honey.',
        price: 0,
      },
    ],
  },
  {
    name: 'Drinks',
    short: 'Drinks',
    icon: 'mug',
    items: [
      {
        id: 'cider',
        name: 'Spiced Apple Cider',
        description: 'Hot cider with cinnamon and cloves.',
        price: 0,
      },
    ],
  },
  {
    name: 'Adventurer Supplies',
    short: 'Supplies',
    icon: 'bag',
    items: [
      {
        id: 'rest',
        name: 'Rest by the Hearth',
        description: 'Fully restore health and energy by the fire.',
        price: 8,
      },
      ...['heal', 'focus', 'fury'].map((id) => ({
        id,
        name: id === 'fury' ? 'Ember Tonic' : supplies[id][0],
        description: supplies[id][1],
        price: 8,
        pack: true,
      })),
    ],
  },
]

export function orderIssue(hero, item, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || (!item.pack && quantity !== 1))
    return 'Invalid quantity.'
  if (!item.price) return ''
  if (!hero) return 'Choose a class in the dungeon to buy supplies.'
  if (hero.gold < item.price * quantity) return 'Not enough gold.'
  if (item.pack && hero.stock[item.id] + quantity > 1e6) return 'Inventory stack full.'
  return ''
}

export function serve(hero, item, quantity) {
  const issue = orderIssue(hero, item, quantity)
  if (issue || !item.price) return issue
  if (item.id === 'rest') {
    const s = stats(hero)
    hero.hp = s.hp
    hero.mp = s.mp
  } else hero.stock[item.id] += quantity
  hero.gold -= item.price * quantity
  return ''
}
