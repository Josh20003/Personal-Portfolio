// Paint only the area occupied by the old baked-in sails. The original stone
// tower, door, footpath and ground shadow remain in the landscape below it.
import { writeSheet } from './sprite-sheet.mjs'
const pixels = Array.from({ length: 130 }, () => Array(132).fill(null))
let seed = 43
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function dot(x, y, color) {
  if (pixels[y]?.[x] !== undefined) pixels[y][x] = color
}
function rect(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, c)
}
function disc(x, y, r, c) {
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) dot(x + i, y + j, c)
}
// Small, layered leaf clusters surround the roof, with light from upper left.
const leaves = ['102624', '123e28', '0c6632', '229831', '70c92a', 'b7e633', 'e4f354']
function bush(x, y, r) {
  disc(x, y, r, '153023')
  const clumps = []
  for (let i = 0; i < 75; i++) {
    const dx = Math.round((random() * 2 - 1) * r),
      dy = Math.round((random() * 2 - 1) * r)
    if (dx * dx + dy * dy < r * r * 0.87)
      clumps.push([
        x + dx,
        y + dy,
        Math.max(1, Math.min(4, Math.round(2.8 - (1.8 * (dy + dx * 0.42)) / r + random() - 0.4))),
      ])
  }
  clumps.sort((a, b) => a[2] - b[2])
  for (const [u, v, l] of clumps) {
    disc(u, v, 5, leaves[l - 1])
    disc(u - 1, v - 1, 4, leaves[l])
    disc(u - 2, v - 2, 2, leaves[l + 1])
    rect(u - 1, v - 4, 2, 2, leaves[l + 2])
  }
}
bush(31, 38, 23)
bush(99, 36, 24)
bush(47, 48, 21)
bush(82, 46, 21)
bush(30, 96, 22)
bush(100, 96, 23)
const brick = ['a68b80', 'f9ead2', 'faefe4', 'fbe8d8', 'ecd5c3', 'd0b2a6', 'b48f86']
// Stonework rejoins the original tower at the window sill.
for (let y = 82; y <= 110; y++) {
  const radius = 25 + Math.round((y - 82) / 5)
  for (let x = -radius; x <= radius; x++) {
    const row = y - Math.floor((x * x) / 165)
    const seam = row % 6 === 0 || (x + Math.floor(row / 6) * 7) % 14 === 0
    let c =
      brick[
        Math.min(6, Math.max(1, Math.floor(((x + radius) * 6) / (radius * 2) + random() * 0.65)))
      ]
    if (seam) c = 'b59386'
    if (Math.abs(x) >= radius - 1) c = '532f30'
    dot(69 + x, y, c)
  }
}
for (const x of [49, 69, 90]) {
  const y = x === 69 ? 98 : 104
  rect(x - 3, y - 4, 7, 10, '69351d')
  rect(x - 2, y - 3, 5, 8, '301f29')
  rect(x - 1, y - 2, 2, 3, 'f9c276')
  rect(x - 1, y + 2, 3, 1, 'd28c45')
}
const reds = ['522023', '712116', '9f2b13', 'c94215', 'e65618', 'ff8d26', 'ffb336']
for (let y = 31; y <= 88; y++) {
  const span = Math.min(42, Math.floor((y - 31) * 0.92) + 2)
  for (let x = -span; x <= span; x++) {
    const row = y - Math.floor((x * x) / 190)
    const light = Math.floor(3.7 - x / 30 + random() * 1.75)
    let c = reds[light]
    if (row % 5 === 0 || (x + Math.floor(row / 5) * 4) % 9 === 0) c = reds[light - 2]
    if (Math.abs(x) >= span - 2 || row > 84) c = '4c211c'
    if (row < 84) dot(68 + x, y, c)
  }
}
for (let x = -42; x <= 42; x++) {
  const y = 83 - Math.floor((x * x) / 190)
  rect(x + 68, y, 1, 4, '461d18')
  rect(x + 68, y, 1, 1, 'ae5525')
}
rect(66, 28, 4, 9, '44201e')
rect(67, 28, 2, 7, 'edb452')
writeSheet('mill-base', 132, 130, 1, 1, () => pixels)
