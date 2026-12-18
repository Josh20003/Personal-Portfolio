// Original pixel sprites. The head, torso, gait, weapon and off-hand are independent layers.
const base = {
  x: '#100f23',
  d: '#31203b',
  s: '#9d4b42',
  f: '#f4a76d',
  h: '#ffe2ac',
  w: '#fff6da',
  g: '#f6b53f',
  y: '#fff386',
  r: '#ba303c',
  b: '#a66333',
  a: '#6b85aa',
  l: '#c8e0ec',
  n: '#424362',
  c: '#7df6ff',
  p: '#b78aff',
}
const jobs = {
  Mage: { u: '#7946c2', v: '#49267e', z: '#b880f3', t: '#86f5ff' },
  Swordsman: { u: '#758ba9', v: '#3b4566', z: '#d7ecff', t: '#ffbf39' },
  Archer: { u: '#289153', v: '#175344', z: '#86d662', t: '#ffe186' },
}
const heads = {
  Mage: [
    '.......xxxxxx...',
    '......xzzzuux...',
    '.....xzuuvvxx...',
    '....xzuuuuvvx...',
    '....xuuuzuuuvx..',
    '...xggggctgggx..',
    '..xzzzuuuuuuvvx.',
    'xxuuuuuvvvvvvvxx',
    'xvvvvvvvvvvvvvvx',
    '..xxffffffffxx..',
    '...xstxffxtsx...',
    '...xsffhhffsx...',
    '....xssffssx....',
  ],
  Swordsman: [
    '......xxxxxx....',
    '.....xrrrggrx...',
    '....xrggggxxx...',
    '...xxrgxxgx.....',
    '..xzzzllggzzxx..',
    '..xzuuluggzuux..',
    '.xzzuuzuggzuuvx.',
    '.xgzggggggggggx.',
    '.xuvxxxxggxxxvx.',
    '.xulxfffggffxlx.',
    '.xulxxtxggxtxlx.',
    '..xvxfffgffxvx..',
    '...xxssffssxx...',
  ],
  Archer: [
    '............xx..',
    '..........xgyx..',
    '.........xgyx...',
    '.....xxxxgyx....',
    '...xxzzzuuxx....',
    '..xzzzuuuuuvx...',
    '.xzzuuuvvvvuvx..',
    '.xzuuvxxxvvuux..',
    '.xuuxbbfbbbxvx..',
    '.xuvxffhfffxvx..',
    '.xuvxfxtfxtfvx..',
    '..xvvffffffvvx..',
    '...xuuvvvvuux...',
  ],
}
const bodies = {
  Mage: [
    '..xgvggvgx..',
    '.xzvuuuuuvx.',
    'xuvxtggtxuvx',
    'xvvxuvvuxvvx',
    'xfuxggggxufx',
    '.xxuuuuvvxx.',
    '..xuzvvuux..',
    '.xuzuvvvuux.',
    'xggggggggggx',
  ],
  Swordsman: [
    '..xgrrrrgx..',
    '.xzlggrglzx.',
    'xzuxzllzxuzx',
    'xuvxuzluxvux',
    'xvuxvlgvxuvx',
    'xslxggggxlsx',
    '.xxuuuvvvxx.',
    '..xzuxxuvx..',
    '..xvvxxvvx..',
  ],
  Archer: [
    '..xuuuuuvx..',
    '.xzggggzuvx.',
    'xuvxuubgxuvx',
    'xuvxubguxuvx',
    'xfvxbgzuxvfx',
    '.xbxggggxbx.',
    '..xuzuvvvx..',
    '.xuvvxvuuvx.',
    '..xxx..xxx..',
  ],
}
const monsters = {
  slime: [
    '.....xx......',
    '....xgyx.....',
    '..xxxggxxx...',
    '.xzuuuuuuzx..',
    'xzwwzuuuuuvx.',
    'xzwuuuuuuuux.',
    'xuuuxuuxuuvx.',
    'xuuuxuuxuuvx.',
    'xvzuuuuuuzvx.',
    '.xvvvuuuvvx..',
    '..xxxxxxxx...',
  ],
  goblin: [
    '.......xx.......',
    '.....xxrrxx.....',
    '....xrrgggrx....',
    '...xggggggrrx...',
    'xx.xzuuuuuuvx.xx',
    'xzxxvxxuuxxvxxux',
    '.xuvxyxuuxyxvux.',
    '..xvuuuzzuuuvx..',
    '...xuwxxxxwux...',
    '....xvvvvvvx....',
    '...xbggrrggbx...',
    '..xubxrrrbxbux..',
    '..xvvxggggxvvx..',
    '...xxbbbbbbxx...',
    '....xvx..xvx....',
    '...xbbx..xbbx...',
  ],
  skeleton: [
    '...xxxxxxx...',
    '..xwwwwwwlx..',
    '.xwllwwwwllx.',
    '.xlxxxlxxxlx.',
    '.xlxrxlxrxlx.',
    '..xlllxlllx..',
    '...xwxwxwx...',
    '..xxbbbbgxx..',
    '.xllxlllxllx.',
    '.xlxxlxlxxlx.',
    '.xlxlllllxlx.',
    '..xxbggrbxx..',
    '...xlx.xlx...',
    '..xllx.xllx..',
    '..xxx...xxx..',
  ],
  bat: [
    'xx....x...x....xx',
    'xux..xux.xux..xux',
    'xvux.xuuuuux.xuvx',
    '.xvuxurxxxruxuvx.',
    '.xvuxuyxxxyuxuvx.',
    '..xxuvwwxwwvuxx..',
    '..x.xxvvvvvxx.x..',
    '......xxxxx......',
    '.....xx...xx.....',
  ],
  mage: [
    '......xx.....',
    '.....xzux....',
    '....xzuuvx...',
    '...xzuuuvvx..',
    '..xzuuxxxvvx.',
    '..xuvxxxxxvx.',
    '..xuxrcxrcxx.',
    '...xuxxxxx...',
    '.xxgggpgggxx.',
    'xuvxuuuvvxuvx',
    'xpuxzgpgvxupx',
    '.xxzuuguvvxx.',
    '..xzuuguvvx..',
    '.xzuuvgvuvvx.',
    'xuvvvvgvvvvvx',
    'xx..xx.xx..xx',
  ],
  guardian: [
    '.xx.....xx.....xx.',
    '.xgx...xggx...xgx.',
    '.xlgxxxag gaxxxglx.',
    '.xlgxllaggallxglx.',
    '..xgxaagyygaaxgx..',
    '...xggggggggggx...',
    '...xanxxxxxxnax...',
    '.xxxlxcrxxrcxlxxx.',
    'xzglaxxxggxxxalgzx',
    'xlgulxaxggxaxlulgx',
    'xaugglxannaxlgguax',
    'xnnnxgllllllgxnnnx',
    '.xllxaggccggaxllx.',
    '.xanxangyygnaxnax.',
    '.xnnxanggggnaxnnx.',
    '.xglxggggggggxlgx.',
    '..xxlunnnnnnulxx..',
    '...xllnnxxnnllx...',
    '...xaaux..xuaax...',
    '..xglagx..xgalgx..',
    '..xnnnnx..xnnnnx..',
  ],
}
const palettes = {
  slime: ['#8cffab', '#39d899', '#158491'],
  goblin: ['#d9f27a', '#76b638', '#36743d'],
  bat: ['#db78f1', '#9951b7', '#4a3068'],
  mage: ['#b768e6', '#643884', '#3e215b'],
  guardian: ['#ffedba', '#667096', '#3e2b58'],
  skeleton: ['#eee', '#ccc', '#555'],
}
export function box(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), w, h)
}
export function line(c, x, y, tx, ty, color, w = 1) {
  const n = Math.ceil(Math.hypot(tx - x, ty - y)) || 1
  for (let i = 0; i <= n; i++) box(c, x + ((tx - x) * i) / n, y + ((ty - y) * i) / n, w, w, color)
}
function stamp(c, rows, x, y, p, flash = false) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = p[row[i]]
      if (color) box(c, x + i, y + j, 1, 1, flash ? '#fff5cc' : color)
    }
  })
}
const inks = Object.fromEntries(Object.keys(jobs).map((k) => [k, { ...base, ...jobs[k] }]))
function weapon(c, job, action, color, t) {
  const strike = Math.sin(action * Math.PI)
  if (job === 'Mage' || job === 'mage') {
    const x = 10 + Math.round(strike * 3)
    line(c, 7, -1, x, -19, base.x, 3)
    line(c, 8, -1, x + 1, -19, base.b, 1)
    stamp(c, ['..g..', '.gtg.', 'gtwtg', 'xgtgx', '.xgx.'], x - 1, -22, { ...base, t: color })
    box(c, x + 2, -24 + Math.round(Math.sin(t * 4)), 1, 1, color)
  } else if (job === 'Archer') {
    const x = 9 + strike * 2
    line(c, x, -20, x + 3, -15, base.g)
    line(c, x + 3, -15, x + 3, -9, base.b, 2)
    line(c, x + 3, -9, x, -4, base.g)
    line(c, x, -20, x - 2 - strike * 4, -12, base.l)
    line(c, x - 2 - strike * 4, -12, x, -4, base.l)
    line(c, x - 5 - strike * 3, -12, x + 5, -12, base.h)
    box(c, x + 5, -13, 2, 3, base.l)
  } else {
    const angle = -1.28 + action * 1.94,
      dx = Math.cos(angle),
      dy = Math.sin(angle)
    const x = 7 + strike * 2,
      y = -9 - strike * 4
    line(c, x, y, x + dx * 12, y + dy * 12, base.x, 3)
    line(c, x + 1, y + 1, x + 1 + dx * 12, y + 1 + dy * 12, base.l, 2)
    line(c, x + 1, y, x + dx * 11, y + dy * 11, base.w)
    line(c, x + dy * 3, y - dx * 3, x - dy * 3, y + dx * 3, base.g, 2)
    if (job === 'Swordsman' || job === 'guardian')
      stamp(
        c,
        ['.ggggg.', 'glllllg', 'gaxgxag', 'gagg gag', 'gaxgxag', '.gnnng.', '..ggg..', '...g...'],
        -10,
        -13,
        base,
      )
  }
}
export function drawHero(c, job, h, time, g = {}) {
  const p = inks[job],
    side = ['left', 'right'].includes(h.dir),
    back = h.dir === 'up',
    moving = h.frame >= 2
  const stride = moving ? [0, 1, 0, -1][h.frame % 4] : 0
  const bob = moving ? Math.abs(stride) : Math.round(Math.sin(time * 3) * 0.55)
  const attacking = g.swing > 0,
    action = attacking
      ? 1 -
        Math.min(1, g.swing / (g.animation === 'storm' ? 0.9 : g.animation === 'spin' ? 0.54 : 0.4))
      : 0
  c.save()
  if (h.dir === 'left' || (g.animation === 'spin' && attacking && Math.floor(time * 12) % 2))
    c.scale(-1, 1)
  if (g.roll > 0) {
    c.translate(0, -10)
    c.rotate(g.roll * 22)
    c.translate(0, 10)
  }
  if (g.state === 'dying' || g.state === 'dead') {
    c.rotate(Math.min(1, 1 - g.timer) * 1.5)
    c.scale(0.9, 0.8)
  }
  if (g.hurt > 0) c.translate(-2, 0)
  if (g.levelFx > 0 || g.state === 'victory')
    c.translate(0, -Math.abs(Math.round(4 * Math.sin(time * 6))))
  const fx = g.hurt > 0.1,
    offset = side ? stride * (h.running ? 4 : 3) : 0
  for (const i of [-1, 1]) {
    const x = i * 2 - 2 + offset * i,
      y = -5 - (stride === i ? (h.running ? 3 : 2) : 0)
    box(c, x, y, 4, 5, p.x)
    box(c, x + 1, y, 2, 3, p.b)
    box(c, x + 1, y + 3, 3, 1, p.s)
  }
  c.translate(0, -bob)
  if (back) weapon(c, job, action, p.t, time)
  if (job === 'Archer') line(c, -5, -6, -8, -18, p.b, 3)
  if (side) {
    c.scale(0.87, 1)
    c.translate(1, 0)
  }
  stamp(c, bodies[job], -6, -13, p, fx)
  if (back) {
    box(c, -4, -13, 8, 8, p.v)
    box(c, -3, -12, 6, 6, p.u)
    box(c, -1, -11, 2, 3, p.g)
  }
  stamp(c, heads[job], -8, -25, p, fx)
  if (back) {
    box(c, -5, -16, 10, 4, p.v)
    box(c, -4, -16, 8, 3, p.u)
  } else if (side) {
    box(c, -6, -16, 6, 4, p.v)
    box(c, 0, -15, 5, 2, p.f)
    box(c, 3, -15, 1, 2, p.x)
    box(c, 6, -14, 1, 1, p.h)
  }
  if (!back) weapon(c, job, action, p.t, time)
  if (g.guard > 0)
    stamp(
      c,
      ['.ggggg.', 'glllllg', 'gacccag', 'gacwcag', 'gacccag', '.gnnng.', '..ggg..'],
      -4,
      -12,
      p,
    )
  c.restore()
}
export function drawEnemy(c, e, time) {
  const [z, u, v] = palettes[e.kind],
    p = { ...base, z, u, v }
  const sprite = monsters[e.kind]
  c.save()
  if (e.dir === 'left') c.scale(-1, 1)
  if (e.state === 'dead') {
    c.globalAlpha = Math.max(0.01, e.timer / 0.65)
    c.scale(1 + (0.65 - e.timer), Math.max(0.06, e.timer / 0.65))
  }
  const flying = e.kind === 'bat',
    wind = e.state === 'wind',
    bob = Math.sin(time * (flying ? 14 : 4) + e.home.x)
  const stride = e.frame >= 2 ? e.frame % 4 : 0
  c.translate(
    wind ? -1 : e.hurt > 0 ? -2 : 0,
    flying ? -8 + bob * 2 : Math.round(bob + (stride % 2)),
  )
  if (wind) c.scale(1.1, 0.86)
  if (e.kind === 'slime') c.scale(1 + bob * 0.05, 1 - bob * 0.06)
  if (flying && bob < 0) c.scale(0.7, 1.1)
  if (e.kind === 'guardian' && e.state === 'intro') c.scale(1, Math.max(0.1, 1 - e.timer / 2))
  if (e.phase === 3) p.c = '#ff5653'
  stamp(c, sprite, -Math.floor(sprite[0].length / 2), -sprite.length, p, e.hurt > 0.08)
  if (!flying && e.kind !== 'slime' && stride % 2 === 1)
    box(c, stride === 1 ? -4 : 1, -2, 4, 3, p.n)
  if (!['slime', 'bat'].includes(e.kind))
    weapon(c, e.kind, wind ? 0.1 : e.state === 'recover' ? 0.77 : 0, '#ed79ff', time)
  if (e.elite || e.kind === 'guardian')
    stamp(c, ['g..y..g', 'gggyggg', '.ggggg.'], -3, -sprite.length - 4, p)
  if (e.state === 'block') box(c, -5, -9, 10, 3, '#9ce5fa')
  c.restore()
}
