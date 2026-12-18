import { test, expect } from '@playwright/test'
import { drills, reading } from '../src/data/academy.js'
import { skills } from '../src/data/skills.js'
import { projects } from '../src/data/projects.js'
import { stations } from '../src/world/skillHouse.js'

const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const panel = (page) => page.locator('.academy-panel')
const player = (page) => page.locator('.student-player')
const position = (page) => player(page).evaluate((el) => el.style.transform)
const errors = new WeakMap()
async function checkFrame(page) {
  const frame = page.locator('.map-frame')
  const outside = await frame.evaluate((el) => {
    const box = el.getBoundingClientRect()
    return [
      ...el.querySelectorAll(
        '.academy, .academy-view, .academy-overlay, .academy-panel, .academy-pad, .academy-action, .academy-title, .academy-tools',
      ),
    ]
      .filter((item) => {
        const b = item.getBoundingClientRect()
        return (
          b.width > 0 &&
          (b.left < box.left || b.top < box.top || b.right > box.right || b.bottom > box.bottom)
        )
      })
      .map((item) => item.className)
  })
  expect(outside).toEqual([])
  await expect(frame.locator('.academy')).toHaveCSS('overflow', 'clip')
}
test.beforeEach(async ({ page }) => {
  const report = []
  errors.set(page, report)
  page.on('pageerror', (e) => report.push(e.message))
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) report.push(m.text())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await button(page, 'Visit Skills').focus()
  await page.keyboard.press('Enter')
  const original = await page.locator('.map-frame').boundingBox()
  await expect(page.locator('.academy-room')).toBeVisible()
  await page.locator('.academy-room').evaluate((el) => el.decode())
  expect(
    await page
      .locator('.academy-scene')
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0)
  await expect(page.locator('.academy[data-loading=false]')).toBeVisible()
  await expect(page.locator('.academy-action,.academy-prompt')).toHaveCount(0)
  const current = await page.locator('.map-frame').boundingBox()
  expect(current.width).toEqual(original.width)
  expect(current.height).toEqual(original.height)
  await checkFrame(page)
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))
async function visit(page, id) {
  const s = stations.find((s) => s.id === id)
  if (['learned', 'practice', 'badges', 'research'].includes(id)) {
    const at = await position(page)
    await page.locator('.station-sign.' + id).click()
    expect(await position(page)).toBe(at)
    await expect(panel(page)).toHaveCount(0)
    await button(page, 'Room guide').click()
    await button(page.locator('#academy-guide'), s.name).click()
  } else await page.locator('.station-sign.' + id).click()
  await expect(panel(page).getByRole('heading', { level: 2 })).toHaveText(s.name)
}

