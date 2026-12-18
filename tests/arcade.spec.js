import { test, expect } from '@playwright/test'

const control = (page, name) => page.getByRole('button', { name, exact: true })
function head(page) {
  return page.getByLabel('Snake board').evaluate((canvas) => {
    const ctx = canvas.getContext('2d')
    const frame = ctx.getImageData(0, 0, 320, 320).data
    for (let cell = 0; cell < 400; cell++) {
      const offset = 4 * ((Math.floor(cell / 20) * 16 + 7) * 320 + (cell % 20) * 16 + 7)
      if (frame[offset] === 171 && frame[offset + 1] === 249) return cell
    }
    return -1
  })
}

test.use({ reducedMotion: 'reduce' })

test('game input respects the page, advances, scores, pauses and saves a new best', async ({
  page,
}) => {
  await page.goto('/')
  await expect(control(page, 'Visit About')).toBeVisible()
  // Test both the unhandled body event and native scrolling from a focused link.
  // Chrome can discard the first scroll on a cold load even when the event wasn't canceled.
  await page.locator('.land').evaluate((image) => image.decode())
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.hasFocus() && document.body.scrollHeight > innerHeight)
  await page.evaluate(() => {
    window.addEventListener(
      'keydown',
      (event) => {
        window.pageArrow = [event.key, event.defaultPrevented]
      },
      { once: true },
    )
  })
  await page.keyboard.press('ArrowDown')
  expect(await page.evaluate(() => window.pageArrow)).toEqual(['ArrowDown', false])
  await page.getByRole('link', { name: 'Village', exact: true }).focus()
  await expect
    .poll(
      async () => {
        await page.keyboard.press('ArrowDown', { delay: 90 })
        return page.evaluate(() => window.scrollY)
      },
      { intervals: [250, 500, 1000] },
    )
    .toBeGreaterThan(0)
  await page.goto('/#arcade')
  await expect(control(page, 'Start game')).toBeInViewport()
  await page.keyboard.press('Space')
  await expect(control(page, 'Pause')).toBeVisible()
  await expect(page.locator('.hud')).toContainText('Score 100')
  await control(page, 'Pause').click()
  const stopped = await head(page)
  await expect(control(page, 'Resume')).toBeVisible()
  await page.keyboard.press('Space')
  await expect.poll(() => head(page)).not.toBe(stopped)
  await control(page, 'Restart').click()
  await expect(page.locator('.hud')).toContainText('Score 0')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(control(page, 'Resume')).toBeVisible()
  await page.reload()
  await expect(page.locator('.hud')).toContainText(/Best [1-9]\d{2,}/)
  await control(page, 'Start game').click()
  await control(page, 'Open terminal').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(control(page, 'Resume')).toBeVisible()
})

test('opening the terminal pauses Snake before its lazy module finishes loading', async ({
  page,
}) => {
  const { promise, resolve } = Promise.withResolvers()
  await page.route('**/assets/TerminalModal-*.js', async (route) => {
    await promise
    await route.continue()
  })
  await page.goto('/#arcade')
  await control(page, 'Start game').click()
  await expect(control(page, 'Pause')).toBeVisible()
  try {
    await control(page, 'Open terminal').click()
    await expect(page.getByText('Opening terminal…')).toBeAttached()
    await expect(control(page, 'Resume')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  } finally {
    resolve()
  }
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(control(page, 'Resume')).toBeVisible()
})

test('one step per tick, no double restart, no movement while paused and no keyboard theft', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/#arcade')
  await expect(control(page, 'Start game')).toBeInViewport()
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await control(page, 'Start game').click()
  await control(page, 'Restart').click()
  await control(page, 'Restart').click()
  await page.keyboard.press('ArrowLeft')
  await page.clock.runFor(180)
  await expect.poll(() => head(page)).toBe(211)
  await page.keyboard.press('w')
  await page.clock.runFor(180)
  await expect.poll(() => head(page)).toBe(191)
  await page.keyboard.press('Space')
  await page.clock.runFor(1000)
  expect(await head(page)).toBe(191)
  await control(page, 'Resume').click()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search projects or tools' }).fill('React app')
  await page.keyboard.press('Space')
  await expect(page.getByRole('searchbox', { name: 'Search projects or tools' })).toHaveValue(
    'React app ',
  )
  await expect(page.locator('.frame-game')).toHaveCount(0)
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 760 } })
  test('touch navigation and D-pad steer the running game', async ({ page }) => {
    await page.goto('/')
    await control(page, 'Trails').tap()
    await control(page.locator('#trail-guide'), 'Bar').tap()
    await control(page, 'Room guide').tap()
    await control(page.locator('#academy-guide'), 'Games table').tap()
    await control(page.locator('.academy-panel'), 'Snake Dungeon').tap()
    await control(page, 'Start game').tap()
    await control(page, 'Move up').tap()
    await expect.poll(async () => Math.floor((await head(page)) / 20)).toBeLessThan(10)
    await control(page, 'Pause').tap()
    await expect(control(page, 'Resume')).toBeVisible()
  })
})

test('a deterministic pickup sequence reaches game over and restarts cleanly', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.goto('/#arcade')
  await expect(control(page, 'Start game')).toBeInViewport()
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  // After cell 214 the first four occupied cells precede 215 in the free-cell list.
  await page.evaluate(() => {
    Math.random = () => 211.5 / 396
  })
  await control(page, 'Start game').click()
  for (let i = 0; i < 5; i++) {
    await page.clock.runFor(175)
    await expect.poll(() => head(page)).toBe(211 + i)
  }
  await expect(page.locator('.hud')).toContainText('Score 200')
  for (const key of ['ArrowUp', 'ArrowLeft', 'ArrowDown']) {
    await page.keyboard.press(key)
    await page.clock.runFor(160)
  }
  await expect(page.getByText('Game over')).toBeVisible()
  await control(page, 'Play again').click()
  await expect(page.locator('.hud')).toContainText('Score 0')
  await expect(page.locator('.hud')).toContainText('Best 200')
  await expect.poll(() => head(page)).toBe(210)
})
