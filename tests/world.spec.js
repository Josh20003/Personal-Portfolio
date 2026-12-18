import { test, expect } from '@playwright/test'
import { landmarks, points } from '../src/utils/route.js'
import { villagers } from '../src/data/npcs.js'
import { projects } from '../src/data/projects.js'

const button = (p, name) => p.getByRole('button', { name, exact: true })
const errors = new WeakMap()
test.beforeEach(async ({ page }) => {
  const seen = []
  errors.set(page, seen)
  page.on('pageerror', (e) => seen.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) seen.push(m.text())
  })
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

async function freeze(page) {
  await page.clock.install({ time: new Date('2026-02-01T00:00:00Z') })
  await page.goto('/')
  await page.locator('.land').evaluate((img) => img.decode())
  await page.clock.pauseAt(new Date('2026-02-01T00:01:00Z'))
}

test('the player, five residents and both dogs keep their places when the village redraws', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const actors = page.locator('.world[data-ready=true] .actor')
  await expect(actors).toHaveCount(8)
  await button(page, 'West fountain bench').click()
  const positions = () =>
    actors.evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = node.getBoundingClientRect()
        return [node.id || 'player', box.left, box.top, node.dataset.activity]
      }),
    )
  const before = await positions()
  expect(new Set(before.map(([, x, y]) => x + ',' + y)).size).toBe(8)
  await actors.evaluateAll((nodes) =>
    nodes.forEach((node) => node.style.removeProperty('transform')),
  )
  await expect.poll(positions).toEqual(before)
  await actors.evaluateAll((nodes) =>
    nodes.forEach((node) => {
      const fresh = node.cloneNode(true)
      fresh.style.removeProperty('transform')
      fresh.removeAttribute('data-activity')
      fresh.querySelector('.sprite').style.removeProperty('background-position')
      node.replaceWith(fresh)
    }),
  )
  await expect.poll(positions).toEqual(before)
  await page.locator('#npc-trader').click()
  await expect(page.getByRole('dialog')).toContainText('Nico')
})
test('landmark guide connects the outer trails and returns to the crossroads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const { point, name } of landmarks) {
    await button(page, 'Trails').click()
    await button(page, name).click()
    await expect(page.locator('#trail-guide')).not.toBeVisible()
    const expected = points[point]
    await expect(page.locator('.traveler')).toHaveCSS('position', 'absolute')
    const position = await page.locator('.traveler').evaluate((el) => el.style.transform)
    expect(position).toContain(expected.x + 'px, ' + expected.y + 'px')
    await expect(page.locator('.traveler .sprite')).toBeInViewport({ ratio: 0.95 })
    await expect(page).toHaveURL(/\/$/)
  }
  await button(page, 'Walk back to the crossroads').click()
  await expect(page.locator('.map-window')).toBeFocused()
})

test('directional atlas poses, bounded camera, pausing and returning to the crossroads', async ({
  page,
}) => {
  test.setTimeout(60000)
  await freeze(page)
  await button(page, 'Pause village activity').click()
  const hero = page.locator('.traveler'),
    view = page.locator('.map-window')
  await button(page, 'Zoom in on player').click()
  await view.focus()
  const position = () => hero.evaluate((el) => el.style.transform)
  const start = await position()
  const frames = new Set()
  await page.keyboard.down('ArrowRight')
  for (let i = 0; i < 9; i++) {
    await page.clock.runFor(65)
    frames.add(await hero.locator('.sprite').evaluate((el) => el.style.backgroundPosition))
  }
  expect(frames.size).toBe(4)
  await expect(hero).toHaveAttribute('data-facing', 'right')
  await page.clock.runFor(4400)
  await page.keyboard.up('ArrowRight')
  await page.clock.runFor(1000)
  await expect(hero).toHaveAttribute('data-frame', /^[01]$/)
  expect(await position()).not.toEqual(start)
  await expect(hero.locator('.sprite')).toBeInViewport({ ratio: 0.95 })
  await button(page, 'Trails').click()
  await button(page, 'Windmill').click()
  await page.clock.runFor(10200)
  const camera = await view.evaluate((el) => {
    const rect = el.getBoundingClientRect(),
      map = el.querySelector('.world').getBoundingClientRect()
    return [
      map.left < rect.left - 100,
      Math.abs(map.right - rect.right) < 1,
      map.top <= rect.top,
      map.bottom >= rect.bottom,
    ]
  })
  expect(camera).toEqual([true, true, true, true])
  await button(page, 'Walk back to the crossroads').click()
  await page.clock.runFor(8900)
  expect(await position()).toBe(start)
  await page.keyboard.down('w')
  await page.clock.runFor(300)
  await expect(hero).toHaveAttribute('data-facing', 'up')
  await page.keyboard.up('w')
  await page.keyboard.down('s')
  await page.clock.runFor(250)
  await page.keyboard.up('s')
  await expect(hero).toHaveAttribute('data-facing', 'down')
  await page.keyboard.down('a')
  await page.clock.runFor(400)
  await page.keyboard.up('a')
  await expect(hero).toHaveAttribute('data-facing', 'left')
})

