import { tile, cols, rows, size } from './map.js'
import { frameCamera, follow } from '../world/simulation.js'
import { drawHero, drawEnemy, box, line } from './sprites.js'
import { classes } from './skills.js'
const themes = [
  ['#413c53', '#554e5e', '#6f6472', '#282236', '#756468', '#a48b7e', '#ffac46'],
  ['#3a3549', '#4d4758', '#605769', '#241f31', '#655667', '#9b8595', '#ff770c'],
  ['#203759', '#294569', '#39577c', '#151a36', '#344d74', '#618ca3', '#44dfff'],
  ['#412537', '#513040', '#674252', '#26152d', '#643849', '#96535b', '#ff4e24'],
  ['#352c55', '#493d68', '#615784', '#191633', '#59456f', '#867b9e', '#cb7dff'],
]
function circle(c, x, y, r, color, width = 1) {
  c.beginPath()
  c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2)
  if (width) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function glow(c, x, y, r, color) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(1, color.slice(0, 7) + '00')
  box(c, x - r, y - r, r * 2, r * 2, light)
}
function stone(c, x, y, w, h, mid, hi, low) {
  box(c, x, y, w, h, low)
  box(c, x + 1, y, w - 2, h - 2, mid)
  box(c, x + 1, y, w - 3, 1, hi)
  box(c, x, y + 1, 1, h - 4, hi)
  box(c, x + w - 3, y + h - 3, 2, 1, '#0002')
}
function jewel(c, x, y, h, color) {
  for (let i = 0; i < h; i++) {
    const w = Math.round(Math.min(i * 0.6, h * 0.22, (h - i) * 0.6))
    box(c, x - w, y - h + i, w + 1, 1, color)
    box(c, x, y - h + i, w, 1, '#57adf1')
    box(c, x - w, y - h + i, 1, 1, '#c6ffff')
  }
}
function scenery(m) {
  const surface = document.createElement('canvas')
  surface.width = size.width
  surface.height = size.height
  const c = surface.getContext('2d'),
    [a, b, d, deep, rock, edge, light] = themes[m.f - 1]
  let seed = m.f * 19
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647
    return Math.floor((n * seed) / 2147483647)
  }
  box(c, 0, 0, size.width, size.height, '#0c0b1b')
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * tile,
        y = j * tile,
        k = m.cells[j][i]
      if (k === '#' || k === 'X' || k === 'G') continue
      for (let row = 0; row < 2; row++) {
        const off = row ? 0 : 16
        for (let a1 = 0; a1 < 32;) {
          const w = a1 === 0 && off ? 16 : 32 - a1
          stone(c, x + a1, y + 16 * row, w, 16, rand(4) ? a : b, rand(3) ? b : d, deep)
          a1 += w
        }
      }
      for (let n = 0; n < 12; n++)
        box(c, x + rand(29), y + rand(31), 1 + rand(4), 1, rand(2) ? '#12122440' : '#dcb0a518')
      if (rand(5) === 0) {
        line(c, x + 13, y, x + 16, y + 4, deep)
        line(c, x + 16, y + 4, x + 12, y + 7, deep)
      }
      if (m.cells[j - 1][i] === '#')
        for (let p = 0; p < 10; p++)
          box(c, x, y + p, 32, 1, 'rgba(9,5,24,' + (0.6 - p * 0.05) + ')')
      if (k === '~') {
        box(c, x, y, 32, 32, '#073459')
        for (let h = 0; h < 8; h++) box(c, x + rand(24), y + rand(30), rand(9), 1, '#135783')
      }
      if (k === 'B') {
        line(c, x + 9, y + 21, x + 22, y + 13, '#b39c8a', 2)
        line(c, x + 9, y + 12, x + 22, y + 21, '#d4ba95', 2)
        box(c, x + 5, y + 6, 9, 7, '#ecd3a9')
        box(c, x + 6, y + 9, 2, 2, deep)
        box(c, x + 11, y + 9, 2, 2, deep)
        box(c, x + 7, y + 12, 5, 3, '#ecd3a9')
      }
    }
  // A compass rose marks each landing. Its long point leads to the north stairs.
  if (m.f < 5) {
    c.save()
    c.translate(m.start.x, m.start.y)
    circle(c, 0, 0, 65, '#160e2999', 0)
    circle(c, 0, 0, 62, rock, 4)
    circle(c, 0, 0, 59, '#e3bd8366', 1)
    circle(c, 0, 0, 51, edge, 2)
    circle(c, 0, 0, 34, light + '45', 1)
    for (let i = 0; i < 16; i++) {
      c.rotate(Math.PI / 8)
      box(c, -2, -57, 4, 4, light + 'a6')
      if (i % 2 === 0) continue
      const tip = i === 15 ? -49 : i % 4 === 3 ? -42 : -31
      line(c, 0, tip, -8, -16, edge, 2)
      line(c, 0, tip, 8, -16, rock, 2)
      line(c, 0, tip, 0, -9, light + '8c')
    }
    c.restore()
  }
  if (m.f === 5) {
    for (const r of [72, 76, 145, 173, 180, 252, 254]) circle(c, 528, 368, r, '#bf8a7777', 2)
    for (let i = 0; i < 16; i++) {
      c.save()
      c.translate(528, 368)
      c.rotate((Math.PI * i) / 8)
      box(c, -4, 151, 8, 14, '#ffd6889f')
      line(c, 0, 77, 0, 145, '#b6947777')
      c.restore()
    }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * tile,
        y = j * tile,
        k = m.cells[j][i]
      if (k === '#' || k === 'X') {
        const front = m.cells[j + 1]?.[i] && m.cells[j + 1][i] !== '#',
          side = [m.cells[j][i - 1], m.cells[j][i + 1], m.cells[j - 1]?.[i]].some(
            (k) => k && k !== '#',
          )
        if (!front && !side) continue
        if (front) {
          for (let n = 0; n < 4; n++)
            for (let q = 0; q < 2; q++)
              stone(c, x + 16 * q, y - 8 + n * 10, 16, 10, rand(3) ? rock : a, edge, deep)
          box(c, x, y + 25, 32, 7, '#120b2366')
          if (rand(3) === 0)
            for (let n = 0; n < 13; n++)
              box(
                c,
                x + rand(32),
                y - 9,
                2 + rand(4),
                3 + rand(14),
                rand(2) ? '#314138' : '#536342',
              )
          if (rand(4) === 0) {
            box(c, x + 10, y, 12, 16, deep)
            line(c, x + 15, y + 2, x + 15, y + 12, '#fbba55')
            line(c, x + 12, y + 5, x + 18, y + 9, '#fbba55')
          }
          if (k === 'X') {
            line(c, x + 13, y - 4, x + 21, y + 9, '#ffce5d', 2)
            line(c, x + 21, y + 10, x + 8, y + 24, '#ffde88', 2)
          }
        }
        const top = front ? y - 19 : y
        stone(
          c,
          x,
          top,
          32,
          front ? 13 : 32,
          front ? rock : '#2a2338',
          front ? edge : '#413953',
          '#160f25',
        )
        for (let n = 0; n < 8; n++) box(c, x + rand(29), top + rand(10), rand(4), 2, '#17132755')
      } else if (k === 'P' || k === 'T') {
        box(c, x - 3, y + 20, 39, 14, '#120e2066')
        stone(c, x, y + 14, 32, 15, rock, edge, deep)
        stone(c, x + 5, y - 12, 22, 34, rock, edge, deep)
        for (let i = 0; i < 3; i++) box(c, x + 9 + i * 5, y - 8, 2, 26, deep)
        stone(c, x + 1, y - 16, 30, 10, d, edge, deep)
        if (k === 'T') {
          box(c, x + 14, y - 6, 4, 17, '#ffcf80')
          box(c, x + 9, y - 2, 14, 3, '#ffcf80')
        }
      } else if (k === 'C') {
        stone(c, x + 2, y, 28, 27, '#985334', '#e5964a', '#452131')
        for (let n = 0; n < 3; n++) box(c, x + 8 + 7 * n, y + 3, 2, 21, '#522832')
        for (let d of [-1, 1])
          line(c, x + 14 - d * 10, y + 3, x + 14 + d * 10, y + 21, '#d5843e', 3)
        for (let z of [1, 23]) box(c, x + 2, y + z, 28, 3, '#75412a')
      } else if (k === 'D') {
        glow(c, x + 16, y + 12, 51, '#3cbcff7f')
        jewel(c, x + 11, y + 25, 20, '#61eaff')
        jewel(c, x + 23, y + 25, 33, '#54ffe1')
      } else if (k === 'G') {
        box(c, x, y - 8, 32, 40, deep)
        for (let n = 0; n < 5; n++) box(c, x + 2 + n * 6, y - 8, 3, 37, edge)
        box(c, x, y + 6, 32, 5, rock)
      }
    }
  // Gilded stair portal.
  if (m.f < 5) {
    for (let n = 0; n < 6; n++) stone(c, 499, 62 + 7 * n, 58, 8, rock, edge, deep)
    box(c, 504, 28, 48, 41, '#110e25')
    for (let i = 0; i < 7; i++)
      stone(c, 488 + i * 11, 28 + Math.abs(i - 3) ** 2 * 2, 13, 17, rock, edge, deep)
    for (const x of [486, 554]) stone(c, x, 47, 15, 32, rock, edge, deep)
    glow(c, 528, 55, 38, light + '70')
  }
  return surface
}
function chest(c, x, y, color) {
  box(c, x - 14, y - 14, 28, 17, '#261422')
  box(c, x - 12, y - 18, 24, 17, '#ac4927')
  for (let i = -11; i < 12; i += 5) box(c, x + i, y - 17, 2, 15, '#692229')
  for (const n of [-17, -10, -3]) box(c, x - 12, y + n, 24, 2, color)
  for (const n of [-10, 8]) box(c, x + n, y - 16, 2, 15, color)
  box(c, x - 3, y - 11, 6, 6, '#ffe486')
  box(c, x - 1, y - 10, 2, 4, '#452533')
}
function text(c, msg, x, y, col = '#ffebac', n = 10) {
  c.textAlign = 'center'
  c.font = 'bold ' + n + 'px monospace'
  c.fillStyle = '#140b23'
  c.fillText(msg, x + 1, y + 1)
  c.fillStyle = col
  c.fillText(msg, x, y)
}
export function renderer(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  let map, bg, view
  function paint(g, dt, still) {
    const m = g.map,
      t = still ? 0 : g.time,
      h = g.hero
    const w = canvas.clientWidth,
      ht = canvas.clientHeight
    if (!w || !ht) return
    const scale = Math.max(0.78, Math.min(1.55, Math.max(w / 635, ht / 437)))
    const width = Math.round(w / scale),
      height = Math.round(ht / scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      view = null
    }
    if (m !== map) {
      map = m
      bg = scenery(m)
      view = null
    }
    // Reveal the Guardian before it pursues the player. Movement cancels the camera cue.
    const opening = m.f === 5 && g.enemies.find((e) => e.state === 'intro' && e.timer > 0.38)
    const focus =
      opening && h.point.x === m.start.x && h.point.y === m.start.y && !g.swing
        ? { x: opening.point.x, y: opening.point.y - 30 }
        : { x: h.point.x, y: h.point.y - 16 }
    const target = frameCamera(width, height, focus, 1, size)
    if (!view || still) view = target
    else follow(view, target, Math.max(0.016, dt))
    const ox = Math.round(view.x),
      oy = Math.round(view.y)
    c.imageSmoothingEnabled = false
    c.save()
    c.translate(-ox, -oy)
    c.drawImage(bg, 0, 0)
    const light = themes[m.f - 1][6]
    for (const { x, y } of m.lights) {
      const flame = Math.round(Math.sin(t * 11 + x) * 3)
      glow(c, x, y, 92 + flame * 3, light + '77')
      glow(c, x, y, 38, light + '80')
      box(c, x - 9, y + 10, 20, 5, '#160e2966')
      stone(c, x - 8, y + 8, 16, 6, '#7c4134', '#f9bc58', '#231427')
      stone(c, x - 4, y, 8, 10, '#873f2a', '#df8435', '#28152b')
      box(c, x - 5, y + 3, 10, 2, '#f9bc58')
      for (let j = 0; j < 4; j++)
        box(c, x - 9 + j, y - 4 + j * 2, 18 - 2 * j, 2, j % 2 ? '#42243a' : '#b9632e')
      box(c, x - 10, y - 5, 20, 2, '#ffcd6a')
      for (let i = -3; i <= 3; i++) {
        const h = 15 - Math.abs(i) * 3 + Math.round(Math.cos(i * 2 + t * 9 + x) * 3)
        box(c, x - 1 + i * 2, y - 5 - h, 2, h, light)
        if (Math.abs(i) < 3)
          box(c, x - 1 + i * 2, y - 5 - Math.round(h * 0.65), 2, Math.round(h * 0.65), '#fff296')
      }
      box(c, x - 2, y - 11, 4, 6, '#fff')
      glow(c, x, y - 10, 17, light + '80')
      for (let i = 0; i < 4; i++)
        box(
          c,
          x - 6 + ((i * 13 + x) % 15),
          y - 14 - Math.floor((t * 19 + i * 6) % 24),
          1,
          2,
          '#ffdc6a',
        )
    }
    if (m.f === 3)
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
          if (m.cells[j][i] === '~') {
            box(
              c,
              i * 32 + 6 + Math.round(Math.sin(t * 3 + i + j) * 5),
              j * 32 + 12,
              13,
              2,
              '#51c6de',
            )
            box(c, i * 32 + 12, j * 32 + 21, 6, 1, '#aceffe')
          }
    for (const o of m.objects) {
      const { x, y, id } = o
      if (id === 'exit' || id === 'gate') {
        const locked = g.enemies.some((e) => e.hp > 0) || (m.f === 2 && !g.p.marks['2-gate'])
        const label =
          id === 'gate'
            ? g.p.marks['2-key']
              ? 'UNLOCK'
              : 'KEY NEEDED'
            : locked
              ? 'LOCKED'
              : 'DESCEND'
        text(c, label, x, y - 24)
      } else if (id === 'secret') {
        glow(c, x, y, 18, '#ffcc5633')
      } else {
        glow(c, x, y, 30 + Math.round(4 * Math.sin(t * 3)), '#ffc24570')
        if (id === 'key') {
          const gold = '#ffc44b'
          circle(c, x - 8, y - 10, 6, '#321528', 6)
          circle(c, x - 8, y - 10, 6, gold, 3)
          box(c, x - 3, y - 12, 18, 5, '#321528')
          box(c, x - 3, y - 11, 17, 3, gold)
          box(c, x - 3, y - 11, 17, 1, '#fff1ad')
          for (const i of [6, 11]) box(c, x + i, y - 9, 3, 6, gold)
        } else chest(c, x, y, id === 'boss' ? '#7bffff' : '#ffbf44')
      }
    }
    for (const q of m.hazards) {
      const hot = (g.time + q.offset) % 2.8
      circle(c, q.x, q.y, 21, hot > 1.65 ? '#ff9273' : '#bc6157', 2)
      for (let n = 0; n < 5; n++)
        jewel(c, q.x - 14 + n * 7, q.y + 6, hot > 2.13 ? 21 : 7, hot > 1.65 ? '#ff7553' : '#a05752')
    }
    for (const a of g.areas) circle(c, a.point.x, a.point.y, a.s.radius, classes[g.p.job].color, 2)
    for (const e of g.enemies)
      if (e.state === 'wind') {
        const a = e.target || e.point
        circle(c, a.x, a.y, e.radius || e.reach, '#ff535446', 0)
        circle(c, a.x, a.y, e.radius || e.reach, '#ff956b', 2)
        if (e.move === 'charge' || e.kind === 'bat')
          line(c, e.point.x, e.point.y, a.x, a.y, '#ff855a', 4)
      }
    const sorted = [h, ...g.enemies].sort((a, b) => a.point.y - b.point.y)
    for (const a of sorted) {
      const { x, y } = a.point,
        hero = a === h,
        boss = a.kind === 'guardian'
      c.save()
      c.translate(Math.round(x), Math.round(y))
      if (hero) {
        glow(c, 0, -10, 62, classes[g.p.job].color + '38')
        circle(c, 0, 0, 13, '#ffce6999')
      }
      box(c, -12, -4, 24, 6, '#120d2688')
      const factor = hero ? 1.45 : boss ? 3.3 : a.elite ? 2.15 : a.kind === 'slime' ? 1.9 : 1.66
      c.scale(factor, factor)
      if (hero) drawHero(c, g.p.job, a, t, g)
      else drawEnemy(c, a, t)
      c.restore()
      if (!hero && !boss && a.hp > 0) {
        const ty = y - (a.elite ? 59 : a.kind === 'slime' ? 31 : 42)
        box(c, x - 15, ty, 30, 5, '#130d1a')
        box(c, x - 14, ty + 1, Math.ceil((28 * a.hp) / a.max), 3, a.elite ? '#ff9e3e' : '#ee524e')
        if (a.state === 'wind' || a.state === 'stun')
          text(c, a.state === 'wind' ? '!' : '✦', x, ty - 2, '#ffee7b', 15)
        if (a.slow > 0) circle(c, x, y - 8, 16, '#8cdffc', 2)
      }
    }
    for (const b of g.bolts) {
      const { x, y } = b.point,
        kind = b.s?.id,
        color = b.enemy
          ? '#ff408c'
          : kind === 'fire'
            ? '#ff792e'
            : kind === 'ice'
              ? '#6de6ff'
              : kind === 'bolt'
                ? '#ba8aff'
                : '#a9ff88'
      line(c, x, y, x - b.v.x * 15, y - b.v.y * 15, color, 2)
      if (['spread', 'pierce', 'shot'].includes(kind)) {
        for (const s of [-1, 1])
          line(c, x, y, x - b.v.x * 5 - b.v.y * s * 3, y - b.v.y * 5 + b.v.x * s * 3, '#fff2cc')
      } else {
        if (kind === 'ice') {
          for (let i = 0; i < 4; i++) {
            const offset = Math.sin(3 * i + t * 17) * 4
            box(c, x - b.v.x * i * 6 + offset, y - b.v.y * i * 6 - offset, 2, 2, '#e5feff')
          }
        }
        glow(c, x, y, 19, color + 'db')
        circle(c, x, y, 5, color, 0)
        box(c, x - 2, y - 2, 4, 4, '#fff')
      }
    }
    for (const effect of g.effects) {
      const {
          point: { x, y },
          type,
          left,
          duration,
          radius,
          color,
        } = effect,
        k = 1 - left / duration
      c.save()
      c.globalAlpha = Math.min(1, 1.8 * (1 - k))
      if (type === 'slash') {
        const ang = Math.atan2(g.aim.y, g.aim.x)
        c.beginPath()
        c.arc(x, y - 9, radius * (0.6 + 0.38 * k), ang - 1.18 + k * 0.8, ang + 0.6 + k * 0.63)
        c.lineWidth = 5
        c.strokeStyle = color
        c.stroke()
      } else if (type === 'spark' || type === 'loot') {
        for (let i = 0; i < 8; i++)
          box(
            c,
            x + Math.cos(i * 2.4) * k * radius,
            y - 10 + Math.sin(i * 2.4) * k * radius,
            3,
            3,
            color,
          )
      } else {
        circle(c, x, y, radius * (0.3 + 0.7 * k), color, 3)
        circle(c, x, y, radius * 0.8, color + '33', 0)
        if (type === 'nova' || type === 'level') {
          const size = radius * (0.3 + 0.7 * k)
          c.save()
          c.translate(x, y)
          c.rotate(k * 0.55)
          for (let i = 0; i < 8; i++) {
            c.rotate(Math.PI / 4)
            line(c, 0, -size, size * 0.7, size * 0.7, color, 1)
            box(c, -2, -size - 4, 4, 8, '#fff1bb')
          }
          c.restore()
        }
        if (type === 'spin' || type === 'storm') {
          const n = type === 'storm' ? 3 : 2
          for (let i = 0; i < n; i++) {
            const angle = (i * Math.PI * 2) / n + k * Math.PI * 1.5
            c.beginPath()
            c.arc(x, y - 8, radius * 0.85, angle, angle + 1.12)
            c.lineWidth = 4
            c.strokeStyle = '#fff4d0'
            c.stroke()
          }
        }
        if (type === 'lightning')
          for (let i = 0; i < 8; i++)
            line(c, x + (i % 2) * 9, y - i * 16, x + ((i + 1) % 2) * 9, y - 16 - i * 16, color, 4)
        if (type === 'rain')
          for (let i = 0; i < 21; i++)
            line(
              c,
              x + Math.cos(i) * radius * 0.8,
              y + Math.sin(i * 4) * radius * 0.7 - 17,
              x + Math.cos(i) * radius * 0.8 - 4,
              y + Math.sin(i * 4) * radius * 0.7,
              color,
              2,
            )
      }
      if (effect.text) text(c, effect.text, x, y - 30 - k * 27, color, 12)
      c.restore()
    }
    for (let i = 0; i < 36; i++)
      box(
        c,
        ox + ((i * 173 + Math.floor(t * 4)) % width),
        oy + height - ((i * 113 + Math.floor(t * 8)) % height),
        1 + (i % 2),
        1,
        light + 'aa',
      )
    c.restore()
    const shade = c.createRadialGradient(
      width / 2,
      height / 2,
      height * 0.16,
      width / 2,
      height / 2,
      Math.hypot(width, height) * 0.52,
    )
    shade.addColorStop(0, '#09091b00')
    shade.addColorStop(1, '#060617b0')
    box(c, 0, 0, width, height, shade)
  }
  return {
    paint,
    world(x, y) {
      if (!view) return null
      return {
        x: view.x + (x * canvas.width) / canvas.clientWidth,
        y: view.y + (y * canvas.height) / canvas.clientHeight,
      }
    },
  }
}
