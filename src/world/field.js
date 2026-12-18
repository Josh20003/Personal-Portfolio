import { ripe, growing } from './farm.js'
import { points, distance } from '../utils/route.js'

// A transparent, world-sized patch over the baked wheat. Ripe heads use the actual
// village artwork so the silhouettes, colours and shadows still match the mill.
export function fieldPainter(scene, world) {
  const canvas = scene.querySelector('.farm-field'),
    c = canvas.getContext('2d')
  const land = scene.querySelector('.land'),
    a = world.farmer,
    f = a.farm
  c.imageSmoothingEnabled = false
  c.setTransform(1, 0, 0, 1, -1370, -370)
  function rect(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function plot(p, wind) {
    const { x, y, w, h } = p
    if (ripe(p)) {
      if (!wind || !land.naturalWidth) return
      for (let i = 0; i < 3; i++) {
        const d = Math.round(Math.sin(wind * 0.7 + p.id * 0.81 + i * 0.14) * (3 - i))
        c.drawImage(land, x, y + i * 9, w, 9, x + d, y + i * 9, w, 9)
      }
      return
    }
    const wet = p.watered
    rect(x, y + 2, w, h - 2, '#552f17')
    rect(x, y + 1, w, h - 5, wet ? '#593524' : '#985221')
    let seed = p.id * 59 + 41
    function noise(n) {
      seed = (seed * 16807) % 2147483647
      return Math.floor((n * seed) / 2147483647)
    }
    for (let i = 0; i < 42; i++) {
      const u = x + noise(w - 3)
      rect(u, y + noise(h - 2), 2 + noise(2), 2, noise(2) ? '#ffe77d50' : '#45142260')
    }
    for (let j = 0; j < 3; j++) {
      const z = y + 5 + j * 15
      rect(x, z, w, 8, wet ? '#482a22' : '#743617')
      rect(x, z + 9, w, 2, wet ? '#9f6035' : '#c47832')
      for (let n = 0; n < 5; n++) {
        const u = x + 1 + n * 7 + noise(3),
          v = z + 5 + noise(4)
        rect(u - 1, v - 1, 6, 2, '#401d1599')
        rect(u + noise(4), v + 2, 3, 1, wet ? '#91613c' : '#f6a74b')
        rect(u + 2, v - 7, 2, 1, '#fff396')
        rect(u, v - 4, 2, 4, '#df882c')
        rect(u + 2, v - 6, 2, 5, '#f7c954')
        rect(u + 3, v - 2, 3, 2, '#442319')
        if (growing(p)) {
          rect(u + 1, v - 9, 2, 10, '#64a416')
          rect(u + 2, v - 7, 3, 4, '#a4d824')
          rect(u - 1, v - 6, 2, 3, '#dbed47')
          rect(u + 1, v - 12, 2, 5, '#daed64')
        }
        if (wet && n % 2 === 1) rect(u + 2, v + 1, 4, 1, '#8daad6')
      }
    }
  }
  function bundle(x, y) {
    rect(x - 13, y - 8, 27, 13, '#411b10')
    rect(x - 12, y - 10, 25, 12, '#844018')
    rect(x - 11, y - 11, 23, 11, '#ef9425')
    for (let j = 0; j < 4; j++)
      rect(
        x - 13 + (j % 3),
        y - 10 + j * 3,
        24 + (j % 2),
        2,
        ['#ffe988', '#ffc638', '#d66b0e', '#b94c11'][j],
      )
    for (const k of [-7, 5]) {
      rect(x + k, y - 11, 3, 14, '#7c3420')
      rect(x + k, y - 10, 1, 9, '#ffe790')
    }
  }
  function gate() {
    // Swing the middle rail clear of the path while someone passes.
    for (let i = 0; i < 28; i++) {
      rect(1453, 495 + i, 26, 1, ['#92b80e', '#a1c513', '#aabd19', '#869f0d'][i % 4])
      rect(1457 + (i % 3), 495 + i, 17, 1, i % 4 ? '#cbad45' : '#dbbd57')
    }
    rect(1452, 490, 5, 25, '#542416')
    rect(1453, 491, 2, 22, '#d77b2b')
    rect(1452, 488, 5, 3, '#ffe294')
  }
  let last = ''
  return (still) => {
    const open = [world.player, a].some((actor) => distance(actor.point, points.farmGate) < 29)
    const wind = still ? 0 : Math.floor(f.clock * 6)
    const loose = f.state === 'COLLECTING' && f.elapsed < 0.39
    const signature = [f.revision, open, wind, loose, !!land.naturalWidth].join('/')
    if (signature === last) return
    last = signature
    c.clearRect(1370, 370, canvas.width, canvas.height)
    for (const p of f.plots) plot(p, wind)
    if (open) gate()
    if (loose) bundle(a.point.x + (a.dir === 'left' ? -18 : 18), a.point.y)
    for (let i = 0; i < f.hay; i++) bundle(1592 + (i % 2) * 17, 461 - 11 * Math.floor(i / 2))
    canvas.dataset.stored = f.hay
    canvas.dataset.ripe = f.plots.filter(ripe).length
    canvas.dataset.gate = open ? 'open' : 'closed'
  }
}