test('four roaming NPCs and the stationary merchant animate, pause and converse with keyboard focus return', async ({
  page,
}) => {
  await freeze(page)
  const actors = page.locator('.villager')
  await expect(actors).toHaveCount(5)
  const capture = () =>
    actors.evaluateAll((els) =>
      els.map((e) => [e.style.transform, e.querySelector('.sprite').style.backgroundPosition]),
    )
  const poses = []
  for (let i = 0; i < 12; i++) {
    await page.clock.runFor(310)
    poses.push(await capture())
  }
  for (let i = 0; i < 5; i++) {
    const positions = new Set(poses.map((a) => a[i][0]))
    if (villagers[i].station) expect(positions.size).toBe(1)
    else expect(positions.size).toBeGreaterThan(1)
    expect(new Set(poses.map((a) => a[i][1])).size).toBeGreaterThan(1)
  }
  await button(page, 'Pause village activity').click()
  await page.clock.runFor(50)
  const paused = await capture()
  await page.clock.runFor(800)
  expect(await capture()).toEqual(paused)
  const npc = page.locator('#npc-farmer')
  const before = await page.locator('.traveler').getAttribute('style')
  await npc.focus()
  await page.keyboard.press('Enter')
  await expect(npc).toHaveAttribute('data-selected', '')
  expect(await page.locator('.traveler').getAttribute('style')).toBe(before)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(villagers[0].lines[0])
  await button(page, 'Next').click()
  await expect(dialog).toContainText(villagers[0].lines[1])
  await page.keyboard.press('Escape')
  await expect(page.locator('.map-window')).toBeFocused()
  await button(page, 'Resume village activity').click()
  await page.clock.runFor(700)
  expect(await capture()).not.toEqual(paused)
})

