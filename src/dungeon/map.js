import { createFloor } from '../world/floor.js'
export const tile = 32,
  cols = 33,
  rows = 23
export const center = (x, y) => ({ x: (x + 0.5) * tile, y: (y + 0.5) * tile })
export const size = { width: cols * tile, height: rows * tile }
export const names = [
  'Forgotten Entrance',
  'Ancient Catacombs',
  'Crystal Caverns',
  'Monster Lair',
  'Guardian’s Sanctuary',
]
export function makeMap(p) {
  const f = p.floor,
    cells = Array.from({ length: rows }, () => Array(cols).fill('#')),
    objects = [],
    spawns = [],
    lights = [],
    hazards = []
  const marked = (k) => p.marks[f + '-' + k]
  function fill(x, y, w, h, t = '.') {
    for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) cells[i][j] = t
  }
  const rooms = (...r) => r.forEach((a) => fill(...a))
  const object = (id, x, y) => objects.push({ id, ...center(x, y) })
  const enemy = (kind, x, y, elite = false) =>
    spawns.push({ kind, elite, point: center(x, y), id: 'kill' + spawns.length })
  const hazard = (x, y) => hazards.push({ ...center(x, y), offset: hazards.length * 0.48 })
  const fixtures = (symbol, ...coords) => coords.forEach(([x, y]) => fill(x, y, 1, 1, symbol))
  const flames = (...coords) => coords.forEach(([x, y]) => lights.push(center(x, y)))
  if (f === 1) {
    rooms(
      [10, 12, 13, 9],
      [15, 8, 3, 5],
      [10, 2, 13, 7],
      [3, 5, 6, 4],
      [7, 6, 4, 2],
      [24, 12, 6, 6],
      [23, 14, 2, 2],
    )
    fixtures('P', [12, 14], [20, 14], [12, 18], [20, 18], [12, 4], [20, 4])
    fixtures('C', [11, 16], [21, 19], [21, 5], [5, 6])
    fixtures('B', [14, 14], [11, 7], [25, 16])
    flames(
      [12, 12],
      [20, 12],
      [14, 9],
      [18, 9],
      [14, 2],
      [18, 2],
      [3, 6],
      [28, 12],
      [13, 20],
      [19, 20],
    )
    enemy('slime', 16, 15)
    enemy('slime', 18, 13)
    enemy('goblin', 15, 6)
    enemy('slime', 19, 5)
    enemy('slime', 6, 7)
    object('loot', p.layout % 2 ? 4 : 5, 7)
  }
  if (f === 2) {
    rooms(
      [10, 13, 13, 8],
      [3, 3, 6, 15],
      [8, 15, 3, 2],
      [8, 4, 6, 3],
      [13, 2, 7, 10],
      [19, 8, 9, 3],
      [25, 4, 5, 8],
      [24, 13, 6, 5],
    )
    fixtures('T', [12, 16], [20, 16], [5, 13], [7, 8], [5, 5], [17, 6], [26, 7])
    fixtures('B', [6, 9], [16, 19], [11, 6], [15, 4], [27, 11])
    if (!marked('gate')) {
      fill(16, 12, 1, 1, 'G')
      object('gate', 16, 12)
    } else fill(16, 12, 1, 1)
    if (!marked('key')) object('key', 28, 5)
    for (const xy of [
      [8, 16],
      [6, 11],
      [16, 9],
      [24, 9],
    ])
      hazard(...xy)
    flames([10, 14], [22, 14], [12, 20], [20, 20], [4, 10], [13, 4], [18, 2], [25, 8], [28, 4])
    enemy('skeleton', 15, 15)
    enemy('bat', 7, 14)
    enemy('slime', 6, 7)
    enemy('skeleton', 10, 5)
    enemy('skeleton', 16, 7)
    enemy('bat', 26, 9)
    enemy('goblin', 27, 5)
    object('loot', 4, p.layout % 2 ? 4 : 8)
  }
  if (f === 3) {
    rooms(
      [3, 3, 27, 17],
      [13, 2, 7, 1],
      [11, 20, 11, 1],
      [8, 6, 5, 8, '~'],
      [20, 5, 5, 6, '~'],
      [14, 8, 5, 3, '~'],
      [4, 14, 6, 2, '~'],
      [21, 12, 9, 1, '#'],
      [23, 13, 1, 6, '#'],
      [24, 18, 6, 2, '#'],
    )
    fixtures(
      'D',
      [4, 5],
      [12, 16],
      [20, 18],
      [7, 10],
      [17, 5],
      [26, 8],
      [21, 13],
      [29, 14],
      [10, 4],
    )
    flames([14, 3], [19, 3], [10, 15], [21, 17], [13, 9], [27, 10], [5, 12])
    for (const xy of [
      [13, 7],
      [18, 12],
      [6, 5],
    ])
      hazard(...xy)
    enemy('slime', 15, 14)
    enemy('slime', 11, 18)
    enemy('bat', 17, 12)
    enemy('mage', 19, 7)
    enemy('skeleton', 5, 8)
    enemy('goblin', 12, 4, true)
    enemy('bat', 27, 6)
    enemy('slime', 6, 18)
    object('loot', p.layout % 2 ? 28 : 24, 4)
  }
  if (f === 4) {
    rooms(
      [9, 12, 14, 9],
      [3, 10, 8, 8],
      [5, 4, 5, 8],
      [7, 3, 19, 6],
      [13, 2, 7, 1],
      [23, 4, 7, 8],
      [15, 7, 3, 7],
      [24, 13, 6, 5],
    )
    fixtures('P', [12, 14], [20, 14], [6, 12], [8, 6], [12, 6], [19, 6], [26, 7], [19, 19])
    fixtures('B', [6, 14], [16, 5], [14, 15], [19, 8], [24, 6])
    flames(
      [10, 12],
      [21, 12],
      [4, 14],
      [7, 7],
      [15, 3],
      [17, 3],
      [24, 5],
      [28, 9],
      [12, 20],
      [20, 20],
    )
    for (const xy of [
      [13, 16],
      [18, 15],
      [16, 10],
      [7, 9],
      [14, 6],
      [21, 6],
      [25, 9],
    ])
      hazard(...xy)
    enemy('goblin', 14, 15, true)
    enemy('bat', 19, 15)
    enemy('slime', 6, 15)
    enemy('skeleton', 6, 7, true)
    enemy('mage', 12, 4)
    enemy('slime', 16, 8)
    enemy('bat', 21, 4, true)
    enemy('mage', 27, 5, true)
    enemy('skeleton', 28, 10)
    object('loot', p.layout % 2 ? 25 : 27, 10)
  }
  if (f === 5) {
    for (let y = 1; y < 22; y++)
      for (let x = 5; x < 28; x++) if (Math.hypot(x - 16, y - 11) < 10.9) fill(x, y, 1, 1)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      flames([16 + Math.round(Math.cos(a) * 10), 11 + Math.round(Math.sin(a) * 10)])
    }
    enemy('guardian', 16, 8)
    if (marked('kill0') && !marked('boss')) object('boss', 16, 9)
  }
  // A fixed seed varies treasure and debris between adventures, while checkpoints keep their bearings.
  if (f < 5) {
    for (let i = 0; i < 8; i++) {
      const x = 3 + ((p.layout + i * 17 + f) % 26),
        y = 4 + ((Math.floor(p.layout / 3) + i * 11) % 15)
      if (cells[y][x] === '.') cells[y][x] = 'B'
    }

    object('exit', 16, 2)
    if (!marked('secret')) {
      fill(23, 14, 1, 2, 'X')
      object('secret', 23, 15)
    } else {
      fill(23, 14, 1, 2)
      if (!marked('treasure')) object('treasure', 27, 15)
    }
  }
  if (marked('loot')) objects.splice(0, objects.length, ...objects.filter((o) => o.id !== 'loot'))
  const boxes = [],
    nodes = []
  // Merge adjacent solid tiles and route around their padded corners.
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      if ('.B'.includes(cells[y][x])) continue
      let end = x
      while (end + 1 < cols && !'.B'.includes(cells[y][end + 1])) end++
      const l = x * tile - 7,
        t = y * tile - 6,
        r = (end + 1) * tile + 7,
        b = (y + 1) * tile + 6
      boxes.push([l, t, r, b])
      nodes.push([l - 2, t - 2], [l - 2, b + 2], [r + 2, t - 2], [r + 2, b + 2])
      x = end
    }
  const floor = createFloor(
    boxes,
    [],
    nodes,
    (x, y) => x > 0 && y > 0 && x < size.width && y < size.height,
  )
  return {
    ...floor,
    f,
    cells,
    objects,
    spawns,
    hazards,
    lights,
    start: center(16, 18),
    name: names[f - 1],
  }
}
