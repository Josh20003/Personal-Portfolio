import { test, expect } from '@playwright/test'
import { fresh, key } from '../src/dungeon/progress.js'

test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
test.describe.configure({ mode: 'parallel' })
const button = (root, name) => root.getByRole('button', { name, exact: true })
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
const shop = (page) => page.getByRole('dialog', { name: 'Nico’s Stall' })
async function home(page, gold) {
  await page.goto('/')
  await page.locator('.map-frame').evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    window.originalFrame = el
  })
  if (gold !== undefined) {
    const p = fresh('Mage', 36)
    p.hp = 21
    p.gold = gold
    await page.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify(p)), [key, p])
  }
}
async function browse(page) {
  await page.locator('#npc-trader').tap()
  await expect(page.locator('#speech')).toContainText('Fresh bread')
  await page.keyboard.press('e')
  await expect(shop(page)).toBeVisible()
}
async function fits(page) {
  const issues = await shop(page).evaluate((node) => {
    const r = node.getBoundingClientRect(),
      b = node.closest('.game-viewport').getBoundingClientRect()
    return {
      same: window.originalFrame === node.closest('.map-frame'),
      inside: b.top <= r.top && b.left <= r.left && b.bottom >= r.bottom && b.right >= r.right,
      overflow: [
        node,
        ...node.querySelectorAll('.shop-detail,.shop-shelves,.shop-heading,.shop-tabs'),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className),
    }
  })
  expect(issues).toEqual({ same: true, inside: true, overflow: [] })
}
test('browse with no save, then go to class selection without creating a character', async ({
  page,
}) => {
  await home(page)
  await browse(page)
  await expect(shop(page).locator('.shop-shelves button')).toHaveCount(10)
  await expect(shop(page)).toContainText('Choose a class')
  await button(shop(page), 'Visit dungeon').click()
  await expect(page.locator('.d-choose')).toBeVisible()
  expect(await saved(page)).toBeNull()
})
test('confirmed orders persist in the dungeon pack, charge once and actually heal', async ({
  page,
}) => {
  await home(page, 26)
  await browse(page)
  const market = shop(page)
  await button(market, 'Ingredients').click()
  await expect(market.locator('.shop-shelves button')).toHaveCount(4)
  await button(market, 'Potions').click()
  await expect(market.locator('.shop-shelves button')).toHaveCount(2)
  await button(market, 'Food').click()
  await button(market, 'Increase quantity').click()
  await expect(market).toContainText('Total · 20 gold')
  await button(market, 'Buy').click()
  await button(market, 'Cancel').click()
  expect((await saved(page)).gold).toBe(26)
  await button(market, 'Buy').click()
  await button(market, 'Confirm').evaluate((btn) => {
    btn.click()
    btn.click()
  })
  await expect(market).toContainText('Purchase successful!')
  await expect(market.locator('.shop-stock')).toContainText('In stock 6')
  await expect(market.locator('.shop-gold')).toContainText('6 gold')
  await market.getByRole('button', { name: /Apple/ }).click()
  await expect(market).toContainText('Not enough gold!')
  await expect(button(market, 'Buy')).toBeDisabled()
  await page.reload()
  await browse(page)
  await expect(market.locator('.shop-stock')).toContainText('In pack 2')
  await expect(market.locator('.shop-stock')).toContainText('In stock 6')
  await button(market, 'Close shop').click()
  await expect(page.locator('.map-window')).toBeFocused()
  await button(page, 'Trails').click()
  await button(page.locator('#trail-guide'), 'Dungeon').click()
  const dungeon = page.locator('.chronicles')
  await button(dungeon, 'Continue').click()
  await button(dungeon, 'Inventory').click()
  await button(dungeon, 'Bread').click()
  await expect(dungeon).toContainText('Restore 18%')
  await button(dungeon, 'Eat').click()
  const hero = await saved(page)
  expect(hero.gold).toBe(6)
  expect(hero.hp).toBe(37)
  expect(hero.stock.bread).toBe(1)
})
test('counter prompts, sunset notice, closed nights and one dawn refill', async ({ page }) => {
  await home(page, 200)
  const setTime = async (value) => {
    await button(page, 'World settings').click()
    await page.locator('#world-settings select').first().selectOption(value)
    await button(page, 'Done').click()
  }
  await button(page, 'Trails').click()
  await button(page, 'Food stall').click()
  await expect(page.locator('.farm-controls')).toContainText('Talk to Nico')
  await page.keyboard.press('e')
  await expect(page.locator('.dialogue')).toContainText('Nico')
  await page.keyboard.press('Escape')
  await setTime('sunset')
  await expect(page.locator('.stall-hours')).toContainText('Closing soon')
  await button(page, 'Browse shop').click()
  const market = shop(page)
  await market.getByRole('button', { name: /Cooked Meat/ }).click()
  for (let i = 0; i < 2; i++) await button(market, 'Increase quantity').click()
  await expect(button(market, 'Increase quantity')).toBeDisabled()
  await button(market, 'Buy').click()
  await button(market, 'Confirm').click()
  await expect(market).toContainText('Sold out')
  await expect(button(market, 'Out of stock')).toBeDisabled()
  await page.keyboard.press('Escape')
  await setTime('night')
  await expect(button(page, 'Browse shop')).toHaveCount(0)
  await page.locator('#npc-trader').click()
  await expect(page.locator('.dialogue')).toContainText('closed for the night')
  await page.keyboard.press('e')
  await expect(market).toHaveCount(0)
  await page.keyboard.press('Escape')
  await setTime('morning')
  await browse(page)
  await market.getByRole('button', { name: /Cooked Meat/ }).click()
  await expect(market.locator('.shop-stock')).toContainText('In stock 3')
  await expect(market.locator('.shop-stock')).toContainText('In pack 3')
})
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [768, 1024],
  [1440, 900],
]) {
  test('touch checkout fits the unchanged game frame at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await home(page, 100)
    await browse(page)
    await fits(page)
    const market = shop(page)
    await button(market, 'Ingredients').tap()
    await market.getByRole('button', { name: /Fish/ }).tap()
    await fits(page)
    await button(market, 'Buy').tap()
    await fits(page)
    await button(market, 'Confirm').tap()
    await expect(market).toContainText('Purchase successful!')
    await fits(page)
    expect((await saved(page)).stock.fish).toBe(1)
    if (await button(market, 'Back to items').isVisible())
      await button(market, 'Back to items').tap()
    await button(market, 'Close shop').tap()
    await expect(page.locator('.map-window')).toBeFocused()
  })
}
