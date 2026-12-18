// Pixel drawings, not photo cutouts. Anchor both sets of paws to row 37.
import { writeSheet } from './sprite-sheet.mjs'
import { clips, dogs, dogFrames } from '../src/data/dogs.js'
const W = 48,
  H = 40
const ink = '1f1820',
  black = '18161f',
  charcoal = '322832',
  slate = '4d4144',
  bark = '573424',
  sable = '875232',
  tan = 'bc7739',
  honey = 'e69c51',
  gold = 'ffd38c'
const snow = 'fff9ef',
  cream = 'f7e6ce',
  shade = 'dcbfa4',
  brown = '854721',
  toffee = 'b66b36',
  rose = 'f98291',
  white = 'ffffff'

function pose(id, clip, dir, f) {
  const big = id === 'georgy',
    side = dir >= 2,
    back = dir === 1
  const pixels = Array.from({ length: H }, () => Array(W).fill(null))
  function dot(x, y, c) {
    x = Math.round(x)
    y = Math.round(y)
    if (x > 0 && x < W - 1 && y > 0 && y < H - 1) pixels[y][dir === 2 ? W - 1 - x : x] = c
  }
  function oval(x, y, w, h, c) {
    for (let j = -h; j <= h; j++)
      for (let i = -w; i <= w; i++)
        if ((i * i) / (w * w) + (j * j) / (h * h) <= 1.08) dot(x + i, y + j, c)
  }
  function line(x, y, xx, yy, c, width = 0) {
    const n = Math.max(Math.abs(x - xx), Math.abs(y - yy), 1)
    for (let i = 0; i <= n; i++) {
      const a = x + ((xx - x) * i) / n,
        b = y + ((yy - y) * i) / n
      if (width) oval(a, b, width, width, c)
      else dot(a, b, c)
    }
  }
  const phase = [0, 1, 2, 1, 0, -1, -2, -1][f]
  const stride = [-2, -1, 0, 1, 2, 1, 0, -1]
  const running = clip === 'run' || clip === 'chase',
    walking = clip === 'walk',
    moving = running || walking
  const sit = clip === 'sit',
    asleep = clip === 'sleep',
    lying = asleep || clip === 'rest'
  const wake = clip === 'wake',
    bow = clip === 'stretch',
    eating = clip === 'eat',
    happy = clip === 'happy'
  const blink = asleep || (wake && f < 3) || (!moving && f === 6) || (happy && f < 4)
  const lift = moving ? (f % 4 === 2 ? -1 : 0) : f === 2 || f === 3 ? -1 : 0
  const bend = lying ? 1 : wake ? (7 - f) / 7 : bow ? [0, 0.4, 0.8, 1, 1, 0.8, 0.4, 0][f] : 0
  const h0 = big ? 21 : 26
  const front = Math.round(h0 + (32 - h0) * bend) + lift
  const rear = bow ? h0 - 2 : Math.round(h0 + (32 - h0) * (sit ? 1 : bend)) + lift
  const cx = side ? (big ? 31 : 29) : 24
  const look = clip === 'look' ? [0, 1, 2, 2, 0, -1, -2, -1][f] : 0
  const headY =
    Math.round((big ? 15 : 20) + (big ? 13 : 8) * bend + (eating ? 7 + Math.abs(phase) : 0)) +
    (sit ? -1 : 0) +
    lift
  const wag = asleep ? 0 : happy || moving ? phase * 2 : phase
  const fur = big ? tan : cream
  function tail() {
    if (big) {
      const x = side ? 12 : back ? 24 : 29,
        y = rear - 2
      const tip = side ? 3 : back ? 33 + wag : 35 + wag
      const ty = y + (lying ? 5 : happy ? -7 : side ? -4 : 3) + wag
      line(x, y, side ? 7 : 31, y - 2, bark, 2)
      line(side ? 7 : 31, y - 2, tip, ty, charcoal, 1)
      line(x, y - 1, side ? 7 : 31, y - 3, tan)
      dot(tip, ty - 1, black)
    } else {
      const x = (side ? 10 : back ? 27 : 33) + Math.round(wag / 2),
        y = rear - (lying ? 4 : 7)
      line(side ? 14 : 28, rear, x, y, shade, 3)
      oval(x, y, 6, 5, cream)
      oval(x - 1, y - 2, 4, 4, snow)
      oval(x + 3, y - 3, 3, 3, snow)
      oval(x + 1, y + 2, 3, 2, shade)
      line(x - 3, y + 1, x, y + 2, white, 1)
    }
  }
  if (!back) tail()
  function leg(fore, near) {
    const index = (f + (near ? 0 : 4) + (fore ? 0 : running ? 3 : 4)) % 8
    const step = moving ? stride[index] : 0
    const pawLift = moving && index > 4 ? (index === 6 ? (running ? 5 : 3) : 2) : 0
    const x = side ? (fore ? 29 : 14) + (near ? 1 : -2) : cx + (near ? 1 : -1) * (fore ? 3 : 5)
    const y = fore ? front : rear
    let foot = x + (side ? step * (running ? 3 : 2) : 0)
    const end = 37 - pawLift - (side ? (near ? 0 : 2) : fore === back ? 2 : 0)
    if (bow && fore && side) foot += Math.round(7 * bend)
    if (lying && side) foot += fore ? 7 : 2
    const c = big ? (near ? honey : tan) : near ? snow : shade
    if (!fore) oval(x, y + 3, big ? 3 : 5, 4, near ? fur : big ? sable : shade)
    const knee = x + (side ? (fore ? -1 : 2) + step : 0)
    const ankleY = Math.max(y + 2, end - 4)
    line(x, y + 1, knee, ankleY, big ? (near ? tan : sable) : shade, 2)
    line(knee, ankleY, foot, end - 1, c, big ? 1 : 2)
    oval(foot + (side ? 1 : 0), end - 1, 2, 1, c)
    dot(foot + (side ? 2 : 0), end, big ? bark : shade)
    if (!side && moving && step < 0) line(x - 1, end - 2, x + 1, end - 2, big ? bark : shade)
  }
  if (side) {
    leg(false, false)
    leg(true, false)
  } else {
    leg(!back, false)
    leg(!back, true)
  }
  if (side) {
    line(14, rear, 29, front, big ? sable : shade, 5)
    oval(16, rear, 7, 6, fur)
    oval(28, front, 7, 7, fur)
    line(14, rear - 3, 28, front - 3, big ? bark : snow, 3)
    if (big) {
      line(17, rear - 5, 29, front - 4, charcoal, 1)
      line(17, rear - 1, 26, front - 2, sable, 2)
      oval(29, front, 4, 6, tan)
      line(32, front - 1, 31, front + 4, gold)
    } else {
      oval(16, rear - 2, 4, 4, toffee)
      oval(18, rear - 4, 3, 2, brown)
      oval(27, front - 3, 4, 4, toffee)
      oval(21, front + 2, 4, 3, snow)
      oval(12, rear + 2, 3, 3, snow)
    }
    leg(false, true)
    leg(true, true)
  } else {
    oval(24, Math.round((front + rear) / 2), big ? 7 : 10, big ? 8 : 8, fur)
    if (sit || lying) for (const sign of [-1, 1]) oval(24 + sign * 6, 32, 4, 4, big ? sable : shade)
    oval(24, front - 1, big ? 6 : 9, 7, big ? bark : snow)
    if (big && !back) {
      oval(24, front, 5, 5, charcoal)
      line(21, front + 2, 24, front + 4, cream)
      line(24, front + 4, 26, front + 2, cream)
      line(24, front + 2, 24, front + 6, snow)
    }
    if (!big) for (const sign of [-1, 1]) oval(24 + sign * 7, front - 1, 3, 4, toffee)
    leg(back, false)
    leg(back, true)
  }
  const x = cx + look + (side && eating ? 1 : 0),
    y = headY + (clip === 'chase' ? -1 : 0)
  function eye(ex, ey) {
    if (blink) {
      line(ex - 1, ey, ex + 1, ey, black)
      dot(ex + 1, ey - 1, black)
      return
    }
    oval(ex, ey, big ? 1 : 2, 2, black)
    dot(ex, ey + 1, big ? honey : sable)
    dot(ex, ey - 1, white)
    if (!big) dot(ex - 1, ey, slate)
  }
  if (big) {
    // Tall, sable-rimmed triangular ears with a dark bridge and amber eyes.
    for (const s of [-1, 1]) {
      const base = side ? x + (s > 0 ? 0 : -5) : x + s * 5
      const dx = side ? -3 : 2 * s
      const top = y - 13 + (f === 4 && s === 1 ? 2 : 0) + (running ? 2 : 0)
      for (let j = 0; j <= 9; j++) {
        const center = base + Math.round(dx * (1 - j / 9))
        const w = Math.min(3, Math.floor(j * 0.46))
        line(center - w, top + j, center + w, top + j, charcoal)
        if (!back && j >= 3)
          line(center - w + 1, top + j, center + w - 1, top + j, j < 6 ? bark : 'b06b50')
      }
    }
    oval(x, y, 8, 7, sable)
    oval(x, y - 1, 7, 6, charcoal)
    if (back) {
      oval(x, y + 3, 7, 4, bark)
      line(x - 3, y - 4, x + 1, y - 5, slate)
    } else if (side) {
      oval(x - 3, y + 2, 4, 4, tan)
      line(x - 4, y - 2, x - 2, y - 4, honey)
      oval(x + 4, y + 2, 5, 5, black)
      oval(x + 8, y + 4, 4, 3, charcoal)
      oval(x + 11, y + 3, 2, 1, black)
      line(x + 1, y - 2, x + 4, y - 3, tan)
      eye(x + 4, y)
      line(x + 6, y + 5, x + 10, y + 5, black)
      if ((happy || running || clip === 'idle') && !blink)
        oval(x + 8, y + 7, 1, 1 + (Math.abs(phase) % 2), rose)
    } else {
      for (const s of [-1, 1]) {
        line(x + 7 * s, y - 3, x + 6 * s, y + 2, tan, 1)
        line(x + 5 * s, y - 3, x + 3 * s, y - 3, honey)
        oval(x + 3 * s, y, 2, 2, black)
        eye(x + 3 * s, y)
      }
      oval(x, y + 4, 4, 4, black)
      oval(x, y + 3, 3, 2, slate)
      oval(x, y + 4, 2, 1, black)
      dot(x - 1, y + 3, '95848a')
      if (!eating && !lying && (!blink || happy)) {
        oval(x, y + 7, 2, happy ? 2 : 1, rose)
        dot(x - 1, y + 7, 'ffbdaf')
      }
    }
  } else {
    // White crown, chestnut eye patches, dark silky ear tips and a short muzzle.
    for (const s of [-1, 1]) {
      const ex = x + (side ? (s > 0 ? 1 : -9) : s * 10),
        ey = y + 2 + (moving && f % 4 === 2 ? -1 : 0)
      oval(ex, ey, 5, 7, bark)
      oval(ex, ey - 2, 4, 6, toffee)
      line(ex + s * 3, ey - 3, ex + s * 4, ey + 2, brown, 1)
      line(ex + s * 3, ey + 3, ex + s * 1, ey + 6, charcoal, 1)
      line(ex, ey - 3, ex + s, ey, honey)
    }
    const a = x + (side ? 2 : 0)
    oval(a, y - 1, 10, 9, cream)
    oval(a, y - 3, 9, 7, snow)
    oval(a - 2, y - 9, 4, 2, snow)
    oval(a + 3, y - 8, 4, 2, white)
    if (back) {
      oval(a - 5, y + 2, 4, 5, toffee)
      oval(a + 6, y - 2, 3, 4, toffee)
    } else {
      for (const s of side ? [1] : [-1, 1]) {
        oval(a + s * 5, y - 1, 4, 5, toffee)
        oval(a + s * 5, y, 4, 3, brown)
        line(a + s * 7, y - 5, a + s * 3, y - 3, honey)
        eye(a + s * 5, y)
      }
      const nose = a + (side ? 6 : 0)
      oval(nose, y + 5, 5, 4, shade)
      for (const s of [-1, 1]) oval(nose + s * 3, y + 4, 3, 3, snow)
      oval(nose, y + 3, 2, 1, black)
      dot(nose - 1, y + 2, slate)
      line(nose, y + 4, nose, y + 5, bark)
      if (happy || clip === 'chase') oval(nose, y + 6, 1, 1, rose)
      else line(nose - 1, y + 6, nose + 1, y + 6, bark)
      if (side) {
        oval(x - 5, y + 1, 4, 7, brown)
        oval(x - 5, y - 1, 3, 5, toffee)
        line(x - 8, y + 3, x - 6, y + 6, bark, 1)
      }
    }
  }
  if (back) {
    oval(24, rear + 1, big ? 7 : 9, 5, big ? sable : cream)
    if (!big) oval(19, rear, 4, 4, toffee)
    tail()
  }
  return pixels.map((row, j) =>
    row.map(
      (c, i) =>
        c ||
        ([row[i - 1], row[i + 1], pixels[j - 1]?.[i], pixels[j + 1]?.[i]].some(Boolean)
          ? ink
          : null),
    ),
  )
}
for (const { id } of dogs) {
  writeSheet(id, W, H, dogFrames, clips.length * 4, (row, frame) =>
    pose(id, clips[Math.floor(row / 4)], row % 4, frame),
  )
  if (process.argv.includes('--review')) {
    writeSheet('../output/playwright/' + id + '-poses', W, H, 8, clips.length, (row, col) =>
      pose(id, clips[row], Math.floor(col / 2), col % 2 ? 2 : 0),
    )
  }
}
