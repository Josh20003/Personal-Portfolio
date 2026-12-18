import test from 'node:test'
import assert from 'node:assert/strict'
import { points, route, distance, roads, project, steer, bounds } from '../src/utils/route.js'
import { createWorld, go, advance, patrol, face, camera, follow } from '../src/world/simulation.js'
import { start, step, spawn, size } from '../src/utils/snake.js'
import { bestScore, save, read } from '../src/utils/storage.js'
import { destinations } from '../src/data/navigation.js'
import { safeLink } from '../src/utils/links.js'
import { projects, journalSections, learningPlan } from '../src/data/projects.js'
import { badgePages } from '../src/data/badges.js'
import { skills, exercises } from '../src/data/skills.js'

test('every junction reaches all five homes on connected, reversible road segments', () => {
  const cost = (path) => path.slice(1).reduce((sum, node, i) => sum + distance(path[i], node), 0)
  for (const a of Object.values(points)) {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x <= bounds.width && a.y <= bounds.height)
    for (const d of destinations) {
      const b = points[d.id]
      const path = route(a, b)
      assert.equal(path[0], a)
      assert.equal(path.at(-1), b)
      assert.equal(new Set(path).size, path.length)
      for (const [i, p] of path.slice(1).entries())
        assert.ok(roads.some((e) => e.includes(p) && e.includes(path[i])))
      assert.ok(Math.abs(cost(path) - cost(route(b, a))) < 0.00001)
    }
  }
})
test('roads cross rivers at the bridges, reject open water and stop at doorways', () => {
  for (const [to, via] of [
    ['pond', 'woodEast'],
    ['farm', 'stoneWest'],
    ['east', 'stoneEast'],
  ]) {
    assert.ok(route(points.start, points[to]).includes(points[via]))
  }
  assert.equal(project({ x: 134, y: 210 }, 25), null)
  assert.equal(project({ x: 1309, y: 490 }, 22), null)
  assert.equal(project({ x: 563, y: 210 }, 12), null)
  assert.equal(steer(points.projects, 0, -1), undefined)
  assert.deepEqual(route(null, points.start), [])
})
test('mid-edge rerouting is continuous and chooses the direct portion of a shared segment', () => {
  const w = createWorld()
  go(w, points.east, 'east')
  advance(w.player, 0.5)
  const a = w.player.point
  assert.equal(a.edge.length, 2)
  const b = project({ x: 784, y: 748 })
  assert.deepEqual(route(a, b), [a, b])
  assert.ok(go(w, b))
  assert.equal(w.player.point, a)
  advance(w.player, 0.02)
  assert.equal(w.player.dir, 'left')
  assert.ok(distance(a, w.player.point) <= 3.281)
  assert.equal(go(w, null), false)
  advance(w.player, 1)
  assert.ok(distance(w.player.point, b) < 0.001)
  assert.equal(w.player.frame, 0)
})
test('early turns follow the last stretch of road to the junction before turning', () => {
  const { player } = createWorld()
  advance(player, 0.25, [0, -1])
  const spot = player.point
  advance(player, 0.1, [-1, 0])
  assert.equal(player.point, spot)
  advance(player, 0.17, [0, 1])
  advance(player, 0.18, [-1, 0])
  assert.equal(player.dir, 'left')
  assert.ok(player.point.edge.includes(points.start))
})

