// Extra space for tools keeps the original 24 × 36 character and foot pivot intact.
import { writeSheet } from './sprite-sheet.mjs'
import { clips } from '../src/world/farm.js'
const ink = '1a1022',
  wood = '95421a',
  gold = 'ffc14a',
  light = 'ffefac',
  coat = '285692',
  skin = 'eca76e'
export function drawFarmer(paint) {
  writeSheet('pip-work', 48, 44, 8, clips.length * 4, (row, i) => {
    const task = clips[Math.floor(row / 4)],
      dir = row % 4,
      side = dir >= 2,
      back = dir === 1
    const carry = task === 'CARRYING_HAY',
      lift = task === 'COLLECTING',
      drop = task === 'STORING_HAY'
    const cut = task === 'HARVESTING',
      water = task === 'WATERING',
      tools = task === 'TOOLS'
    const rest = task === 'RESTING',
      idle = task === 'IDLE',
      inspect = task === 'INSPECT_CROP'
    const walk = carry && i < 4 ? i + 2 : 0
    const bend = carry
      ? i === 1 || i === 3
        ? -1
        : 0
      : cut
        ? [0, 1, 4, 5, 2, 1, 4, 5][i]
        : lift
          ? [4, 5, 5, 5, 4, 3, 1, 0][i]
          : drop
            ? [0, 0, 1, 2, 4, 5, 4, 2][i]
            : water
              ? [0, 1, 2, 2, 3, 2, 1, 0][i]
              : inspect || tools
                ? [0, 1, 2, 3, 3, 2, 1, 0][i]
                : rest
                  ? i < 4
                    ? 4
                    : 3
                  : i < 4
                    ? 0
                    : 1
    const pixels = Array.from({ length: 44 }, () => Array(48).fill(null))
    const body = paint('farmer', dir, rest ? 11 + (i % 2) : walk || Number(i === 5), null, {
      arms: !idle && !rest,
      bend,
      lean: Math.max(0, Math.min(2, Math.round(bend / 2))),
    })
    const rect = (x, y, w, h, color) => {
      for (let r = y; r < y + h; r++)
        for (let q = x; q < x + w; q++) {
          const col = dir === 2 ? 47 - q : q
          if (col >= 0 && col < 48 && r >= 0 && r < 44) pixels[r][col] = color
        }
    }
    const line = (x, y, u, v, c, width = 1) => {
      const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1)
      for (let j = 0; j <= n; j++)
        rect(Math.round(x + ((u - x) * j) / n), Math.round(y + ((v - y) * j) / n), width, width, c)
    }
    const bundle = (x, y) => {
      rect(x - 9, y - 4, 19, 9, ink)
      rect(x - 10, y - 3, 21, 7, wood)
      for (let k = -3; k <= 3; k++) {
        const span = 8 + ((k * k) % 3)
        rect(
          x - span,
          y + k,
          span * 2 + 1,
          1,
          [gold, 'd5781e', light, 'ef9727', 'fec03b', 'd5781e', 'bd601e'][k + 3],
        )
        rect(x + span, y + k, 2, 1, k % 2 ? gold : wood)
      }
      for (const n of [-5, 3]) {
        rect(x + n, y - 5, 3, 11, '55251d')
        rect(x + n, y - 4, 2, 8, '955236')
        rect(x + n, y - 4, 1, 3, 'f6d279')
      }
    }
    const arm = (s, x, y) => {
      const shoulder = 24 + (side ? 0 : s * 6),
        sy = 25 + bend,
        ex = Math.round((x + shoulder) / 2),
        ey = Math.max(y - 1, sy + 3)
      for (const [color, w, k] of [
        [ink, 6, -3],
        [coat, 4, -2],
      ]) {
        line(shoulder + k, sy + k, ex + k, ey + k, color, w)
        line(ex + k, ey + k, x + k, y + k, color, w)
      }
      line(shoulder - 1, sy - 2, ex - 1, ey - 2, '70aece', 2)
      rect(x - 2, y - 2, 5, 5, ink)
      rect(x - 1, y - 1, 3, 3, skin)
      rect(x - 1, y - 1, 2, 1, light)
    }
    const stamp = () =>
      body.forEach((line, y) =>
        line.forEach((color, x) => {
          if (color) pixels[8 + y][12 + x] = color
        }),
      )
    if (!back) stamp()
    if (!idle && !rest) {
      if (carry || lift || drop) {
        const n = carry ? 7 : lift ? i : 7 - i
        const x = side ? 35 - Math.floor(n / 3) : 24
        const y = carry ? 30 + bend : 39 - Math.round(n * 1.3)
        if (n > 0) bundle(x, y)
        if (!side) arm(-1, x - 7, y + 1)
        arm(1, side ? x - 4 : x + 7, y + 1)
      } else {
        if (!side) arm(-1, 17, 30 + bend)
        const swing = i % 4
        const x = cut ? [29, 34, 36, 32][swing] : inspect ? 31 : 33
        const y = cut ? [24, 26, 32, 35][swing] : inspect ? (i < 2 || i > 5 ? 28 : 22) : 28 + bend
        if (cut || tools) {
          const k = tools ? (i < 4 ? 0 : 3) : swing
          const u = x + [3, 6, 6, 4][k],
            v = y + [-7, -4, 0, 3][k]
          if (!tools || i < 6) {
            line(x - 1, y, u, v, ink, 3)
            line(x, y, u, v, gold)
            const tipX = u + [7, 7, 3, -4][k],
              tipY = v + [0, 3, 3, 2][k]
            for (const [col, sz] of [
              [ink, 4],
              ['9ab2be', 3],
              ['edfcff', 1],
            ]) {
              line(u, v, tipX, tipY, col, sz)
              line(tipX, tipY, tipX + 1, tipY - 4, col, sz)
              line(tipX + 1, tipY - 4, tipX - 2, tipY - 6, col, sz)
            }
          }
        } else if (water) {
          const pour = i > 0 && i < 7
          rect(x - 2, y, 10, 9, ink)
          rect(x - 1, y, 8, 7, '447f9b')
          rect(x, y + 1, 2, 5, '8eecff')
          rect(x - 1, y, 8, 1, 'd1ffff')
          line(x + 5, y + 4, x + 11, y + (pour ? 2 : -3), ink, 3)
          line(x + 5, y + 4, x + 11, y + (pour ? 2 : -3), '9fe4f9', 2)
          if (pour)
            for (let j = 0; j < 4; j++)
              rect(x + 10 + j, y + 3 + ((i * 2 + j * 3) % 9), 1, 2, j % 2 ? '85f2ff' : 'c7ffff')
        }
        arm(1, x, y)
      }
    }
    if (back) stamp()
    return pixels
  })
}
