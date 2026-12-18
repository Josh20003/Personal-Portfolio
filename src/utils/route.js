// Coordinates mark the feet of a sprite in the original 1672 × 941 artwork.
// Only the traced paths are passable. Rivers, buildings, trees and cliffs are solid by default.
export const bounds = { width: 1672, height: 941 }
export const points = {}
export const roads = []
const neighbors = new Map()
const node = (id, x, y) => {
  points[id] = { id, x, y }
  neighbors.set(points[id], [])
  return points[id]
}
function trail(...stops) {
  let last
  for (const stop of stops) {
    const next =
      typeof stop === 'string'
        ? points[stop]
        : node(stop[2] ?? 'turn' + roads.length, stop[0], stop[1])
    if (last) {
      const edge = [last, next]
      roads.push(edge)
      neighbors.get(last).push(next)
      neighbors.get(next).push(last)
    }
    last = next
  }
}
// The fountain splits the square into two lanes. The left deck is a fishing pier.
trail([750, 917, 'south'], [750, 837, 'junction'], [750, 769, 'start'], [750, 698, 'square'])
trail(
  'square',
  [652, 683],
  [603, 654, 'garden'],
  [624, 605],
  [659, 564],
  [667, 519, 'westFork'],
  [750, 499, 'plaza'],
  [801, 510],
  [853, 568],
  [894, 645, 'grove'],
  [866, 696, 'eastBench'],
  'square',
)
trail('start', [645, 726], 'garden')
trail('start', 'eastBench')
trail('plaza', [752, 473, 'projects'])
trail(
  'westFork',
  [584, 536],
  [500, 506],
  [468, 462, 'westGate'],
  [467, 419],
  [493, 376],
  [480, 339, 'northWest'],
  [477, 283, 'about'],
)
trail('westGate', [429, 463, 'woodEast'], [349, 463, 'woodWest'], [344, 479, 'pond'])
trail('northWest', [563, 324], [617, 249], [665, 189, 'ridgeFork'], [655, 143, 'ridge'])
trail(
  'ridgeFork',
  [772, 185, 'ridgeRest'],
  [875, 187, 'stairs'],
  [920, 258],
  [951, 291],
  [1063, 309, 'northEast'],
  [1071, 286, 'skills'],
)
trail('stairs', [955, 60, 'summit'])
trail(
  'northEast',
  [1098, 373],
  [1108, 410],
  [1052, 439, 'market'],
  [981, 454],
  [947, 489, 'fieldGate'],
  [860, 491],
  'plaza',
)
trail(
  'fieldGate',
  [1003, 524],
  [1157, 518],
  [1200, 543],
  [1223, 592, 'eastGate'],
  [1264, 593, 'stoneWest'],
  [1336, 572],
  [1419, 597, 'stoneEast'],
  [1482, 616, 'millFork'],
  [1590, 593, 'east'],
)
trail('millFork', [1519, 561, 'farm'], [1466, 544, 'wheat'])
// The gate sits between existing posts. Only the two clear strips below the stalks
// and the narrow west headland connect the crop interaction points.
trail(
  'wheat',
  [1466, 510, 'farmGate'],
  [1466, 494, 'farmLane'],
  [1437, 494, 'south0'],
  [1411, 494, 'rowEnd'],
  [1411, 437, 'rowTurn'],
)
trail('farmLane', [1474, 494, 'south1'], [1511, 494, 'south2'], [1547, 494, 'south3'])
trail(
  'rowTurn',
  [1437, 437, 'north0'],
  [1474, 437, 'north1'],
  [1511, 437, 'north2'],
  [1548, 437, 'north3'],
  [1585, 437, 'north4'],
  [1585, 458, 'hayLoft'],
)
trail(
  'junction',
  [631, 822, 'campFork'],
  [561, 790],
  [528, 744, 'southWest'],
  [351, 748, 'arcade'],
  [193, 751],
  [122, 724],
  [145, 671],
  [114, 600, 'bend'],
  [159, 546],
  [227, 501, 'camp'],
)
trail('southWest', [568, 702, 'lane'], 'garden')
trail(
  'junction',
  [880, 820, 'eastFork'],
  [946, 797],
  [984, 760, 'southEast'],
  [1063, 753],
  [1104, 719, 'contact'],
)
trail('southEast', 'eastBench')
trail('southWest', [504, 718, 'westLawn'], [462, 711, 'westBowl'])
trail('lane', [550, 707, 'sunPatch'])
// A bench ends a short spur. Its occupant stays clear of the main path.
export const benches = [
  ['bench', 'Ridge bench', 'ridgeRest', 772, 173],
  ['westBench', 'Tavern bench', 'garden', 560, 641],
  ['contactBench', 'Guild bench', 'eastLawn', 973, 718],
  ['fountainWest', 'West fountain bench', 'campFork', 631, 797],
  ['fountainEast', 'East fountain bench', 'eastFork', 876, 796],
].map(([id, name, from, x, y]) => ({ id, name, from, x, y }))