test('the altar uses one live tree, supports filters, zoom, drag, details and restores the room', async ({
  page,
}) => {
  const atAltar = await position(page)
  await page.locator('.altar-stone').click()
  await expect(page).toHaveURL(/#skills$/)
  const dialog = page.locator('#skills')
  await expect(dialog).toBeFocused()
  await expect(panel(page)).toHaveCount(0)
  await expect(dialog.locator('.tree-tools')).toHaveCount(0)
  await button(dialog, 'Tree controls').click()
  await expect(page.locator('.skill-book')).toHaveCount(1)
  await expect(dialog.locator('.node.Locked')).toHaveCount(1)
  await expect(dialog.locator('.node.Available')).toHaveCount(1)
  await expect(dialog.locator('.node.Unlocked')).toHaveCount(
    skills.filter((s) => s.status === 'Unlocked').length,
  )
  await button(dialog, 'Zoom in').click()
  await button(dialog, 'Zoom in').click()
  await expect(dialog.locator('output')).toHaveText('120%')
  const chart = dialog.locator('.chart-window')
  const before = await chart.evaluate((el) => el.scrollTop)
  const rect = await chart.boundingBox()
  await page.mouse.move(rect.x + 18, rect.y + 185)
  await page.mouse.down()
  await page.mouse.move(rect.x + 18, rect.y + 85, { steps: 5 })
  await page.mouse.up()
  expect(await chart.evaluate((el) => el.scrollTop)).toBeGreaterThan(before)
  await button(dialog, 'Zoom out').click()
  await button(dialog, 'List').click()
  await dialog.getByRole('combobox').selectOption('Programming')
  await expect(dialog.locator('.skill-list button')).toHaveCount(
    skills.filter((s) => s.category === 'Programming').length,
  )
  await dialog.getByRole('searchbox').fill('type')
  await expect(dialog.locator('.skill-list button')).toHaveText('TypeScript')
  await expect(dialog.locator('.skill-details h3')).toHaveText('TypeScript')
  await button(dialog, 'Reset').click()
  await button(dialog, 'Tree').click()
  await dialog.locator('[data-id="trace"]').click()
  await button(dialog, 'East stone bridge').click()
  await expect(dialog.locator('.node.Locked')).toHaveCount(0)
  await button(dialog, 'Hide tree controls').click()
  await page.getByRole('link', { name: 'Return to Skill House' }).click()
  await expect(page.locator('#skills .node.Locked')).toHaveCount(0)
  await expect(page.locator('#skills .tree-tools')).toHaveCount(0)
  expect(await position(page)).toBe(atAltar)
  await expect(page.locator('.academy-view')).toBeFocused()
  await page.locator('.station-sign.tree').click()
  await expect(page).toHaveURL(/#skills$/)
  await expect(dialog).toBeFocused()
  await expect(page.locator('.academy-scene')).toHaveAttribute('data-suspended', '')
})

test('both desks, achievement display and mentor use the portfolio data', async ({ page }) => {
  await visit(page, 'learned')
  const dialog = panel(page)
  await expect(dialog.locator('summary')).toHaveCount(
    skills.filter((s) => s.status === 'Unlocked').length,
  )
  await dialog.getByRole('combobox').selectOption('Database')
  await expect(dialog.locator('summary')).toHaveText(['MySQL', 'PostgreSQL', 'Supabase'])
  await dialog.locator('summary').first().click()
  await expect(dialog.getByText(skills.find((s) => s.id === 'mysql').application)).toBeVisible()
  await button(dialog, 'Close station').click()
  await visit(page, 'badges')
  await expect(dialog.locator('article h3')).toHaveText(projects.map((p) => p.title))
  await expect(dialog.getByRole('link')).toHaveCount(projects.filter((p) => p.githubUrl).length)
  await page.keyboard.press('Escape')
  await visit(page, 'research')
  expect(await dialog.locator('a').evaluateAll((links) => links.map((a) => a.href))).toEqual(
    reading.map((r) => r.url),
  )
  await page.keyboard.press('Escape')
  await visit(page, 'mentor')
  await expect(dialog).toContainText('Welcome, adventurer')
  await button(dialog, 'Next').click()
  await expect(dialog).toContainText('open book')
  await button(dialog, 'Next').click()
  await button(dialog, 'Next').click()
  await button(dialog, 'Finish').click()
  await expect(panel(page)).toHaveCount(0)
  await expect(player(page)).toBeVisible()
})

test('three practice rounds offer feedback, score and retries without unlocking the tree', async ({
  page,
}) => {
  await visit(page, 'practice')
  const dialog = panel(page)
  for (const round of drills) {
    await dialog.getByRole('button', { name: new RegExp(round.level) }).click()
    for (const [index, task] of round.tasks.entries()) {
      const choice = index === 0 ? (task.correct + 1) % task.options.length : task.correct
      await button(dialog, task.options[choice]).click()
      await expect(dialog.getByRole('status')).toContainText(task.explanation)
      await expect(dialog.getByRole('status')).toContainText(
        index === 0 ? 'Incorrect.' : 'Correct.',
      )
      await button(
        dialog,
        index === round.tasks.length - 1 ? 'See results' : 'Next question',
      ).click()
    }
    await expect(dialog.getByRole('status')).toContainText('2 / 3')
    await button(dialog, 'Change difficulty').click()
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.locator('.station-sign.tree').click()
  await expect(page.locator('#skills .node.Locked')).toHaveCount(1)
})

test('walking, running, altar collision, floor taps, sound controls and escape transitions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await expect(page.locator('.student-player.running')).toHaveCount(1)
  await expect(page.locator('.station-sign.tree')).toHaveAttribute('data-near', '')
  await expect(page.locator('.student-player.walking')).toHaveCount(0)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await expect(player(page)).toHaveAttribute('data-facing', 'up')
  const stopped = await position(page)
  await page.keyboard.press('e')
  await expect(page.locator('#skills')).toBeFocused()
  await page.getByRole('link', { name: 'Return to Skill House' }).click()
  expect(await position(page)).toBe(stopped)
  await page.locator('.academy-view').click({ position: { x: 359, y: 337 } })
  await expect.poll(() => position(page)).not.toBe(stopped)
  await button(page, 'Audio settings').click()
  await expect(button(page, 'Hearth & magic')).toHaveAttribute('aria-pressed', 'false')
  await button(page, 'Hearth & magic').click()
  await expect(button(page, 'Hearth & magic')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Hearth & magic').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.academy')).toBeVisible()
  await page.locator('.academy-view').focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('.academy')).toHaveCount(0)
})

test.describe('touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('the camera follows touch movement, all destinations can be reached, and panels fit', async ({
    page,
  }) => {
    const start = await position(page)
    const pad = button(page, 'Walk up')
    await pad.hover()
    await page.mouse.down()
    await expect.poll(() => position(page)).not.toBe(start)
    await page.mouse.up()
    for (const [i, id] of [
      'practice',
      'badges',
      'tree',
      'research',
      'mentor',
      'learned',
    ].entries()) {
      if (i === 2) await page.setViewportSize({ width: 320, height: 568 })
      if (i === 4) await page.setViewportSize({ width: 768, height: 1024 })
      const s = stations.find((s) => s.id === id)
      await button(page, 'Room guide').tap()
      await button(page.locator('#academy-guide'), s.name).tap()
      if (id === 'tree') {
        await expect(page.locator('#skills')).toBeFocused()
        await page.getByRole('link', { name: 'Return to Skill House' }).tap()
        continue
      }
      await expect(panel(page)).toBeVisible()
      await checkFrame(page)
      expect(
        await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1)
      await button(panel(page), 'Close station').tap()
    }
    await button(page, 'Room guide').tap()
    await button(page.locator('#academy-guide'), 'Entrance').tap()
    await expect(page.locator('.academy')).toHaveCount(0)
  })
})
