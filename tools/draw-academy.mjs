// Rebuild the animated transparent sprites with node tools/draw-academy.mjs.
import { writeSheet } from './sprite-sheet.mjs'
const grid = (size) => Array.from({ length: size }, () => Array(size).fill(null))
const tau = 2 * Math.PI
const sea = [
  '141252',
  '171c72',
  '192990',
  '1e40b5',
  '1e65e6',
  '1a94ff',
  '25c9ff',
  '5bf4ff',
  'c0feff',
  'ffffff',
]
const heat = ['ca3007', 'f36009', 'ff9712', 'ffde27', 'fff883', 'fffdde']
const ring = (x, y, r) => Math.abs(Math.hypot(x, y) - r)

writeSheet('altar', 56, 56, 12, 1, (_, f) => {
  const pixels = grid(56)
  const t = (f * tau) / 12
  for (let j = 0; j < 56; j++)
    for (let i = 0; i < 56; i++) {
      const x = i - 27.5,
        y = j - 27.5
      const r = Math.hypot(x, y)
      if (r > 27.6) continue
      const angle = Math.atan2(y, x)
      const ripple = Math.sin(angle * 5 + t + r * 0.46) + 0.6 * Math.cos(x * 0.49 - y * 0.2 - t)
      let v = 1.4 + ripple * 0.57 + 6 * (r / 27) ** 5 + Math.max(0, y / 24) ** 3 * 2.4
      if (r > 26.4) v = 8 + 0.8 * Math.cos(4 * angle + t)
      if (ring(x, y, 22 + Math.sin(angle * 4 + t)) < 0.56) v += 1.7
      if (Math.hypot(x + 11, y + 16) < 2.6 || Math.hypot(x + 6, y + 19) < 1.3) v = 9
      if (Math.abs(y + 15 + x * 0.55) < 1.7 && x < -6 && x > -18) v += 3
      // Three inset, beveled gems linked by a fork of light.
      if (
        (Math.abs(x) < 1.2 && y >= -4 && y <= 2) ||
        (Math.abs(y - 1 - Math.abs(x) * 0.66) < 1.35 && Math.abs(x) < 9)
      )
        v = 8
      for (const [gx, gy] of [
        [0, -8],
        [-10, 8],
        [10, 8],
      ]) {
        const d = Math.hypot(x - gx, y - gy)
        if (d < 5.2) v = d > 3 ? (y > gy ? 6 : 8) : d < 1.55 ? 4 : 1
      }
      pixels[j][i] = sea[Math.max(0, Math.min(9, Math.floor(v)))]
    }
  for (let k = 0; k < 20; k++) {
    const a = k * 2.399 + t * (k % 2 ? 1 : -1),
      r = 14 + (k % 12)
    const x = Math.round(27 + r * Math.cos(a)),
      y = Math.round(27 + r * Math.sin(a))
    pixels[y][x] = 'efffff'
    if (k % 5 === 0) {
      pixels[y - 1][x] = pixels[y + 1][x] = pixels[y][x + 1] = pixels[y][x - 1] = '6aeeff'
    }
  }
  return pixels
})

writeSheet('hearth', 28, 28, 10, 1, (_, f) => {
  const pixels = grid(28)
  const t = (f * tau) / 10
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      let intensity = 0
      for (const [center, h, w] of [
        [5, 13, 4],
        [10, 18, 5],
        [15, 23, 5],
        [21, 15, 4],
        [18, 12, 6],
      ]) {
        const z = (26 - y) / (h + 3 * Math.sin(t + center))
        const drift = Math.sin(6 * z + t + center) * 2 * z
        const width = w * (1 - z * 0.88)
        if (z >= 0 && z < 1)
          intensity = Math.max(
            intensity,
            (1 - ((x - center - drift) / width) ** 2) * (1 - z * 0.6) + 0.08 * Math.cos(t + x),
          )
      }
      if (intensity > 0.08) pixels[y][x] = heat[Math.min(5, Math.floor(intensity * 6))]
    }
  for (let i = 0; i < 6; i++)
    pixels[1 + ((i * 3 + 20 - 2 * f) % 20)][4 + ((7 * i + Math.floor(f / 2)) % 20)] = 'ffd337'
  return pixels
})

// The three rows are idle, wave and speech.
const palette = {
  k: '22152a',
  h: '826364',
  g: 'bda193',
  w: 'ffe5bb',
  W: 'fffce2',
  s: 'f7aa6b',
  t: 'ba5a39',
  b: '313869',
  B: '5366af',
  y: 'ffc340',
  a: '58e7f1',
  r: '792836',
}
const elder = [
  '        kkkkkkkk        ',
  '      kkggwwwwggkk      ',
  '     kgwwWWWWWWwwgk     ',
  '    kgwWWWWWwwWWwwgk    ',
  '   kgwWWwwggssgwwWwgk   ',
  '   kgwwggssssssggwwgk   ',
  '  kgwwgssssssssssgwwgk  ',
  '  kgwgstttssssstttgwgk  ',
  '  kwwsWWWwgssgwWWWswWk  ',
  '  kgwsssssssssssssswgk  ',
  '  kggsskksssssskkssggk  ',
  '  ksgsskksssssskkssgsk  ',
  '  ktssttsstsstssttsstk  ',
  '   khgssggtsssggssghk   ',
  '   kgwgWWWwggwWWWgwgk   ',
  '   khwWwggkkkkggwWwhk   ',
  '  kbbgwgwwwggwwwgwgbbk  ',
  ' kBBygwwWWWWWWWWwwgyBBk ',
  ' kBbybgwwWWWwWWwwgbybBk ',
  ' kbbbybgwwWwwWwwgbybbbk ',
  ' kgyybbbgwwwwwwgbbbyygk ',
  ' kttssbbbgwwwwgbbbssttk ',
  ' ksssskbbbgwwgbbbkssss k',
  '  kkkkbbbyyaayybbbkkkk  ',
]
writeSheet('mentor', 24, 24, 8, 3, (row, f) => {
  const pixels = grid(24)
  elder.forEach((line, y) =>
    [...line].forEach((p, x) => {
      if (!row && f === 6 && y === 10 && p === 'k' && x > 5 && x < 18) p = 's'
      if (row === 2 && f % 2 && y === 16 && x >= 10 && x < 14) p = 'r'
      pixels[y][x] = palette[p]
    }),
  )
  if (row === 1) {
    const offset = [0, 1, 2, 1, 0, 1, 2, 1][f]
    ;[' kk ', 'kssk', 'kssk', 'kttk', 'kyyk', 'kBBk', 'kbbk', 'kbbk'].forEach((line, y) =>
      [...line].forEach((p, x) => {
        if (p !== ' ') pixels[13 + y + offset][x] = palette[p]
      }),
    )
  }
  return pixels
})