test('distance, pose and direction agree across refresh rates', () => {
  for (const [x, y, dir] of [
    [1, 0, 'right'],
    [-1, 0, 'left'],
    [0, 1, 'down'],
    [0, -1, 'up'],
  ]) {
    const { player } = createWorld()
    const frames = new Set()
    for (let t = 0; t < 24; t++) {
      advance(player, 1 / 60, [x, y])
      frames.add(player.frame)
    }
    assert.equal(player.dir, dir)
    assert.equal(face(points.start, player.point), dir)
    assert.deepEqual([...frames].sort(), [2, 3, 4, 5])
    const fast = createWorld().player
    for (let t = 0; t < 48; t++) advance(fast, 1 / 120, [x, y])
    assert.ok(distance(fast.point, player.point) < 0.001)
    advance(player, 0.05)
    assert.equal(player.frame, 0)
  }
})
test('the four roaming villagers stop, turn, animate and stay on roads for three simulated minutes', () => {
  const w = createWorld()
  const walkers = w.npcs.filter((n) => n.speed > 0)
  assert.equal(walkers.length, 4)
  const records = walkers.map(() => ({ posing: new Set(), dirs: new Set(), rests: 0 }))
  for (let t = 0; t < 3600; t++) {
    patrol(w, 0.05)
    walkers.forEach((a, i) => {
      assert.ok(project(a.point, 0.0001))
      records[i].posing.add(a.frame)
      records[i].dirs.add(a.dir)
      if (a.wait > 0) records[i].rests++
    })
  }
  for (const record of records) {
    assert.ok(record.rests > 0)
    assert.ok(record.dirs.size >= 2)
    assert.deepEqual([...record.posing].filter((f) => f !== 10).sort(), [0, 1, 2, 3, 4, 5])
  }
})
test('camera fits all bounds while tracking including simultaneous zoom', () => {
  for (const [width, height] of [
    [270, 300],
    [650, 430],
    [1040, 575],
  ]) {
    const view = camera(width, height, points.start)
    for (const p of Object.values(points)) {
      for (const zoom of [1, 1.7]) {
        const target = camera(width, height, p, zoom)
        follow(view, target, 0.1)
        for (const c of [view, target]) {
          assert.ok(c.x >= 0 && c.y >= 0)
          assert.ok(c.x + width / c.scale <= bounds.width + 0.0001)
          assert.ok(c.y + height / c.scale <= bounds.height + 0.0001)
        }
      }
    }
  }
})
test('only the four featured projects and verified skill relationships appear in the journal', () => {
  assert.deepEqual(
    journalSections.Projects.map((p) => [p.id, p.title, p.technologies]),
    [
      ['expensify', 'Expensify', ['Next.js', 'React', 'Supabase']],
      ['echoai', 'EchoAI', ['React', 'Vite', 'Node.js']],
      ['jeepni', 'JeepNi', ['Flutter', 'Dart', 'Supabase']],
      ['bitwise', 'Bitwise', ['React', 'TypeScript']],
    ],
  )
  assert.match(projects[3].achievement, /Top 10 projects at Research TEKCON/)
  assert.equal(skills.filter((s) => s.status === 'Unlocked').length, 19)
  assert.deepEqual(
    skills.filter((s) => s.status === 'Project technology').map((s) => s.name),
    ['Node.js', 'Dart'],
  )
  for (const project of projects) {
    if (project.githubUrl) assert.ok(safeLink(project.githubUrl))
    for (const name of project.technologies)
      assert.ok(skills.find((s) => s.name === name)?.projects.includes(project))
  }
  assert.equal(journalSections.Certificate.length, 4)
  assert.equal(learningPlan.category, 'Learning plan')
  assert.ok(journalSections.Certificate.every((c) => c.title !== learningPlan.title))
})

test('badge pages keep the original order across nine-slot boundaries', () => {
  for (const [count, sizes] of [
    [0, []],
    [9, [9]],
    [10, [9, 1]],
    [18, [9, 9]],
    [19, [9, 9, 1]],
  ]) {
    const entries = Array.from({ length: count }, (_, id) => ({ id }))
    const pages = badgePages(entries)
    assert.deepEqual(
      pages.map((items) => items.length),
      sizes,
    )
    assert.deepEqual(pages.flat(), entries)
  }
})

