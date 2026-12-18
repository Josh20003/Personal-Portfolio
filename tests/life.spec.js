import { test, expect } from '@playwright/test'

const button = (p, name) => p.getByRole('button', { name, exact: true })
const issues = new WeakMap()
test.beforeEach(({ page }) => {
  const errors = []
  issues.set(page, errors)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
})
test.afterEach(({ page }) => expect(issues.get(page)).toEqual([]))

async function start(page) {
  await page.addInitScript(() => {
    Math.random = () => 0.1
  })
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await page.goto('/')
  await page.locator('.world[data-ready=true]').waitFor()
  // Let the real browser deliver visibility before advancing the simulation clock.
  await page.locator('.map-frame').evaluate(
    (el) =>
      new Promise((resolve) => {
        const observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            observer.disconnect()
            resolve(true)
          }
        })
        observer.observe(el)
      }),
  )
}
test('Alex chases Bryn and Nico stays behind the counter throughout', async ({ page }) => {
  test.setTimeout(90000)
  await start(page)
  const alex = page.locator('#dog-alex'),
    georgy = page.locator('#dog-georgy'),
    merchant = page.locator('#npc-trader'),
    guard = page.locator('#npc-guard')
  const station = await merchant.getAttribute('style')
  const run = (ms) => page.clock.runFor(ms)
  await run(3000)
  await expect(georgy).toHaveAttribute('data-clip', 'run')
  await expect(alex).toHaveAttribute('data-clip', 'sleep')
  const initial = await georgy.getAttribute('style')
  await run(500)
  expect(await georgy.getAttribute('style')).not.toBe(initial)
  await run(2500)
  await expect(georgy).toHaveAttribute('data-state', 'exploring')
  await run(2100)
  await expect(alex).toHaveAttribute('data-clip', 'wake')
  await run(1250)
  await expect(alex).toHaveAttribute('data-clip', 'stretch')
  await run(5000)
  await expect(alex).toHaveAttribute('data-state', 'wandering')
  await run(12000)
  await expect(georgy).toHaveAttribute('data-clip', 'eat')
  await run(4100)
  await expect(guard).toHaveAttribute('data-reaction', 'surprised')
  await expect(alex).toHaveAttribute('data-state', 'chasing')
  await run(1200)
  await expect(guard).toHaveAttribute('data-reaction', 'fleeing')
  await expect(guard).toHaveClass(/running/)
  await expect(alex).toHaveAttribute('data-clip', 'chase')
  const places = await Promise.all([guard, alex].map((el) => el.getAttribute('style')))
  await run(500)
  for (const [i, el] of [guard, alex].entries())
    expect(await el.getAttribute('style')).not.toBe(places[i])
  await run(3400)
  await expect(guard).toHaveAttribute('data-reaction', '')
  await expect(alex).toHaveAttribute('data-state', 'returning')
  await expect(merchant).toHaveAttribute('data-reaction', '')
  await expect(merchant).toHaveAttribute('style', station)
})
test('the guide disables a bench occupied by a villager and reopens it when they leave', async ({
  page,
}) => {
  await start(page)
  await page.clock.runFor(14500)
  const scout = page.locator('#npc-scout')
  await expect(scout).toHaveAttribute('data-activity', 'seated')
  await expect(button(page, 'Ridge bench')).toBeDisabled()
  await button(page, 'Trails').click()
  await expect(button(page, 'Ridge bench (occupied)')).toBeDisabled()
  await button(page, 'Close').click()
  await page.clock.runFor(7000)
  await expect(scout).not.toHaveAttribute('data-activity', 'seated')
  await expect(button(page, 'Ridge bench')).toBeEnabled()
})
test('sprinting uses all four running frames and petting Georgy starts a follow', async ({
  page,
}) => {
  await start(page)
  await page.locator('.map-window').focus()
  const player = page.locator('.traveler')
  await page.keyboard.down('Shift')
  await page.keyboard.down('ArrowRight')
  const poses = new Set()
  for (let i = 0; i < 7; i++) {
    await page.clock.runFor(64)
    poses.add(await player.getAttribute('data-frame'))
  }
  expect(poses).toEqual(new Set(['6', '7', '8', '9']))
  await page.keyboard.up('ArrowRight')
  await page.keyboard.up('Shift')
  await page.clock.runFor(120)
  await expect(player).toHaveAttribute('data-frame', /^[01]$/)
  await button(page, 'Trails').click()
  await button(page, 'Find Georgy').click()
  await page.clock.runFor(2400)
  await expect(page.getByRole('dialog')).toContainText('Belgian Malinois')
  await expect(player).toHaveAttribute('data-frame', '10')
  await button(page, 'Pet Georgy').click()
  await expect(page.locator('#dog-georgy')).toHaveAttribute('data-clip', 'happy')
  await expect(page.locator('.pet-portrait')).toHaveAttribute('data-action', 'pet')
  await button(page, 'Back to village').click()
  await expect(page.locator('.map-window')).toBeFocused()
  await page.keyboard.down('ArrowRight')
  await page.clock.runFor(2700)
  await page.keyboard.up('ArrowRight')
  await expect(page.locator('#dog-georgy')).toHaveAttribute('data-state', 'following')
})
test('water, spray, mill, foliage and wildlife animate and respect world preferences', async ({
  page,
}) => {
  await page.goto('/')
  const world = page.locator('.world')
  const sample = () =>
    page.evaluate(() =>
      [
        '.current',
        '.cascade',
        '.pool',
        '.foam',
        '.spray',
        '.sails',
        '.ivy',
        '.canopy',
        '.bud',
        '.butterfly',
        '.tuft',
        '.mote',
      ].map((s) => {
        const el = document.querySelector(s),
          animation = el.getAnimations()[0]
        return [s, animation?.playState, animation?.currentTime]
      }),
    )
  const a = await sample()
  await expect
    .poll(async () =>
      (await sample()).every(([, state, time], i) => state === 'running' && time > a[i][2]),
    )
    .toBe(true)
  await expect(page.locator('.mill-base')).toHaveCSS('transform', 'none')
  await button(page, 'World settings').click()
  await page.getByRole('radio', { name: /Balanced/ }).check()
  await expect(world).toHaveAttribute('data-detail', 'balanced')
  await expect(page.locator('.butterfly').first()).toBeHidden()
  await expect(page.locator('.current').first()).toBeVisible()
  await page.getByRole('radio', { name: /Still world/ }).check()
  await expect(page.locator('.environment svg')).toBeHidden()
  await expect(page.locator('.sails')).toHaveCSS('animation-play-state', 'paused')
  await page.getByLabel('Let the dogs roam').uncheck()
  await page.getByLabel('Always run').check()
  await button(page, 'Done').click()
  await page.reload()
  await expect(world).toHaveAttribute('data-detail', 'still')
  const dog = page.locator('#dog-georgy'),
    npc = page.locator('#npc-farmer')
  const pos = await dog.getAttribute('style'),
    before = await npc.getAttribute('style')
  await expect.poll(() => npc.getAttribute('style')).not.toBe(before)
  await page.locator('.map-window').focus()
  await page.keyboard.down('d')
  await expect(page.locator('.traveler')).toHaveClass(/running/)
  await page.keyboard.up('d')
  await button(page, 'World settings').click()
  await expect(page.getByLabel('Let the dogs roam')).not.toBeChecked()
  await expect(page.getByLabel('Always run')).toBeChecked()
  expect(await dog.getAttribute('style')).toBe(pos)
  await page.getByRole('radio', { name: /Full life/ }).check()
  await page.getByLabel('Let the dogs roam').check()
  await button(page, 'Done').click()
  await expect(page.locator('.sails')).toHaveCSS('animation-play-state', 'running')
  await expect.poll(() => dog.getAttribute('style')).not.toBe(pos)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(world).toHaveAttribute('data-detail', 'still')
  await expect(button(page, 'Resume village activity')).toBeVisible()
})
test('desktop compass distinguishes targets, pulses, supports drag and leaves text native', async ({
  page,
}) => {
  await page.goto('/')
  const cursor = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).cursor)
  const kinds = await Promise.all(['.map-window', '.house', '.dog', '.terminal-button'].map(cursor))
  expect(new Set(kinds).size).toBe(4)
  for (const value of kinds) expect(value).toContain('16 16,')
  expect(kinds).not.toContain(await cursor('.villager'))
  expect(await cursor('.headline')).toBe('text')
  expect(await cursor('#projects input[type="search"]')).toBe('text')
  // Measure the short pulse in its initiating event, before the browser
  // can finish the animation while the test process is waiting for a reply.
  await page.evaluate(() => {
    window.addEventListener(
      'pointerdown',
      () => {
        window.pulseCount = document.querySelector('.compass-ring').getAnimations().length
      },
      { once: true },
    )
  })
  await page.locator('.map-window').click({ position: { x: 15, y: 15 } })
  expect(await page.evaluate(() => window.pulseCount)).toBe(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#skills')
  await expect(page.locator('#skills .tree-tools')).toHaveCount(0)
  const graph = page.locator('.chart-window')
  await graph.scrollIntoViewIfNeeded()
  const box = await graph.boundingBox()
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  expect(await cursor('.chart-window')).toContain('16 16, grabbing')
  await page.mouse.up()
  await expect(page.locator('#skills .tree-zoom')).toHaveCount(0)
  await page.locator('.node[data-id="pg"]').hover()
  await expect(page.locator('#tip-pg')).toBeVisible()
  await expect(page.locator('#tip-pg')).toContainText('SQL queries')
  await expect(page.locator('.hot [data-to="supabase"]')).toHaveCount(1)
  await button(page, 'PostgreSQL, Unlocked').focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('#tip-pg')).toBeHidden()
  await button(page, 'PostgreSQL, Unlocked').click()
  await page.locator('.branch-links').getByText('Supabase').click()
  await expect(page.locator('.skill-details h3')).toHaveText('Supabase')
  await button(page, 'Professional view').click()
  await expect(page.locator('.compass-ring')).toHaveCount(0)
  expect(await cursor('.terminal-button')).toBe('pointer')
})