trail('campFork', [567, 829, 'southGreen'])
trail('southEast', [1006, 725, 'eastLawn'], [1055, 731, 'eastBowl'])
trail('contact', [1142, 756, 'oakShade'])
for (const seat of benches) {
  trail(seat.from, [seat.x, seat.y, seat.id])
  points[seat.id].bench = true
}
export const landmarks = [
  { point: 'market', name: 'Food stall' },
  { point: 'ridge', name: 'Pine ridge' },
  { point: 'camp', name: 'Woodland camp' },
  { point: 'farm', name: 'Windmill' },
  { point: 'pond', name: 'West pond' },
]
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
export function project(p, limit = Infinity) {
  let nearest = null
  for (const edge of roads) {
    const [a, b] = edge
    const dx = b.x - a.x,
      dy = b.y - a.y
    const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)
    const spot = t <= 0 ? a : t >= 1 ? b : { x: a.x + dx * t, y: a.y + dy * t, edge }
    const d = distance(p, spot)
    if (d <= limit) {
      nearest = spot
      limit = d
    }
  }
  return nearest
}

// A simulation tick already knows the legal edge. Only pointer input needs a map-wide scan.
export function interpolate(a, b, t) {
  const edge = a.edge ?? b.edge ?? roads.find((e) => e.includes(a) && e.includes(b))
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, edge }
}
const exits = (p) => neighbors.get(p) ?? p.edge
export function steer(p, x, y) {
  // Bench spurs are reserved for sitting. Any movement key steps back onto the path.
  if (!x && !y) return
  if (p.bench) return exits(p)[0]
  if (p.edge?.some((end) => end.bench)) return p.edge.find((end) => !end.bench)
  let best,
    score = 0.34
  for (const next of exits(p)) {
    if (next.bench) continue
    const dot = ((next.x - p.x) * x + (next.y - p.y) * y) / distance(p, next)
    if (dot > score) {
      best = next
      score = dot
    }
  }
  // Accept a turn just before or after an intersection, following the road to
  // its exact junction first. A perpendicular input halfway down a lane stops.
  if (!best && p.edge && (x || y)) {
    return p.edge.find((end) => distance(p, end) < 24 && steer(end, x, y))
  }
  return best
}

// Dijkstra with two temporary endpoints. No mutation of the shared road graph
// when a tap or a new destination interrupts a walk halfway along an edge.
export function route(from, to) {
  if (!from || !to || !exits(from) || !exits(to)) return []
  if (distance(from, to) < 0.001) return [to]
  if (from.edge && from.edge === to.edge) return [from, to]
  return shortestPath(from, to, (here) => {
    const options = exits(here)
    return to.edge?.includes(here) ? [...options, to] : options
  })
}

export function shortestPath(from, to, neighborsOf) {
  const queue = new Set([from])
  const costs = new Map([[from, 0]])
  const prior = new Map()
  while (queue.size) {
    let here
    for (const n of queue) if (!here || costs.get(n) < costs.get(here)) here = n
    queue.delete(here)
    if (here === to) {
      const path = [here]
      while (prior.has(here)) {
        here = prior.get(here)
        path.push(here)
      }
      return path.reverse()
    }
    for (const next of neighborsOf(here)) {
      const cost = costs.get(here) + distance(here, next)
      if (cost < (costs.get(next) ?? Infinity)) {
        costs.set(next, cost)
        prior.set(next, here)
        queue.add(next)
      }
    }
  }
  return []
}
