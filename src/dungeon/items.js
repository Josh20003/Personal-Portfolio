import { classes } from './skills.js'
import { products } from '../data/market.js'
export const tiers = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary']
export const colors = ['#d4dced', '#7edf95', '#70c9ff', '#cd94ff', '#ffcc5e']
export const slots = ['Weapon', 'Head', 'Chest', 'Hands', 'Feet', 'Ring', 'Neck', 'Charm']
export const supplies = {
  ...Object.fromEntries(products.map(({ id, name, description }) => [id, [name, description]])),
  fury: ['Ember tonic', 'Gain 35% attack for 20 seconds.', '♨'],
  shard: ['Ancient crystal', 'Used at the forge for equipment upgrades.', '♦'],
  bone: ['Monster essence', 'Trade three for a health potion.', '☠'],
  relic: ['Ancient fragment', 'A forging material from elite foes.', '✦'],
}
export const capacity = 20
export function gear(job, slot, tier, id, alt = false) {
  const weapon = alt
    ? { Mage: 'Moon Wand', Swordsman: 'Greatsword', Archer: 'Twin Daggers' }[job]
    : classes[job].weapon
  const [name, stat, base, icon] = [
    [weapon, 'attack', 3, '⚔'],
    ['Helm', 'defense', 2, '♜'],
    ['Brigandine', 'hp', 13, '♖'],
    ['Gauntlets', 'attack', 2, '✊︎'],
    ['Boots', 'agility', 2, '♟'],
    ['Ring', 'crit', 2, '○'],
    ['Amulet', 'mp', 10, '♢'],
    ['Charm', 'hp', 9, '✦'],
  ][slot]
  return {
    id,
    slot,
    tier,
    alt,
    icon: slot === 0 ? { Mage: '✧', Swordsman: '⚔', Archer: '➶' }[job] : icon,
    name: (tier === 4 ? 'Guardian ' : ['Iron ', 'Jade ', 'Sapphire ', 'Astral '][tier]) + name,
    stat,
    value: Math.round(base * (1 + 0.83 * tier) + (alt ? 1 : 0)),
  }
}
export function stats(p) {
  const b = classes[p.job],
    n = p.level - 1,
    v = p.passive
  const s = {
    hp: b.hp + n * (p.job === 'Swordsman' ? 14 : 10),
    mp: b.mp + n * 5,
    attack: b.attack + n * 3,
    defense: b.defense + n,
    crit: b.crit + n,
    agility: b.agility + n,
  }
  if (p.job === 'Swordsman') {
    s.hp += v * 9
    s.defense += v * 2
    s.attack += v
  }
  if (p.job === 'Archer') {
    s.crit += v * 3
    s.agility += v * 2
  }
  if (p.job === 'Mage') s.attack += v * 2
  for (const item of p.bag) if (p.worn[item.slot] === item.id) s[item.stat] += item.value
  s.speed = 114 + s.agility * 3
  s.crit = Math.min(42, s.crit)
  return s
}
export function fit(p) {
  const s = stats(p)
  p.hp = Math.min(s.hp, p.hp)
  p.mp = Math.min(s.mp, p.mp)
}
export function equip(p, id) {
  const item = p.bag.find((i) => i.id === id)
  if (!item) return false
  p.worn[item.slot] = p.worn[item.slot] === id ? null : id
  fit(p)
  return true
}
export function sell(p, id) {
  const item = p.bag.find((i) => i.id === id)
  if (!item || p.worn[item.slot] === id) return false
  p.bag.splice(p.bag.indexOf(item), 1)
  p.gold += 8 + item.tier * 9
  return true
}
export function forge(p, id) {
  const item = p.bag.find((i) => i.id === id)
  if (!item || item.tier >= 4 || p.gold < 30 || p.stock.shard < 2 || !p.stock.relic) return false
  p.stock.shard -= 2
  p.stock.relic--
  p.gold -= 30
  Object.assign(item, gear(p.job, item.slot, item.tier + 1, id, item.alt))
  return true
}
export function addGear(p, slot, tier, alt = false) {
  const item = gear(p.job, slot, tier, ++p.serial, alt)
  if (p.bag.length === capacity) {
    if (tier === 4) {
      const spare = p.bag.filter((i) => !p.worn.includes(i.id)).sort((a, b) => a.tier - b.tier)[0]
      sell(p, spare.id)
    } else {
      p.gold += 8 + 9 * tier
      return 'Pack full · sold ' + item.name
    }
  }
  p.bag.push(item)
  return item.name
}
export function craft(p) {
  if (p.stock.bone < 3) return false
  p.stock.bone -= 3
  p.stock.heal++
  return true
}
export function improvePassive(p) {
  if (p.passive >= 3 || p.points < 1) return false
  p.passive++
  p.points--
  return true
}