test.describe('phone', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 568 },
    reducedMotion: 'reduce',
  })
  test('sleeping Alex can be left alone, woken and petted with touch or keyboard', async ({
    page,
  }) => {
    await page.goto('/')
    const alex = page.locator('#dog-alex')
    await expect(page.locator('.world')).toHaveAttribute('data-detail', 'still')
    expect(await alex.evaluate((el) => getComputedStyle(el).cursor)).toBe('pointer')
    await alex.tap()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Shih Tzu')
    await expect(dialog).toBeInViewport({ ratio: 1 })
    await button(page, 'Let him sleep').tap()
    await expect(alex).toHaveAttribute('data-clip', 'sleep')
    await page.keyboard.press('e')
    await button(page, 'Wake Alex').tap()
    await expect(alex).toHaveAttribute('data-clip', 'stretch')
    await button(page, 'Pet Alex').tap()
    await expect(dialog).toContainText('cuddle')
    await expect(alex).toHaveAttribute('data-clip', 'happy')
    await expect(page.locator('.pet-portrait .sprite')).toHaveCSS('animation-name', 'none')
    await page.keyboard.press('Escape')
    await expect(page.locator('.map-window')).toBeFocused()
    await button(page, 'Trails').tap()
    await button(page, 'Find Georgy').tap()
    await button(page, 'Pet Georgy').tap()
    await expect(dialog).toContainText('happy lick')
    await button(page, 'Back to village').tap()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})
