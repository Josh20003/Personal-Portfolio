// Original pixel art. Each cell has a fixed foot pivot (12, 34).
// Run with Node 22+ to regenerate the six RGBA atlases without an image editor.
import { writeSheet } from './sprite-sheet.mjs'
import { drawFarmer } from './draw-farm.mjs'
import { drawMerchant } from './draw-merchant.mjs'
const outfits = {
  josh: ['457236', '8eb94b', '64391e', 'b97638', 'ffbf8c'],
  farmer: ['285692', '70aece', '9a4220', 'ed9442', 'eca76e'],
  guard: ['465478', 'a7c7dd', '424359', '858da1', 'c6815c'],
  trader: ['763875', 'cb78a2', '413147', '846075', 'c88554'],
  scout: ['9c3224', 'ee6840', '982813', 'ed8130', 'ffbd85'],
  local: ['20777a', '61d6be', '502241', '8c4361', 'ffcf9a'],
}
const ink = '180f20',
  belt = '68361f',
  gold = 'ffcf52',
  sole = '342032',
  gray = '565567',
  white = 'fff2c2'
function paint(id, dir, frame, keys = null, work = null) {
  const [coat, light, hair, shine, skin] = outfits[id]
  const side = dir >= 2,
    back = dir === 1
  const run = frame >= 6 && frame <= 9
  const sitting = frame >= 11
  const interact = frame === 10 || frame === 12
  const swing = [0, 0, 1, 0, -1, 0, 1, 0, -1, 0, 0, 0, 0][frame]
  const passing = frame === 3 || frame === 5 || frame === 7 || frame === 9
  const bodyY = work?.bend ?? (sitting ? 4 : interact ? 2 : passing ? (run ? -2 : -1) : 0)
  const pixels = Array.from({ length: 36 }, () => Array(24).fill(null))
  function rect(x, y, w, h, c) {
    for (let b = y; b < y + h; b++)
      for (let a = x; a < x + w; a++) pixels[b][dir === 2 ? 23 - a : a] = c
  }
  const r = (x, y, w, h, c) =>
    rect(x + (work && side && y < 16 ? work.lean : 0), y + bodyY, w, h, c)
  function leg(sign) {
    if (sitting && side) {
      const x = sign === 1 ? 11 : 9
      rect(x, 27, 10, 4, sole)
      rect(x + 6, 29, 4, 5, ink)
      rect(x + 7, 32, 5, 2, belt)
      rect(x, 27, 8, 2, gray)
      return
    }
    const lift = passing && (frame === 3 || frame === 7) === sign > 0 ? (run ? 5 : 2) : 0
    const step = sign * swing
    const reach = side ? step * (run ? 6 : 4) : sign
    const x = 10 + (side ? 0 : sign * 2)
    const bottom = 33 - lift - (side ? 0 : step < 0 ? 3 : step > 0 ? 0 : 1)
    rect(x, 24 + bodyY, 4, 5, sole)
    rect(x + Math.round(reach / 2), 27 + bodyY, 4, 3, sign === 1 ? gray : '393847')
    rect(x + reach, bottom - 3, 4, 4, ink)
    rect(x + reach, bottom - 3, 4, 1, belt)
    rect(x + reach + (side ? 1 : 0), bottom - 1, side ? 5 : 4, 2, sole)
    rect(x + reach + (side ? 3 : 1), bottom - 1, 2, 1, '905039')
  }
  leg(-1)
  leg(1)
  if (id === 'scout' || id === 'guard') {
    r(side ? 4 : 5, 16, side ? 7 : 14, 10, '8f2430')
    r(side ? 3 : 5, 25, side ? 5 : 14, 2, 'e24831')
  }
  const arm = (s) => {
    if (work?.arms) return
    if (keys !== null) {
      // Back view at the keyboard. Alternate hands, with a short rest between taps.
      const x = s < 0 ? 1 : 19
      const press = keys === (s < 0 ? 0 : 2)
      const y = press ? 14 : 12
      r(x, y, 4, 6, coat)
      r(x, y, 4, 3, skin)
      r(x + 1, y, 2, 1, press ? gold : white)
      r(x, y + 3, 4, 1, light)
      r(x - s * 2, 16, 4, 4, coat)
      r(x - s * 2, 16, 4, 1, light)
      return
    }
    const delta = interact ? (side ? 6 : s * 2) : side ? -s * swing * (run ? 6 : 4) : s
    const x = side ? 10 : 10 + s * 6
    r(x, 16, 4, 5, coat)
    r(x, 16, 3, 2, light)
    r(x + Math.round(delta / 2), 19, 4, 4, coat)
    const y = interact ? 22 : side ? 21 - Math.abs(delta) / 2 : 21 + s * swing * (run ? 3 : 2)
    if (run || interact) r(x + Math.round(delta * 0.75), y - 1, 4, 3, coat)
    r(x + delta, y, 4, 4, ink)
    r(x + delta, y + 1, 3, 2, skin)
    r(x + delta, y, 3, 1, belt)
  }
  if (side) arm(-1)
  r(side ? 8 : 6, 15, side ? 8 : 12, 11, coat)
  r(side ? 8 : 6, 25, side ? 8 : 12, 1, '253037')
  r(side ? 13 : 7, 16, 2, 5, light)
  if (!side && !back) {
    r(9, 15, 6, 2, ink)
    r(10, 16, 4, 2, skin)
    r(11, 18, 2, 1, light)
    for (let i = 0; i < 7; i++) r(7 + i, 15 + i, 2, 2, i % 2 ? belt : '8c522b')
  }
  r(side ? 8 : 6, 22, side ? 8 : 12, 2, sole)
  if (!side) {
    r(11, 22, 3, 2, gold)
    r(12, 22, 1, 1, belt)
  }
  if (id === 'local') {
    r(6, 23, 12, 4, coat)
    r(5, 26, 14, 3, light)
    r(6, 28, 12, 1, white)
  }
  if (side || back || id === 'trader') {
    const bx = side ? 5 : 8
    r(bx, 17, side ? 5 : 8, id === 'trader' ? 9 : 7, sole)
    r(bx, 18, side ? 4 : 7, 5, belt)
    r(bx, 18, side ? 4 : 7, 2, 'ac6032')
    r(bx + 2, 20, 2, 1, gold)
  }
  if (!side) arm(-1)
  arm(1)
  // Layered hair, fringe and ears. Profiles have a separate nose, cheek and eye.
  r(6, 5, 12, 10, hair)
  r(5, 7, 14, 6, hair)
  r(8, 4, 8, 2, hair)
  if (!back) {
    const x = side ? 11 : 7
    r(x, 9, side ? 8 : 10, 6, skin)
    r(side ? 12 : 9, 15, side ? 6 : 6, 1, 'dd8451')
    r(side ? 9 : 6, 11, 2, 3, skin)
    if (side) r(18, 12, 2, 2, skin)
    for (const eye of side ? [16] : [8, 14]) {
      r(eye, 10, 2, 1, belt)
      r(eye, 12, 2, frame === 1 || (frame === 12 && !side) ? 1 : 2, ink)
      if (frame !== 1) r(eye, 11, 2, 1, ink)
      if (frame !== 1) r(eye, 11, 1, 1, white)
    }
    r(side ? 13 : 10, 14, 2, 1, 'd47a54')
    r(side ? 11 : 7, 8, side ? 7 : 5, 2, hair)
    r(side ? 12 : 8, 9, 2, 2, hair)
    if (!side) r(14, 8, 3, 1, hair)
  } else {
    r(7, 13, 10, 2, sole)
    r(10, 14, 5, 2, hair)
    r(5, 10, 2, 3, shine)
  }
  r(7, 6, 5, 1, shine)
  r(10, 5, 4, 1, shine)
  r(6, 7, 3, 1, shine)
  r(15, 6, 2, 1, shine)
  if (id === 'josh') {
    r(8, 4, 3, 1, hair)
    r(14, 4, 3, 1, hair)
    r(9, 6, 2, 1, 'e9a955')
    r(13, 7, 2, 1, shine)
    r(6, 9, 1, 2, shine)
  }
  if (id === 'farmer') {
    r(7, 4, 10, 4, gold)
    r(6, 6, 12, 2, 'bb6928')
    r(2, 8, 20, 2, 'd3892c')
    r(3, 8, 18, 1, white)
    r(9, 4, 4, 1, white)
  }
  if (id === 'guard') {
    r(8, 2, 5, 2, 'df3731')
    r(6, 3, 3, 2, 'be2021')
    r(11, 3, 2, 2, gold)
    r(6, 6, 12, 3, light)
    r(8, 5, 8, 3, light)
    r(5, 8, 14, 2, coat)
    r(side ? 15 : 11, 5, 2, 5, white)
    r(5, 9, 2, 5, light)
    if (back) r(6, 10, 12, 4, coat)
  }
  if (id === 'scout') {
    r(5, 8, 14, 1, 'ffb338')
    r(4, 9, 2, 6, 'c13a25')
    r(7, 16, 9, 2, 'f34e32')
  }
  if (id === 'trader') {
    r(5, 6, 14, 3, light)
    r(6, 5, 12, 2, coat)
    r(8, 3, 8, 3, coat)
    r(7, 7, 10, 1, gold)
    r(side ? 16 : 11, 6, 2, 3, white)
    if (!back) r(side ? 15 : 9, 14, side ? 4 : 6, 3, hair)
  }
  if (id === 'local') {
    r(4, 10, 2, 9, hair)
    r(4, 18, 2, 2, gold)
    if (!side) {
      r(18, 10, 2, 9, hair)
      r(18, 18, 2, 2, gold)
    }
    r(5, 7, 3, 3, 'ff8da8')
    r(6, 8, 1, 1, white)
  }
  // Front-facing seated pose. Knees project over the edge, with boots below.
  if (sitting && !side) {
    for (let y = 26; y < 36; y++) pixels[y].fill(null)
    rect(6, 25, 12, 4, coat)
    rect(7, 26, 10, 2, belt)
    rect(11, 26, 2, 2, gold)
    for (const x of [6, 13]) {
      const drop = frame === 12 && x === 13 ? 1 : 0
      rect(x, 28, 5, 4, sole)
      rect(x, 28, 5, 2, gray)
      rect(x + 1, 28, 3, 1, '9292aa')
      rect(x, 31 + drop, 5, 3, ink)
      rect(x, 31 + drop, 5, 1, belt)
      rect(x + 1, 32 + drop, 3, 1, 'b47a45')
      rect(x - 1, 24, 5, 3, coat)
      rect(x, 25, 4, 2, skin)
    }
  }
  return pixels.map((row, y) =>
    row.map(
      (c, x) =>
        c ||
        ([pixels[y - 1]?.[x], pixels[y + 1]?.[x], row[x - 1], row[x + 1]].some(Boolean)
          ? ink
          : null),
    ),
  )
}
if (process.argv.includes('--farm')) drawFarmer(paint)
else if (process.argv.includes('--merchant')) drawMerchant(paint)
else {
  for (const id of Object.keys(outfits)) {
    writeSheet(id, 24, 36, 11, 4, (dir, f) => paint(id, dir, f))
  }
  writeSheet('typing', 24, 36, 4, 1, (_, f) => paint('trader', 1, 0, f))
  const seats = Object.keys(outfits)
  writeSheet('seated', 24, 36, 2, seats.length * 2, (row, f) =>
    paint(seats[Math.floor(row / 2)], 2 + (row % 2), 11 + f),
  )
  writeSheet('bench', 24, 36, 2, seats.length, (row, f) => paint(seats[row], 0, 11 + f))
}
