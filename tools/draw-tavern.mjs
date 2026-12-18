// Regenerate the tavern's transparent, pixel-aligned illustrations with
// node tools/draw-tavern.mjs. Each scene sits on the same counter baseline.
import { writeSheet } from './sprite-sheet.mjs'

const ink = '230e20',
  shade = '481a22',
  brown = '723025',
  oak = 'a4481d',
  caramel = 'd5681c',
  amber = 'f59a29',
  honey = 'ffcc47',
  straw = 'ffe593',
  cream = 'fff2bc',
  white = 'fffdf0',
  red = 'cd3024',
  scarlet = 'ff5c2e',
  green = '5cab38',
  leaf = 'bde941',
  iron = '302438',
  slate = '51425a',
  steel = '90718a',
  rim = 'e4b697'

writeSheet('tavern-goods', 80, 48, 7, 1, (_, index) => {
  const pixels = Array.from({ length: 48 }, () => Array(80).fill(null))
  const block = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) pixels[j][i] = c
  }
  const dot = (x, y, c) => block(x, y, 1, 1, c)
  const line = (x, y, u, v, c, w = 1) => {
    const length = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= length; i++)
      block(Math.round(x + (i * (u - x)) / length), Math.round(y + (i * (v - y)) / length), w, w, c)
  }
  function oval(x, y, rx, ry, c) {
    for (let j = -ry; j <= ry; j++) {
      const d = Math.floor((rx + 0.3) * Math.sqrt(1 - (j / (ry + 0.4)) ** 2))
      block(x - d, y + j, 2 * d + 1, 1, c)
    }
  }
  function sprig(x, y, s = 1) {
    line(x, y, x + s * 7, y - 5, ink, 2)
    for (let i = 0; i < 3; i++) {
      const u = x + s * i * 3,
        v = y - i * 2
      line(u, v, u + s, v - 4, '244229', 3)
      line(u, v, u + s, v - 3, green, 2)
      line(u + 2 * s, v, u + 5 * s, v - 1, green, 2)
      dot(u + s, v - 3, leaf)
      dot(u + 4 * s, v - 1, leaf)
    }
    line(x, y, x + s * 7, y - 5, leaf)
  }
  function plate() {
    for (const [y, w, h, c] of [
      [40, 30, 5, ink],
      [39, 29, 5, brown],
      [38, 29, 5, caramel],
      [37, 30, 5, ink],
      [37, 29, 5, amber],
      [37, 27, 4, oak],
      [36, 25, 4, brown],
    ])
      oval(40, y, w, h, c)
    for (let i = 19; i < 63; i += 4) dot(i, 43, i % 3 ? amber : brown)
  }
  function mushroom(x, y, r) {
    block(x - 2, y, 6, 6, shade)
    block(x - 1, y, 4, 5, rim)
    block(x, y, 2, 5, cream)
    oval(x, y, r + 1, 3, shade)
    oval(x, y - 1, r, 3, oak)
    oval(x - 1, y - 2, r - 1, 2, caramel)
    line(x - r + 1, y - 2, x - 1, y - 4, straw)
    block(x - r + 1, y + 1, 2 * r - 1, 1, brown)
    for (let i = x - r + 2; i < x + r; i += 2) dot(i, y + 1, amber)
  }
  function stew() {
    oval(40, 41, 23, 3, ink)
    for (const x of [11, 61]) {
      oval(x + 4, 29, 6, 6, ink)
      oval(x + 4, 28, 5, 5, steel)
      oval(x + 4, 29, 5, 4, slate)
      oval(x + 4, 29, 3, 3, ink)
    }
    oval(40, 27, 23, 16, ink)
    oval(40, 27, 22, 15, iron)
    oval(37, 26, 19, 15, slate)
    oval(40, 24, 18, 16, iron)
    for (const [x, y, w, c] of [
      [19, 27, 2, rim],
      [22, 30, 1, steel],
      [24, 33, 1, steel],
      [57, 29, 2, slate],
      [60, 26, 1, steel],
    ])
      line(x, y, x + 1, y + 4, c, w)
    oval(40, 23, 24, 9, ink)
    oval(40, 22, 23, 9, steel)
    oval(40, 21, 22, 9, rim)
    oval(40, 21, 21, 8, shade)
    oval(40, 22, 20, 7, oak)
    oval(40, 23, 19, 6, caramel)
    oval(41, 24, 17, 4, amber)
    line(21, 26, 26, 28, white)
    line(32, 30, 43, 30, straw)
    sprig(41, 21)
    mushroom(32, 18, 6)
    mushroom(49, 20, 5)
    mushroom(39, 23, 4)
    for (const [x, y] of [
      [27, 22],
      [53, 23],
      [45, 25],
      [34, 25],
      [49, 26],
      [31, 22],
    ]) {
      block(x, y, 3, 2, red)
      block(x, y, 2, 1, scarlet)
    }
    for (const [x, y] of [
      [24, 21],
      [29, 25],
      [35, 22],
      [41, 18],
      [52, 25],
      [46, 23],
      [39, 26],
      [56, 21],
    ]) {
      block(x, y, 2, 2, green)
      dot(x, y, leaf)
    }
    sprig(15, 40, -1)
    mushroom(64, 36, 4)
    mushroom(70, 39, 3)
  }
  function bread() {
    plate()
    for (const offset of [0, 4]) {
      line(26, 39, 6, 23 + offset, oak, 2)
      for (let i = 0; i < 5; i++) {
        const x = 6 + 3 * i,
          y = 22 + 2 * i + offset
        line(x, y, x + 2, y + 1, i % 2 ? amber : honey, 2)
        line(x + 2, y, x + 2, y - 3, straw)
      }
    }
    oval(36, 30, 22, 10, ink)
    oval(36, 28, 21, 11, brown)
    oval(36, 26, 21, 11, oak)
    oval(36, 24, 20, 11, caramel)
    oval(35, 23, 19, 11, amber)
    oval(34, 21, 16, 9, honey)
    for (const x of [24, 34, 44]) {
      const y = x === 34 ? 12 : 14
      line(x + 1, y - 1, x + 6, y + 4, brown, 3)
      block(x + 6, y + 6, 3, 3, brown)
      line(x, y, x + 5, y + 5, cream, 3)
      line(x - 1, y + 3, x + 6, y + 9, caramel, 2)
      line(x + 1, y, x + 4, y + 3, white)
    }
    for (let i = 0; i < 21; i++) {
      const x = 19 + ((i * 13) % 32),
        y = 25 + ((i * 7) % 8)
      line(x, y, x + 1, y - 1, i % 3 ? straw : caramel)
    }
    line(16, 26, 21, 18, straw)
    line(23, 35, 39, 36, caramel)
    oval(60, 34, 9, 7, ink)
    oval(60, 34, 8, 6, oak)
    oval(59, 33, 7, 5, caramel)
    block(53, 24, 15, 6, ink)
    block(54, 25, 13, 4, brown)
    line(61, 26, 69, 16, shade, 3)
    line(61, 26, 69, 16, amber)
    oval(69, 16, 4, 3, oak)
    for (let i = 0; i < 3; i++) line(66 + i * 2, 14, 68 + i * 2, 17, honey)
    block(54, 26, 13, 3, honey)
    block(56, 28, 3, 6, honey)
    block(57, 28, 1, 4, cream)
    block(62, 28, 2, 3, honey)
    line(55, 26, 62, 26, cream)
    for (const [x, y] of [
      [13, 38],
      [21, 39],
      [27, 41],
      [55, 42],
      [50, 40],
    ])
      block(x, y, 2, 1, honey)
  }
  function cider() {
    oval(40, 41, 22, 3, ink)
    oval(54, 25, 11, 12, ink)
    oval(54, 25, 10, 10, amber)
    oval(54, 25, 9, 10, oak)
    oval(54, 25, 7, 8, ink)
    oval(54, 25, 6, 7, null)
    line(59, 16, 63, 20, straw)
    block(22, 12, 31, 27, ink)
    oval(37, 38, 15, 4, ink)
    block(23, 13, 29, 25, brown)
    oval(37, 37, 14, 4, brown)
    for (let j = 0; j < 5; j++) {
      const x = 24 + j * 5
      block(x, 17, 4, 22, [caramel, amber, caramel, oak, brown][j])
      line(x, 19, x, 36, j < 3 ? honey : caramel)
      block(x + 2, 21 + j, 1, 6, oak)
    }
    for (const y of [16, 33]) {
      oval(37, y + 3, 16, 4, ink)
      block(21, y, 33, 4, ink)
      oval(37, y + 2, 15, 4, oak)
      oval(37, y + 1, 15, 4, amber)
      block(22, y, 31, 3, honey)
      line(24, y + 2, 49, y + 2, caramel)
      for (const x of [26, 36, 47]) {
        block(x, y + 1, 2, 2, brown)
        dot(x, y + 1, cream)
      }
      line(29, y + 4, 38, y + 4, straw)
    }
    oval(37, 13, 16, 5, ink)
    oval(37, 13, 15, 4, honey)
    oval(37, 13, 14, 3, caramel)
    for (const [x, y, r] of [
      [24, 14, 4],
      [30, 12, 5],
      [36, 11, 5],
      [42, 12, 4],
      [47, 14, 4],
    ]) {
      oval(x, y, r, r - 1, straw)
      oval(x, y - 1, r - 1, r - 2, white)
    }
    block(26, 14, 4, 10, straw)
    block(26, 13, 3, 9, white)
    block(31, 14, 2, 5, white)
    for (const x of [10, 14]) {
      line(x, 40, x + 11, 32, shade, 3)
      line(x, 40, x + 11, 32, caramel)
    }
    oval(59, 36, 8, 7, ink)
    oval(59, 36, 7, 6, '972037')
    oval(58, 35, 6, 5, red)
    oval(56, 34, 3, 3, scarlet)
    block(55, 32, 2, 2, cream)
    line(59, 31, 61, 26, shade, 2)
    line(60, 29, 66, 26, green, 2)
    line(61, 28, 65, 26, leaf)
  }
  function flame(x, y, h) {
    for (const [scale, c] of [
      [1, red],
      [0.8, scarlet],
      [0.65, amber],
      [0.42, honey],
      [0.23, white],
    ]) {
      const height = Math.round(h * scale)
      for (let i = 0; i < height; i++) {
        const t = i / height,
          r = Math.floor((1 - t) * h * 0.21 * scale)
        block(x - r + Math.round(Math.sin(8 * t) * t * 2), y - i, 1 + 2 * r, 1, c)
      }
    }
  }
  function hearth() {
    block(13, 12, 54, 32, ink)
    block(12, 7, 56, 8, ink)
    block(13, 8, 54, 5, brown)
    block(13, 8, 54, 2, caramel)
    block(15, 8, 45, 1, straw)
    for (let j = 0; j < 5; j++) {
      for (let x = 15 - (j % 2) * 5; x < 64; x += 10) {
        const left = Math.max(x, 15),
          right = Math.min(x + 9, 65)
        block(left, 15 + j * 5, right - left, 4, slate)
        block(left, 15 + j * 5, right - left, 1, steel)
      }
    }
    oval(40, 31, 20, 16, ink)
    block(20, 31, 41, 10, ink)
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * i) / 10,
        x = 40 - Math.round(18 * Math.cos(a)),
        y = 32 - Math.round(15 * Math.sin(a))
      block(x - 3, y - 3, 6, 6, iron)
      block(x - 2, y - 2, 5, 5, brown)
      block(x - 2, y - 2, 4, 4, oak)
      block(x - 2, y - 2, 4, 1, rim)
    }
    for (const x of [19, 56]) block(x, 34, 6, 6, oak)
    oval(40, 34, 15, 7, shade)
    oval(40, 35, 13, 6, oak)
    for (const [x, h] of [
      [32, 11],
      [45, 12],
      [40, 18],
      [36, 14],
      [49, 8],
    ])
      flame(x, 38, h)
    for (const x of [31, 39, 47]) {
      line(x - 3, 39, x + 4, 36, ink, 4)
      line(x - 2, 39, x + 4, 36, brown, 2)
      line(x - 2, 39, x + 4, 36, amber)
    }
    block(10, 40, 60, 5, ink)
    block(11, 41, 58, 2, oak)
    block(24, 41, 32, 1, amber)
    for (const x of [18, 59]) {
      block(x, 4, 3, 4, cream)
      block(x + 1, 1, 1, 3, honey)
      dot(x + 1, 2, white)
    }
  }
  function potion(type) {
    const [dark, mid, main, bright, shine] = [
      ['660f42', 'b31141', 'ed2441', 'ff6c70', 'ffbba3'],
      ['142675', '1557c6', '0d9ff5', '36dff9', 'c2ffff'],
      ['85202b', 'd1381e', 'ff711a', 'ffb317', 'fff875'],
    ][type]
    const radius = [14, 13, 12][type]
    oval(40, 42, 17, 2, ink)
    const widths = [
      5, 5, 5, 6, 7, 10, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 13, 13, 12, 11, 10, 8, 6,
    ]
    for (let j = 0; j < widths.length; j++) {
      const r = Math.min(radius, widths[j]),
        y = 18 + j
      block(39 - r, y, 2 * r + 3, 1, ink)
      block(40 - r, y, 2 * r + 1, 1, steel)
      block(40 - r, y, 2 * r - 2, 1, 'b4cded')
      block(42 - r, y, 2 * r - 4, 1, y < 26 ? slate : dark)
      if (y >= 26 && j < 23) {
        block(42 - r, y, 2 * r - 5, 1, mid)
        if (j < 21) block(43 - r, y, 2 * r - 8, 1, main)
        if (j < 19) block(44 - r, y, 2 * r - 11, 1, bright)
      }
    }
    block(33, 10, 15, 10, ink)
    block(34, 10, 13, 10, steel)
    block(35, 10, 10, 9, iron)
    block(35, 10, 2, 10, 'ceebff')
    block(33, 5, 15, 8, ink)
    block(34, 6, 13, 6, oak)
    block(35, 6, 7, 6, caramel)
    block(34, 6, 13, 2, amber)
    block(36, 6, 6, 1, straw)
    block(32, 11, 17, 5, ink)
    block(33, 12, 15, 3, steel)
    block(33, 12, 12, 2, 'badeff')
    block(34, 12, 4, 2, white)
    block(33, 17, 15, 3, oak)
    block(33, 17, 14, 2, honey)
    block(35, 17, 4, 1, white)
    oval(40, 27, radius - 2, 2, bright)
    line(35, 26, 42, 26, shine)
    line(42 - radius, 28, 46 - radius, 23, white, 2)
    block(42 - radius, 31, 2, 3, cream)
    line(40 + radius - 4, 34, 40 + radius - 3, 31, shine)
    line(36, 41, 43, 41, 'deecff')
    if (type === 0) {
      for (const x of [37, 42]) block(x, 30, 4, 3, white)
      for (let i = 0; i < 4; i++) block(37 + i, 33 + i, 8 - 2 * i, 1, white)
    } else if (type === 1) {
      line(41, 29, 37, 33, white, 2)
      line(37, 33, 42, 33, white, 2)
      line(42, 33, 38, 37, white, 2)
    } else flame(40, 37, 9)
    for (const [x, y] of [
      [20, 22],
      [57, 11],
      [61, 29],
      [24, 10],
    ]) {
      block(x - 1, y, 3, 1, bright)
      block(x, y - 2, 1, 5, bright)
      dot(x, y, white)
    }
    sprig(25, 42, -1)
    sprig(55, 42, 1)
    for (const x of [16, 21, 61]) {
      oval(x, 41, 2, 2, mid)
      block(x - 1, 40, 2, 1, shine)
    }
  }
  if (index < 4) [stew, bread, cider, hearth][index]()
  else potion(index - 4)
  return pixels
})
