import { shortestPath } from '../utils/route.js'
export const within = ({ x, y }, [cx, cy, rx, ry]) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
export function createFloor(boxes, round, nodes, inBounds) {
  function walkable(p) {
    const { x, y } = p
    if (!inBounds(x, y)) return false
    return (
      !boxes.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b) &&
      !round.some((o) => within(p, o))
    )
  }

  function steerInside(p, dx, dy, step) {
    const length = Math.hypot(dx, dy)
    if (!length) return
    for (const [x, y] of [
      [dx / length, dy / length],
      [Math.sign(dx), 0],
      [0, Math.sign(dy)],
    ]) {
      if (!x && !y) continue
      const next = { x: p.x + x * step, y: p.y + y * step }
      if (walkable(next) && clear(p, next)) return next
    }
  }

  // A small visibility graph connects the ends of the aisles. Intersections use
  // the same footprints as walking. The outside road solver chooses the route.
  function clear(a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y
    for (const [l, t, r, bottom] of boxes) {
      if (
        Math.max(a.x, b.x) < l ||
        Math.min(a.x, b.x) > r ||
        Math.max(a.y, b.y) < t ||
        Math.min(a.y, b.y) > bottom
      )
        continue
      if (!dx || !dy) return false
      const x1 = (l - a.x) / dx,
        x2 = (r - a.x) / dx,
        y1 = (t - a.y) / dy,
        y2 = (bottom - a.y) / dy
      if (
        Math.max(Math.min(x1, x2), Math.min(y1, y2)) <= Math.min(Math.max(x1, x2), Math.max(y1, y2))
      )
        return false
    }
    for (const [x, y, w, h] of round) {
      const u = dx / w,
        v = dy / h,
        i = (a.x - x) / w,
        j = (a.y - y) / h
      const t = Math.max(0, Math.min(1, -(i * u + j * v) / (u * u + v * v || 1)))
      if ((i + t * u) ** 2 + (j + t * v) ** 2 <= 1) return false
    }
    return true
  }
  const corners = nodes.map(([x, y]) => ({ x, y })).filter(walkable)
  let aisles
  function indoorPath(from, to) {
    if (!walkable(to)) return []
    if (clear(from, to)) return [to]
    aisles ??= new Map(corners.map((a) => [a, corners.filter((b) => a !== b && clear(a, b))]))
    return shortestPath(from, to, (here) => {
      const exits = aisles.get(here) ?? corners.filter((p) => clear(here, p))
      return clear(here, to) ? [...exits, to] : exits
    }).slice(1)
  }
  return { walkable, steerInside, indoorPath, clear }
}
