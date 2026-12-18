import { test, expect } from '@playwright/test'
import { key, fresh } from '../src/dungeon/progress.js'
import { reward } from '../src/data/harvest.js'
const button = (page, name) => page.getByRole('button', { name, exact: true })
test.use({ hasTouch: true, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.locator('.land').evaluate(async (e) => {
    await e.decode()
    await document.fonts.ready
  })
  await page
    .locator('.map-frame')
    .evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
})
test('About keeps the illustrated desk and profile without the desk target. Contact still has its board', async ({
  page,
}) => {
  await button(page, 'Visit About').press('Enter')
  await expect(button(page, 'Character profile')).toBeVisible()
  await expect(page.locator('[data-stop="notice"]')).toHaveCount(0)
  await button(page, 'Room guide').tap()
  await expect(page.locator('#academy-guide')).not.toContainText('Reading desk')
  await page.keyboard.press('Escape')
  await button(page, 'Return to village').tap()
  await button(page, 'Visit Contact').press('Enter')
  await expect(button(page, 'Message board')).toBeVisible()
})
for (const width of [390, 1440])
  test('Pip, proximity, field cuts and a single reward at ' + width, async ({ page }) => {
    test.setTimeout(50000)
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(
      ([key, p]) => localStorage.setItem(key, JSON.stringify(p)),
      [key, fresh('Swordsman')],
    )
    await button(page, 'Trails').tap()
    await button(page, 'Windmill').tap()
    await expect(button(page, 'E Talk to Pip')).toBeVisible()
    await page.keyboard.press('e')
    await expect(page.getByRole('dialog')).toContainText('Help Pip harvest the wheat')
    await button(page, 'Help Pip').tap()
    const field = page.locator('.farm-field')
    for (let i = 1; i <= 5; i++) {
      await expect(field).toHaveAttribute('data-ripe', String(9 - i))
      if (i === 2) {
        await page.reload()
        await expect(field).toHaveAttribute('data-ripe', '7')
      }
      if (i === 5) break
      const harvest = page.locator('.farm-harvest')
      await expect(harvest).toContainText(i + '/5')
      await expect(harvest).toBeInViewport()
      if (i === 1) {
        const box = await field.boundingBox()
        await page.touchscreen.tap(box.x + (box.width * 104) / 260, box.y + (box.height * 95) / 181)
      } else await harvest.tap()
    }
    await expect(page.locator('.farm-award')).toContainText(reward.item)
    await expect
      .poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)).gold, key))
      .toBe(reward.gold)
    await page.reload()
    await button(page, 'Trails').tap()
    await button(page, 'Find Pip').tap()
    await expect(page.getByRole('dialog')).toContainText(reward.item)
    await expect(button(page, 'Help Pip')).toHaveCount(0)
    const after = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
    expect([after.xp, after.gold, after.wheatBrooch]).toEqual([reward.xp, reward.gold, true])
  })
