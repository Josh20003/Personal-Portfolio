import { actor, advance, face } from '../world/simulation.js'
import { distance } from '../utils/route.js'
import { makeMap } from './map.js'
import { reward, roll, saveGame, count } from './progress.js'
import { stats, addGear } from './items.js'
import { classes, equipped, scaled } from './skills.js'
import { productById } from '../data/market.js'
export const unit = (x, y) => {
  const n = Math.hypot(x, y) || 1
  return { x: x / n, y: y / n }
}
export const toward = (a, b) => unit(b.x - a.x, b.y - a.y)
export const along = (a, v, d) => ({ x: a.x + v.x * d, y: a.y + v.y * d })
export const dot = (u, v) => u.x * v.x + u.y * v.y
const types = {
  slime: [32, 12, 38, 132, 25, 0.58],
  goblin: [48, 15, 68, 160, 33, 0.46],
  skeleton: [68, 21, 44, 167, 43, 0.71],
  bat: [37, 15, 86, 195, 95, 0.45],
  mage: [76, 22, 50, 220, 185, 0.8],
  guardian: [1850, 66, 54, 999, 145, 0.92],
}
export function spawn(g, s) {
  const [base, damage, speed, detect, reach, wind] = types[s.kind],
    e = s.elite
  const hp = Math.round(
    base * (s.kind === 'guardian' ? 1 : 1 + (g.p.floor - 1) * 0.21) * (e ? 1.62 : 1),
  )
  const a = {
    ...actor(s.point, speed * (e ? 1.22 : 1)),
    ...s,
    home: s.point,
    hp,
    max: hp,
    damage: Math.ceil((damage + g.p.floor * 2) * (e ? 1.3 : 1)),
    detect: detect + (e ? 52 : 0),
    reach,
    wind,
    state: s.kind === 'guardian' ? 'intro' : 'idle',
    timer: s.kind === 'guardian' ? 2 : 0.4,
    phase: 1,
    hits: 0,
    hurt: 0,
    slow: 0,
    patrol: 0,
  }
  g.enemies.push(a)
  return a
}
export function start(p, notify = () => {}) {
  const map = makeMap(p)
  const g = {
    p,
    map,
    notify,
    hero: { ...actor(map.start, stats(p).speed), dir: 'up' },
    aim: { x: 0, y: -1 },
    time: 0,
    cd: {},
    bolts: [],
    areas: [],
    effects: [],
    enemies: [],
    buff: 0,
    meals: {},
    inv: 0,
    roll: 0,
    swing: 0,
    lock: 0,
    hurt: 0,
    state: 'play',
    timer: 0,
    guard: 0,
  }
  for (const s of map.spawns) if (!p.marks[p.floor + '-' + s.id]) spawn(g, s)
  return g
}
export function fx(g, point, type, color, text = '', radius = 20, duration = 0.48) {
  g.effects.push({ point, type, color, text, radius, duration, left: duration })
}
export function push(g, a, dir, d) {
  const q = g.map.steerInside(a.point, dir.x, dir.y, d)
  if (q) {
    a.point = q
    a.path = []
  }
}
export function hit(g, e, power, id, dir) {
  if (
    e.hp <= 0 ||
    ['intro', 'phase'].includes(e.state) ||
    (!g.map.clear(g.hero.point, e.point) &&
      !['bolt', 'shot', 'fire', 'ice', 'pierce', 'spread', 'rain', 'nova', 'spark'].includes(id))
  )
    return
  if (e.state === 'block' && !['bash', 'heavy', 'storm'].includes(id)) {
    fx(g, e.point, 'spark', '#bcdfff', 'Block')
    return
  }
  const st = stats(g.p),
    crit = roll(g.p) * 100 < st.crit
  const attack = g.meals.mushroom ? 1 + productById.mushroom.effect.attack : 1
  const n = Math.round(st.attack * power * attack * (g.buff > 0 ? 1.35 : 1) * (crit ? 1.65 : 1))
  e.hp = Math.max(0, e.hp - n)
  e.hurt = 0.16
  fx(g, e.point, 'spark', crit ? '#ffe252' : '#ffeed1', n + (crit ? '!' : ''), 18)
  if (id === 'ice') e.slow = 3
  if (e.kind !== 'guardian') {
    if (id === 'bash' || (id === 'heavy' && e.state === 'block')) {
      e.state = 'stun'
      e.timer = id === 'bash' ? 1.5 : 0.6
    }
    push(g, e, dir, id === 'heavy' ? 23 : id === 'bash' ? 15 : 3)
  }
  if (e.hp) {
    if (e.kind === 'guardian') phase(g, e)
    return
  }
  e.state = 'dead'
  e.timer = 0.65
  if (e.summoned) return
  g.p.marks[g.p.floor + '-' + e.id] = true
  if (e.kind === 'guardian') {
    for (const minion of g.enemies)
      if (minion.summoned) {
        minion.hp = 0
        minion.timer = 0.4
        minion.state = 'dead'
      }
    g.bolts = []
    g.state = 'celebrate'
    g.timer = 1.25
    g.map = makeMap(g.p)
    g.notify('Guardian defeated · open the golden chest', 'victory')
  }
  const loot = reward(g.p, e)
  fx(g, e.point, 'loot', '#ffce59', '+' + loot.gold + 'g  +' + loot.xp + ' XP', 12, 0.94)
  if (loot.levelUp) {
    g.levelFx = 1
    fx(g, g.hero.point, 'level', '#ffdf71', '', 44, 1)
    g.notify('Level ' + g.p.level + ' · +2 skill points', 'level')
  }
  if (loot.quest || loot.item)
    g.notify(
      [loot.levelUp ? 'Level ' + g.p.level : null, loot.quest, loot.item]
        .filter(Boolean)
        .join(' · '),
      loot.levelUp ? 'level' : loot.quest ? 'quest' : 'loot',
    )
  if (!loot.item && !loot.levelUp && !loot.quest) g.notify('', 'xp')
  saveGame(g.p)
}
export function hurt(g, power, from) {
  if (g.inv > 0 || g.state !== 'play') return
  const p = g.p,
    st = stats(p),
    guard = p.job === 'Swordsman' && g.swing <= 0 && dot(g.aim, toward(g.hero.point, from)) > 0.25
  const damage = Math.max(
    2,
    Math.round(
      ((power * 52) / (52 + st.defense * 1.7)) *
        (guard ? 0.55 : 1) *
        (g.meals.soup ? 1 - productById.soup.effect.guard : 1),
    ),
  )
  p.hp = Math.max(0, p.hp - damage)
  g.inv = 0.54
  g.hurt = 0.23
  g.guard = guard ? 0.23 : 0
  fx(g, g.hero.point, 'spark', guard ? '#ffd267' : '#ff777a', (guard ? 'Guard ' : '−') + damage)
  push(g, g.hero, toward(from, g.hero.point), guard ? 2 : 9)
  g.notify('', 'impact')
  if (!p.hp) {
    g.state = 'dying'
    g.timer = 0.92
    p.gold -= Math.floor(p.gold * 0.06)
    saveGame(p)
    g.notify('', 'over')
  }
}
export function dodge(g) {
  if (g.state !== 'play' || g.cd.dodge > 0 || g.roll > 0 || g.lock > 0.3) return false
  g.roll = 0.22
  g.rollSpeed = 335
  g.rollDir = g.aim
  g.inv = 0.39
  g.cd.dodge = 1.25
  g.hero.path = []
  g.notify('', 'dodge')
  return true
}
export function cast(g, index) {
  const p = g.p,
    skill = equipped(p, index)
  if (g.state !== 'play' || !skill || g.roll > 0 || g.lock > 0 || g.cd[skill.id] > 0) return false
  const s = scaled(p, skill)
  if (p.mp < s.cost) {
    g.notify('Not enough ' + classes[p.job].resource.toLowerCase(), '')
    return false
  }
  const origin = g.hero.point,
    dir = g.aim
  const target = g.enemies
    .filter(
      (e) =>
        e.hp > 0 &&
        distance(origin, e.point) <= s.range &&
        dot(toward(origin, e.point), dir) > 0.72 &&
        g.map.clear(origin, e.point),
    )
    .sort((a, b) => distance(origin, a.point) - distance(origin, b.point))[0]
  if (s.id === 'spark' && !target) {
    g.notify('Aim at a visible foe')
    return false
  }
  p.mp -= s.cost
  g.cd[s.id] = s.cooldown
  g.lock = index === 0 ? 0.21 : 0.35
  g.swing = index === 0 ? 0.26 : 0.44
  g.animation = s.animation
  g.hero.dir = face(origin, along(origin, dir, 10))
  g.notify('', p.job === 'Mage' ? 'spell' : p.job === 'Archer' ? 'arrow' : 'slash')
  if (s.id === 'evade') {
    g.roll = 0.32
    g.rollSpeed = s.range / 0.32
    g.rollDir = dir
    g.inv = 0.78
    return true
  }
  if (['slash', 'heavy', 'bash'].includes(s.id)) {
    for (const e of g.enemies)
      if (
        e.hp > 0 &&
        distance(origin, e.point) <= s.range &&
        dot(toward(origin, e.point), dir) > 0.25
      )
        hit(g, e, s.power, s.id, dir)
    fx(g, origin, 'slash', s.id === 'bash' ? '#81caff' : '#ffe492', '', s.range, 0.23)
  } else if (s.radius && s.id !== 'fire') {
    let point = target?.point ?? origin
    if (!target)
      for (let n = 6; n <= Math.min(146, s.range); n += 6) {
        const q = along(origin, dir, n)
        if (!g.map.walkable(q)) break
        point = q
      }
    const repeat = { spin: 3, storm: 5, rain: 4 }[s.id] || 1
    g.areas.push({
      s,
      point,
      follow: !s.range,
      remaining: repeat,
      delay: s.id === 'rain' ? 0.4 : 0,
    })
    if (!s.range) g.swing = repeat * 0.18
  } else {
    for (const angle of s.id === 'spread' ? [-0.38, -0.19, 0, 0.19, 0.38] : [0]) {
      const v = {
        x: dir.x * Math.cos(angle) - dir.y * Math.sin(angle),
        y: dir.x * Math.sin(angle) + dir.y * Math.cos(angle),
      }
      g.bolts.push({
        point: origin,
        v,
        s,
        left: s.range,
        speed: p.job === 'Mage' ? 305 : 415,
        touched: new Set(),
      })
    }
  }
  return true
}

