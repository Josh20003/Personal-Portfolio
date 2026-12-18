import { test, expect } from '@playwright/test'
const button = (page, name) => page.getByRole('button', { name, exact: true })

test('Tavern life, table games, petting and keyboard return preserve the scene', async ({
  page,
}) => {
  test.setTimeout(60000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await button(page, 'Visit Bar').click()
  await expect(page.locator('.traveler.walking')).toHaveCount(1)
  await expect(page.locator('.academy')).toHaveCount(0)
  await page.locator('.academy[data-loading=false]').waitFor()
  const scene = page.locator('.arcade-room')
  await expect(scene).toBeVisible()
  await expect(scene.locator('.resident')).toHaveCount(7)
  const animations = await scene.evaluate((el) =>
    el.getAnimations({ subtree: true }).map((a) => a.animationName),
  )
  expect(animations).toEqual(
    expect.arrayContaining(['lamp-flicker', 'hearth-frames', 'host-blink', 'shot']),
  )
  await expect(scene.locator('.alex')).toHaveAttribute('data-clip', 'sleep')
  await scene.locator('.station-sign.games').click()
  await button(page.locator('.academy-panel'), 'Snake Dungeon').click()
  await expect(page.locator('.frame-game')).toBeVisible()
  await expect(scene).toHaveAttribute('data-suspended', '')
  const positions = () =>
    scene.locator('.actor').evaluateAll((list) => list.map((n) => n.style.transform))
  const before = await positions()
  await button(page, 'Start game').click()
  await expect(page.locator('.hud')).toContainText('Score 100')
  expect(await positions()).toEqual(before)
  await page.keyboard.press('Escape')
  await expect(page.locator('.frame-game')).toHaveCount(0)
  await expect(page.locator('.academy-view')).toBeFocused()
  await expect.poll(positions).not.toEqual(before)
  await scene.locator('.alex').click()
  await expect(scene.locator('.alex')).toHaveAttribute('data-clip', 'happy')
  await expect(page.getByRole('dialog')).toContainText('cuddle')
  await page.keyboard.press('Escape')
  await button(page, 'Room guide').click()
  await button(page.locator('#academy-guide'), 'Fireside stool').click()
  await expect(scene).toHaveAttribute('data-seated', '', { timeout: 12000 })
  await page.keyboard.press('ArrowRight')
  await expect(scene).not.toHaveAttribute('data-seated', '')
  await page.keyboard.press('Escape')
  await expect(page.locator('.map-window')).toBeFocused()
  expect(errors).toEqual([])
})
