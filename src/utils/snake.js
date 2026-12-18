export const size = 20
const directions = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }

export function start() {
  return {
    body: [210, 209, 208],
    direction: 'right',
    food: 214,
    score: 0,
    speed: 150,
    status: 'playing',
  }
}

export function spawn(body) {
  const occupied = new Set(body)
  const available = []
  for (let i = 0; i < size * size; i++) {
    if (!occupied.has(i)) available.push(i)
  }
  return available.length ? available[Math.floor(Math.random() * available.length)] : null
}

export function step(game, turn, chooseFood = spawn) {
  if (game.status !== 'playing') return game
  const { body, direction, score, speed, food } = game
  const [x, y] = directions[direction]
  const [dx, dy] = directions[turn] || [x, y]
  const next = (dx === -x && dy === -y) || !directions[turn] ? direction : turn
  const [vx, vy] = directions[next]
  const col = ((body[0] % size) + vx + size) % size
  const row = (Math.floor(body[0] / size) + vy + size) % size
  const head = row * size + col
  const eating = head === food
  // Entering the tail is legal when it vacates this cell on the same tick.
  const rest = eating ? body : body.slice(0, -1)
  if (rest.includes(head)) return { ...game, status: 'over' }
  const moved = { ...game, body: [head, ...rest], direction: next }
  if (!eating) return moved
  const apple = chooseFood(moved.body)
  return {
    ...moved,
    food: apple,
    score: score + 100,
    speed: Math.max(60, speed - 3),
    status: apple === null ? 'won' : 'playing',
  }
}