test('skill tree opens without a toolbar, pans and supports practice and professional filters', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#skills')
  await expect(page.locator('main > #projects + #skills')).toBeFocused()
  await expect(page.locator('#skills + #contact')).toHaveCount(1)
  await expect(page.locator('.game-viewport #skills')).toHaveCount(0)
  const graph = page.locator('.chart-window')
  const alignment = () =>
    page.locator('.connections path[data-to]').evaluateAll((paths) =>
      paths.every((path) => {
        const end = path
          .getPointAtLength(path.getTotalLength())
          .matrixTransform(path.getScreenCTM())
        const r = document
          .querySelector('[data-id="' + path.dataset.to + '"] .medallion')
          .getBoundingClientRect()
        return Math.hypot(end.x - r.x - r.width / 2, end.y - r.y - r.height / 2) < 1
      }),
    )
  await expect(page.locator('.node')).toHaveCount(23)
  await expect(page.locator('path[data-to]')).toHaveCount(22)
  expect(await alignment()).toBe(true)
  await expect(
    page.locator('#skills .tree-tools, #skills .legend, #skills .tree-zoom'),
  ).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'List', exact: true })).toHaveCount(0)
  await page.setViewportSize({ width: 820, height: 960 })
  await graph.scrollIntoViewIfNeeded()
  expect(await alignment()).toBe(true)
  const box = await graph.boundingBox()
  const before = await graph.evaluate((e) => e.scrollLeft)
  await page.mouse.move(box.x + 200, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 110, box.y + 20, { steps: 5 })
  await page.mouse.up()
  expect(await graph.evaluate((e) => e.scrollLeft)).toBeGreaterThan(before + 50)
  expect(await alignment()).toBe(true)
  await page.setViewportSize({ width: 1280, height: 960 })
  await button(page, 'Professional view').click()
  const search = page.getByRole('searchbox', { name: 'Search skills' })
  await search.fill('Flutter')
  await expect(page.locator('.skill-details')).toContainText('JeepNi')
  await search.fill('unlisted')
  await expect(page.getByText('No matching skills')).toBeVisible()
  await button(page, 'Clear skill filters').click()
  await page.getByLabel('Skill branch').selectOption('Android & Mobile')
  await expect(page.locator('.skill-list button')).toHaveCount(3)
  await page.locator('#skills').getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('.skill-list button')).toHaveCount(21)
  await button(page, 'Explore village').click()
  await page.getByRole('link', { name: 'Skills', exact: true }).click()
  await button(page, 'Trace a route, Available').click()
  await button(page, 'East stone bridge').click()
  await button(page, 'Test a detour, Available').click()
  await button(page, 'Only Projects opens').click()
  await expect(button(page, 'Test a detour, Unlocked')).toBeVisible()
})

test('project records, screenshots and safe GitHub destinations', async ({ page }) => {
  await page.goto('/#projects')
  for (const item of projects) {
    if (!(await page.getByRole('article', { name: item.title }).count())) {
      await button(page, 'Next page').click()
    }
    const card = page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: item.title, exact: true }) })
    await expect(card.getByRole('link')).toHaveCount(0)
    await button(page, 'Flip for details on ' + item.title).click()
    await expect(card.getByRole('region')).toContainText(item.type)
    await expect(card.getByRole('region').locator('.quest-tags li')).toHaveText(item.technologies)
    if (item.achievement) await expect(card.getByRole('region')).toContainText(item.achievement)
    await expect(card.getByRole('region')).toContainText(item.fullDescription)
    await expect(card.getByRole('link', { name: /live site/i })).toHaveCount(item.liveUrl ? 1 : 0)
    const repo = card.getByRole('link', { name: item.title + ' on GitHub' })
    if (item.githubUrl) await expect(repo).toHaveAttribute('href', item.githubUrl)
    else await expect(repo).toHaveCount(0)
    await card
      .locator('img')
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
  }
})

test('touch conversation, approach, zoom, path movement and interactive skill tree at 375px', async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 375, height: 780 },
    reducedMotion: 'reduce',
  })
  try {
    await page.goto('/')
    await button(page, 'Trails').tap()
    await button(page.locator('#trail-guide'), 'Find Pip').tap()
    await expect(page.getByRole('dialog')).toContainText('Pip')
    await button(page, 'Next').tap()
    await button(page, 'Say goodbye').tap()
    await button(page, 'Walk back to the crossroads').tap()
    await button(page, 'Zoom in on player').tap()
    const view = page.locator('.map-window')
    const before = await page.locator('.traveler').getAttribute('style')
    const road = await view.evaluate((el) => {
      const r = el.querySelector('.world').getBoundingClientRect()
      return [r.x + (750 * r.width) / 1672, r.y + (705 * r.height) / 941]
    })
    await page.touchscreen.tap(...road)
    expect(await page.locator('.traveler').getAttribute('style')).not.toEqual(before)
    await button(page, 'Zoom out of village').tap()
    await expect(page.locator('#skills .tree-tools, #skills .legend')).toHaveCount(0)
    await button(page, 'Menu').tap()
    await page.getByRole('link', { name: 'Skills', exact: true }).tap()
    await button(page, 'Kotlin, Unlocked').tap()
    await expect(page.locator('.skill-details h3')).toHaveText('Kotlin')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally {
    await page.close()
  }
})
