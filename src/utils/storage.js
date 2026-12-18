export function read(key, fallback = '') {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    /* Storage may be blocked. Keep the in-memory value. */
  }
}

export function bestScore() {
  const scores = ['village.snake.v2.best', 'snake_hiscore'].map((key) => Number(read(key)))
  return Math.max(0, ...scores.filter(Number.isSafeInteger))
}