test('the journal lists the three distinct AWS Academy trainings without invented metadata', () => {
  const badges = journalSections.Badges
  assert.deepEqual(
    badges.map((b) => [b.title, b.category, b.viewBox]),
    [
      ['AWS Academy Cloud Architecting', 'Cloud Computing', '51 18 92 98'],
      ['AWS Academy Cloud Foundations', 'Cloud Computing', '412 18 92 98'],
      ['AWS Academy Generative AI Foundations', 'Artificial Intelligence', '773 18 92 98'],
    ],
  )
  assert.equal(new Set(badges.map((b) => b.id)).size, badges.length)
  for (const badge of badges) {
    assert.equal(badge.issuer, 'AWS Academy')
    assert.equal(badge.type, 'Training Badge')
    assert.equal(badge.status, 'Trained')
    assert.equal(badge.image, '/aws-academy-training.png')
    assert.ok(!badge.credentialUrl && !badge.credentialId && !badge.date)
  }
})

test('skills, practice and project links resolve without trusting unsafe destinations', () => {
  const nodes = [...skills, ...exercises]
  assert.equal(new Set(nodes.map((s) => s.id)).size, nodes.length)
  for (const s of nodes) {
    if (s.parent) assert.ok(nodes.some((n) => n.id === s.parent))
    if (s.projects)
      assert.deepEqual(
        s.projects,
        projects.filter((p) => p.technologies.includes(s.name)),
      )
  }
  for (const value of [
    'javascript:alert(1)',
    'data:text/html,test',
    'http://example.org',
    '//external.site',
    'https://a@b.com',
    '/\\evil.example',
    '',
    null,
  ])
    assert.equal(safeLink(value, true), false)
  assert.ok(safeLink('/resume.pdf', true))
})

test('reversal is ignored, turns work and both axes wrap', () => {
  assert.equal(step(start(), 'left').body[0], 211)
  assert.equal(step(start(), 'up').body[0], 190)
  assert.equal(step({ ...start(), body: [19, 18] }).body[0], 0)
  assert.equal(step({ ...start(), body: [0, 1] }, 'up').body[0], 380)
})

test('eating grows the body, scores and speeds up without passing the speed limit', () => {
  const game = step({ ...start(), food: 211 }, 'right', () => 55)
  assert.deepEqual(game.body, [211, 210, 209, 208])
  assert.equal(game.score, 100)
  assert.equal(game.speed, 147)
  assert.equal(step({ ...game, speed: 60, food: 212 }).speed, 60)
  assert.equal(start().score, 0)
  assert.equal(start().speed, 150)
})

test('the tail moves away, self-collision ends play and no further keys move the snake', () => {
  const loop = { ...start(), direction: 'up', body: [0, 20, 21, 1] }
  assert.equal(step(loop, 'right').status, 'playing')
  const crashed = step({ ...loop, body: [...loop.body, 2] }, 'right')
  assert.equal(crashed.status, 'over')
  assert.equal(step(crashed, 'down'), crashed)
  const paused = { ...start(), status: 'paused' }
  assert.equal(step(paused), paused)
})

test('food never overlaps the body, including the last free square and a full board', () => {
  const cells = Array.from({ length: size ** 2 }, (_, index) => index)
  assert.equal(spawn(cells), null)
  assert.equal(spawn(cells.slice(1)), 0)
  const won = step({ ...start(), body: cells.slice(1), direction: 'left', food: 0 })
  assert.equal(won.status, 'won')
  assert.equal(won.food, null)
  assert.equal(won.body.length, size ** 2)
})

test('missing, legacy, corrupted and restricted browser storage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k) => values.get(k),
        setItem: (k, value) => values.set(k, value),
      },
    })
    assert.equal(bestScore(), 0)
    save('snake_hiscore', 300)
    save('village.snake.v2.best', 'broken')
    assert.equal(bestScore(), 300)
    save('village.snake.v2.best', 500)
    assert.equal(bestScore(), 500)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw Error('blocked')
      },
    })
    assert.equal(read('missing', 'fallback'), 'fallback')
    assert.doesNotThrow(() => save('a', 1))
    assert.equal(bestScore(), 0)
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
