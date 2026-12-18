// The playfield uses logical pixels, independent of the CSS size of the cabinet.
const walls = new Set([3, 13, 16, 22, 26, 28, 34, 35, 41, 43, 47, 48, 56])
const snacks = [8, 11, 15, 24, 29, 32, 37, 45, 50, 59]
export function newRound(id, pairs = 4) {
  const common = { id, status: 'ready', score: 0, elapsed: 0 }
  if (id === 'runes') {
    const deck = Array.from({ length: pairs * 2 }, (_, i) => i % pairs)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    return { ...common, pairs, deck, open: [], matched: [], moves: 0 }
  }
  if (id === 'snack')
    return {
      ...common,
      cell: 0,
      from: 0,
      dir: 3,
      food: new Set(snacks),
      step: 0,
      eating: 0,
      time: 45,
    }
  return { ...common, objects: [], distance: 0, next: 110, y: 0, vy: 0 }
}
export function turn(g, key, run) {
  if (g.status !== 'playing') return
  if (g.id === 'fetch') {
    if (g.y === 0) g.vy = 329
  } else if (g.id === 'snack') {
    if (g.elapsed < 0.45 || g.step > 0) return
    const [dx, dy, dir] = { left: [-1, 0, 2], right: [1, 0, 3], up: [0, -1, 1], down: [0, 1, 0] }[
      key
    ]
    g.dir = dir
    const x = (g.cell % 10) + dx,
      y = Math.floor(g.cell / 10) + dy
    if (x < 0 || x > 9 || y < 0 || y > 5 || walls.has(y * 10 + x)) return
    g.from = g.cell
    g.cell = y * 10 + x
    g.run = run
    g.step = g.duration = run ? 0.115 : 0.2
  }
}
export function flip(g, i) {
  if (g.status !== 'playing' || g.open.length === 2 || g.open.includes(i) || g.matched.includes(i))
    return
  g.open.push(i)
  if (g.open.length !== 2) return
  g.moves++
  if (g.deck[g.open[0]] === g.deck[i]) {
    g.matched.push(...g.open)
    g.open = []
    g.score += 100
    if (g.matched.length === g.deck.length) {
      g.score += Math.max(0, g.pairs * 90 - g.moves * 12 - Math.floor(g.elapsed) * 2)
      g.status = 'won'
    }
  } else g.hideAt = g.elapsed + 0.75
}
export function tick(g, dt) {
  if (g.status !== 'playing') return
  g.elapsed += dt
  if (g.id === 'runes') {
    if (g.open.length === 2 && g.elapsed >= g.hideAt) g.open = []
  } else if (g.id === 'snack') {
    g.time = Math.max(0, 45 - g.elapsed)
    g.step = Math.max(0, g.step - dt)
    if (g.step === 0 && g.food.delete(g.cell)) {
      g.score += 100
      g.eating = g.elapsed + 0.38
      if (!g.food.size) {
        g.status = 'won'
        g.score += Math.ceil(g.time) * 10
      }
    }
    if (g.time === 0 && g.food.size) g.status = 'over'
  } else {
    const delta = dt * Math.min(264, 108 + g.elapsed * 4)
    g.distance += delta
    g.vy -= 800 * dt
    g.y = Math.max(0, g.y + g.vy * dt)
    g.next -= delta
    if (g.next <= 0) {
      const kind = Math.random() < 0.43 ? 'rock' : Math.random() < 0.45 ? 'ball' : 'treat'
      g.objects.push({ kind, x: 334, h: kind === 'rock' ? 0 : Math.random() < 0.5 ? 12 : 61 })
      g.next = 128 + Math.random() * 85 + Math.min(100, g.elapsed * 3)
    }
    for (const item of g.objects) {
      item.x -= delta
      if (Math.abs(item.x - 55) > 21) continue
      if (item.kind === 'rock') {
        if (g.y < 14) g.status = 'over'
      } else if (Math.abs(g.y + 14 - item.h) < 25) {
        g.score += item.kind === 'ball' ? 100 : 50
        item.x = -30
      }
    }
    g.objects = g.objects.filter((o) => o.x > -20)
  }
}
function rect(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), w, h)
}
function drawPet(c, img, clip, dir, t, x, y, w) {
  if (!img?.naturalWidth) return
  const cw = img.naturalWidth / 8,
    ch = img.naturalHeight / 48
  c.drawImage(
    img,
    cw * (Math.floor(t) % 8),
    (clip * 4 + dir) * ch,
    cw,
    ch,
    Math.round(x - w / 2),
    Math.round(y - (w * 5) / 6),
    w,
    Math.round((w * 5) / 6),
  )
}
function treat(c, x, y, ball = false) {
  rect(c, '#70351f', x - 6, y - 5, 12, 10)
  rect(c, ball ? '#ff5636' : '#ffae32', x - 5, y - 6, 10, 10)
  rect(c, ball ? '#ffffff' : '#ffef93', x - 5, y - 2, 10, 3)
  rect(c, '#fff7c5', x - 3, y - 5, 3, 3)
}
function hedge(c, x, y) {
  rect(c, '#155143', x - 13, y - 6, 26, 17)
  rect(c, '#268049', x - 11, y - 10, 22, 18)
  rect(c, '#8ccb4b', x - 8, y - 12, 14, 5)
  rect(c, '#56ac37', x - 10, y - 7, 8, 6)
  rect(c, '#ffd456', x + 5, y - 4, 4, 4)
}
export function drawRound(c, g, img) {
  c.imageSmoothingEnabled = false
  if (g.id === 'snack') {
    for (let i = 0; i < 60; i++) {
      const x = (i % 10) * 32,
        y = Math.floor(i / 10) * 32
      rect(c, (i + Math.floor(i / 10)) % 2 ? '#87bf53' : '#80b54d', x, y, 32, 32)
      rect(c, '#6b9e4a', x + 6, y + 7, 4, 3)
      if (walls.has(i)) hedge(c, x + 16, y + 16)
      if (g.food.has(i)) treat(c, x + 16, y + 16)
    }
    const t = g.step / g.duration || 0,
      x = ((g.from % 10) * t + (g.cell % 10) * (1 - t)) * 32 + 16,
      y = (Math.floor(g.from / 10) * t + Math.floor(g.cell / 10) * (1 - t)) * 32 + 30
    const clip =
      g.status === 'ready'
        ? 8
        : g.elapsed < 0.45
          ? 9
          : g.step > 0
            ? g.run
              ? 2
              : 1
            : g.elapsed < g.eating
              ? 6
              : 0
    drawPet(c, img, clip, g.dir, g.step > 0 ? (1 - t) * 8 : g.elapsed * 14, x, y, 35)
  } else {
    rect(c, '#72c6ea', 0, 0, 320, 192)
    rect(c, '#fff2a3', 244, 18, 30, 30)
    for (let i = 0; i < 5; i++) {
      const x = ((i * 91 + 455 - ((g.distance * 0.12) % 455)) % 455) - 64
      rect(c, '#cef1ee', x, 33, 54, 9)
      rect(c, '#cef1ee', x + 9, 25, 25, 12)
    }
    for (let x = 0; x < 320; x += 4) {
      const y = 76 + Math.floor(Math.sin((x + g.distance * 0.25) / 31) * 7) * 3
      rect(c, '#3c9888', x, y, 4, 155 - y)
      rect(c, '#58ad53', x, 110 + Math.round(Math.sin((x + g.distance * 0.53) / 24) * 11), 4, 52)
    }
    for (let i = 0; i < 6; i++)
      hedge(c, ((i * 72 + 432 - ((g.distance * 0.6) % 432)) % 432) - 25, 133)
    rect(c, '#9dd851', 0, 150, 320, 42)
    rect(c, '#d5e875', 0, 152, 320, 5)
    rect(c, '#ae6947', 0, 162, 320, 30)
    for (let i = 0; i < 16; i++)
      rect(c, '#db9057', ((i * 25 + 400 - (g.distance % 400)) % 400) - 19, 166 + (i % 3) * 8, 15, 4)
    for (const o of g.objects) {
      if (o.kind !== 'rock') {
        treat(c, o.x, 152 - o.h, o.kind === 'ball')
        continue
      }
      rect(c, '#30374b', o.x - 10, 139, 20, 15)
      rect(c, '#65708a', o.x - 7, 134, 15, 15)
      rect(c, '#bac3c9', o.x - 5, 134, 10, 4)
    }
    rect(c, '#497737', 34, 151, 39, 4)
    drawPet(
      c,
      img,
      g.status === 'ready' ? 0 : 2,
      3,
      g.y > 0 ? (g.vy > 0 ? 1 : 5) : g.distance / 9,
      55,
      157 - g.y,
      62,
    )
  }
}