function burst(g, s, point) {
  const color =
    { fire: '#ff803b', nova: '#cc94ff', spark: '#80efff', rain: '#9bffbd' }[s.id] || '#ffda86'
  fx(g, point, s.id === 'spark' ? 'lightning' : s.id, color, '', s.radius, 0.35)
  for (const e of g.enemies)
    if (e.hp > 0 && distance(e.point, point) <= s.radius && g.map.clear(point, e.point))
      hit(g, e, s.power, s.id, toward(point, e.point))
}
function missiles(g, dt) {
  for (const a of g.areas) {
    if (a.follow) a.point = g.hero.point
    a.delay -= dt
    if (a.delay <= 0) {
      burst(g, a.s, a.point)
      a.remaining--
      a.delay = 0.18
    }
  }
  g.areas = g.areas.filter((a) => a.remaining)
  for (const b of g.bolts) {
    let step = Math.min(b.left, b.speed * dt)
    while (step > 0 && b.left > 0) {
      const d = Math.min(step, 5),
        q = along(b.point, b.v, d)
      step -= d
      b.left -= d
      if (!g.map.walkable(q)) {
        b.left = 0
        break
      }
      b.point = q
      if (b.enemy) {
        if (distance(q, g.hero.point) < 15) {
          hurt(g, b.enemy, b.from)
          b.left = 0
        }
        continue
      }
      for (const e of g.enemies) {
        if (
          e.hp <= 0 ||
          b.touched.has(e) ||
          distance(q, e.point) > (e.kind === 'guardian' ? 30 : 17)
        )
          continue
        b.touched.add(e)
        if (b.s.id !== 'fire') hit(g, e, b.s.power, b.s.id, b.v)
        if (b.s.id !== 'pierce') {
          b.left = 0
          break
        }
      }
    }
    if (b.left <= 0 && b.s?.id === 'fire') burst(g, b.s, b.point)
  }
  g.bolts = g.bolts.filter((b) => b.left > 0)
}
function state(e, name, seconds) {
  e.state = name
  e.timer = seconds
  e.path = []
  e.frame = 0
}
function moveTo(g, e, to, dt, factor = 1) {
  if (!e.path.length || e.routeAt <= g.time) {
    e.path = g.map.indoorPath(e.point, to)
    e.routeAt = g.time + 0.3
  }
  const speed = e.speed
  e.speed *= factor * (e.slow > 0 ? 0.38 : 1)
  e.running = factor > 1.2
  advance(e, dt, null, g.map.steerInside)
  e.speed = speed
}
function phase(g, e) {
  const n = e.hp <= e.max * 0.32 ? 3 : e.hp <= e.max * 0.67 ? 2 : 1
  if (n === e.phase) return
  e.phase = n
  state(e, 'phase', 1.1)
  fx(g, e.point, 'pulse', '#d880ff', '', 115, 1)
  g.notify('Guardian · phase ' + n + (n === 2 ? ' · reinforcements' : ' · fury'), 'boss')
  if (n === 2)
    for (const x of [-85, 85]) {
      const point = [
        { x: e.point.x + x, y: e.point.y },
        { x: 528 + x, y: 368 },
      ].find(g.map.walkable)
      if (point) spawn(g, { point, kind: 'bat', summoned: true })
    }
}
function warn(g, e, move, radius, delay, target = e.point) {
  e.move = move
  e.radius = radius
  e.target = target
  e.dir = face(e.point, g.hero.point)
  e.hits++
  state(e, 'wind', delay)
  if (e.kind === 'guardian')
    g.notify(
      move === 'charge'
        ? 'Charge · step aside'
        : move === 'quake'
          ? 'Quake · leave the circle'
          : '',
      'boss',
    )
}
function resolve(g, e) {
  const h = g.hero.point,
    move = e.move,
    dir = toward(e.point, e.target)
  if (move === 'charge' || move === 'dive') {
    e.vector = dir
    e.speedNow = move === 'charge' ? 345 : 265
    state(e, 'rush', Math.min(0.56, (distance(e.point, e.target) + 23) / e.speedNow))
    return
  }
  if (move === 'hex') {
    for (const angle of e.elite ? [-0.28, 0, 0.28] : [0]) {
      g.bolts.push({
        point: e.point,
        from: e.point,
        enemy: e.damage,
        v: {
          x: dir.x * Math.cos(angle) - dir.y * Math.sin(angle),
          y: dir.x * Math.sin(angle) + dir.y * Math.cos(angle),
        },
        speed: 155,
        left: 292,
      })
    }
  } else {
    fx(g, e.target, 'pulse', '#ff6448', '', e.radius, 0.32)
    if (distance(h, e.target) <= e.radius && g.map.clear(e.target, h))
      hurt(g, e.damage * (move === 'quake' ? 1.22 : 1), e.point)
  }
  if (e.kind === 'goblin' && e.hits % 2 === 1) {
    state(e, 'retreat', 0.54)
    return
  }
  if (e.kind === 'mage' && e.hits % 2 === 0) {
    const dest = along(e.point, toward(h, e.point), 65)
    if (g.map.walkable(dest) && g.map.clear(e.point, dest)) {
      fx(g, e.point, 'pulse', '#b255ff')
      e.point = dest
    }
  }
  state(e, 'recover', e.kind === 'guardian' ? 1.07 - e.phase * 0.24 : e.elite ? 0.52 : 0.87)
}
function think(g, e, dt) {
  if (e.hp <= 0) return
  const hero = g.hero.point,
    d = distance(hero, e.point),
    los = g.map.clear(e.point, hero)
  if (e.state === 'wind') {
    if (e.timer <= 0) resolve(g, e)
    return
  }
  if (e.state === 'rush') {
    push(g, e, e.vector, dt * e.speedNow)
    if (distance(hero, e.point) < (e.kind === 'guardian' ? 38 : 22) && g.map.clear(hero, e.point))
      hurt(g, e.damage, e.point)
    if (e.timer <= 0) state(e, 'recover', e.kind === 'guardian' ? 0.99 - e.phase * 0.21 : 0.82)
    return
  }
  if (e.state === 'retreat' && e.timer > 0) {
    push(g, e, toward(hero, e.point), dt * 74)
    return
  }
  if (['intro', 'phase', 'recover', 'stun', 'block'].includes(e.state) && e.timer > 0) return
  if (e.kind === 'skeleton' && e.state === 'recover' && e.hits % 2 === 1) {
    state(e, 'block', 0.82)
    return
  }
  if (d < e.detect || e.hurt > 0) e.alert = 3.5
  e.alert = (e.alert || 0) - dt
  if (e.alert <= 0) {
    if (e.timer <= 0) {
      e.patrol++
      if (e.kind === 'skeleton' || e.patrol % 2 === 0) {
        state(e, 'idle', 0.8)
        return
      }
      state(e, 'patrol', 1.8)
      const a = e.kind === 'slime' ? roll(g.p) * 6.28 : e.patrol % 4 === 1 ? 0 : Math.PI
      const target = along(e.home, { x: Math.cos(a), y: Math.sin(a) }, e.kind === 'bat' ? 69 : 34)
      e.dest = g.map.walkable(target) ? target : e.home
    }
    if (e.state === 'patrol' && distance(e.point, e.dest) > 3) moveTo(g, e, e.dest, dt, 0.48)
    return
  }
  if (e.kind === 'guardian') {
    const moves = [
      ['swipe', 'slam', 'charge'],
      ['charge', 'quake', 'slam', 'swipe'],
      ['quake', 'charge', 'slam', 'charge', 'swipe'],
    ][e.phase - 1]
    const move = moves[e.hits % moves.length]
    const radius =
      move === 'swipe'
        ? 61
        : move === 'slam'
          ? 82 + e.phase * 8
          : move === 'quake'
            ? 81 + e.phase * 9
            : 31
    if (los && d <= (move === 'quake' ? 310 : move === 'charge' ? 180 : radius - 8)) {
      warn(
        g,
        e,
        move,
        radius,
        e.wind - 0.09 * (e.phase - 1),
        ['charge', 'quake'].includes(move) ? hero : e.point,
      )
      return
    }
  } else if (los && d <= e.reach) {
    if (e.kind === 'mage') {
      if (d < 83 && e.timer > -0.7) {
        push(g, e, toward(hero, e.point), dt * 52)
        return
      }
      const blast = e.hits % 2 === 1
      warn(g, e, blast ? 'curse' : 'hex', blast ? 55 : 20, e.wind, hero)
    } else if (e.kind === 'bat') warn(g, e, 'dive', 21, e.wind, hero)
    else warn(g, e, 'bite', e.reach + 10, e.wind * (e.elite ? 0.8 : 1))
    return
  }
  if (e.state !== 'chase') state(e, 'chase', 0)
  moveTo(
    g,
    e,
    hero,
    dt,
    e.kind === 'guardian' ? 1 + e.phase * 0.39 : e.kind === 'goblin' ? 1.55 : e.elite ? 1.25 : 1,
  )
}
export function nearest(g) {
  return g.map.objects
    .filter((o) => distance(g.hero.point, o) < 52)
    .sort((a, b) => distance(a, g.hero.point) - distance(b, g.hero.point))[0]
}
export function objective(g) {
  const left = g.enemies.filter((e) => e.hp > 0 && !e.summoned).length
  if (left) return left + ' ' + (left === 1 ? 'foe' : 'foes') + ' left'
  if (g.p.floor === 5) return g.p.marks['5-boss'] ? 'Sanctuary cleared' : 'Open the gold chest'
  if (g.p.floor === 2 && !g.p.marks['2-gate'])
    return g.p.marks['2-key'] ? 'Open the iron gate' : 'Find the brass key'
  return 'North stairs open'
}
export function interact(g) {
  if (g.state !== 'play') return
  const o = nearest(g),
    p = g.p,
    f = p.floor
  if (!o) {
    g.notify(objective(g) + ' · M for map')
    return
  }
  const id = o.id
  if (id === 'exit') {
    if (g.enemies.some((e) => e.hp > 0) || (f === 2 && !p.marks['2-gate'])) {
      g.notify(objective(g))
      return
    }
    p.floor++
    const quest = count(p, 'depth')
    p.stock.focus++
    p.hp = stats(p).hp
    p.mp = stats(p).mp
    Object.assign(g, start(p, g.notify))
    g.state = 'stairs'
    g.timer = 0.82
    g.notify(quest || 'Checkpoint · supplies restored', 'level')
  } else {
    if (id === 'gate' && !p.marks['2-key']) {
      g.notify('A brass key lies in the northeast chamber')
      return
    }
    p.marks[f + '-' + id] = true
    if (id === 'secret') g.notify(count(p, 'secrets') || 'A hidden passage opens', 'crystal')
    else if (id === 'gate' || id === 'key')
      g.notify(id === 'key' ? 'Brass key · return to the iron gate' : 'Gate unlocked', 'confirm')
    else {
      const n = id === 'treasure' ? 3 : 2
      const gear = addGear(
        p,
        id === 'boss' ? 0 : id === 'loot' ? f : Math.floor(roll(p) * 8),
        id === 'boss' ? 4 : id === 'treasure' ? 3 : Math.min(f, 3),
      )
      p.stock.shard += n
      if (id === 'loot') p.stock.heal++
      p.stock.relic++
      const quest = count(p, 'shard', n)
      g.notify(gear + ' · +' + n + ' crystals', 'loot')
      if (quest) g.notify(quest, 'quest')
      if (id === 'boss') {
        g.state = 'victory'
        g.timer = 1.25
        g.notify('Legendary reward · ' + gear, 'victory')
      }
    }
    g.map = makeMap(p)
  }
  saveGame(p)
}
export function drink(g, id) {
  const p = g.p,
    s = stats(p)
  const effect = productById[id]?.effect
  if ((!effect && id !== 'fury') || !p.stock[id] || g.cd.drink > 0 || !p.hp) return false
  if (id === 'fury') {
    if (g.buff > 0) return false
    g.buff = 20
  } else if (effect.duration) {
    if (g.meals[id]) return false
    g.meals[id] = effect.duration
  } else {
    const stat = effect.hp ? 'hp' : 'mp'
    if (p[stat] >= s[stat]) return false
    p[stat] = Math.min(s[stat], p[stat] + Math.ceil(s[stat] * effect[stat]))
  }
  p.stock[id]--
  g.cd.drink = 5
  fx(g, g.hero.point, 'heal', '#79f895', '✦', 36)
  g.notify('', 'eat')
  saveGame(p)
  return true
}
export function recover(p) {
  const s = stats(p)
  p.hp = s.hp
  p.mp = s.mp
  saveGame(p)
}
export function tick(g, dt, input = [0, 0], run = false) {
  g.time += dt
  g.effects = g.effects.filter((e) => (e.left -= dt) > 0)
  if (g.state !== 'play') {
    if (g.state === 'celebrate') for (const enemy of g.enemies) enemy.timer -= dt
    g.timer -= dt
    if (g.timer <= 0) {
      if (g.state === 'dying') g.state = 'dead'
      else if (['stairs', 'celebrate'].includes(g.state)) g.state = 'play'
    }
    return
  }
  for (const k in g.cd) g.cd[k] = Math.max(0, g.cd[k] - dt)
  for (const k of ['inv', 'roll', 'lock', 'swing', 'hurt', 'guard', 'buff', 'levelFx'])
    g[k] = Math.max(0, (g[k] || 0) - dt)
  const p = g.p,
    st = stats(p),
    h = g.hero
  p.mp = Math.min(st.mp, p.mp + dt * (p.job === 'Mage' ? 6 : 8))
  for (const id in g.meals) {
    const seconds = Math.min(dt, g.meals[id])
    if (id === 'fish')
      p.hp = Math.min(st.hp, p.hp + st.hp * productById.fish.effect.regen * seconds)
    g.meals[id] -= seconds
    if (g.meals[id] <= 0) delete g.meals[id]
  }
  if (g.roll > 0) push(g, h, g.rollDir, g.rollSpeed * dt)
  else {
    const moving = input[0] || input[1]
    if (moving) {
      g.aim = unit(...input)
      h.path = []
    }
    h.running = run
    h.speed = st.speed * (run ? 1.38 : 1)
    if (advance(h, dt, moving ? input : null, g.map.steerInside)) g.notify('', 'step')
  }
  missiles(g, dt)
  if (g.state !== 'play') return
  for (const trap of g.map.hazards)
    if ((g.time + trap.offset) % 2.8 > 2.13 && distance(h.point, trap) < 22)
      hurt(g, 11 + p.floor * 2, trap)
  for (const e of g.enemies) {
    e.timer -= dt
    e.hurt -= dt
    e.slow -= dt
    think(g, e, dt)
  }
  g.enemies = g.enemies.filter((e) => e.hp > 0 || e.timer > 0)
}
