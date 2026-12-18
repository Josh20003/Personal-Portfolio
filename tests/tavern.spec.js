import { test, expect } from '@playwright/test'
import { fresh, key } from '../src/dungeon/progress.js'
import { stats } from '../src/dungeon/items.js'

test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
test.describe.configure({ mode: 'parallel' })
const btn = (scope, name) => scope.getByRole('button', { name, exact: true })
const read = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)

async function visit(page, gold) {
  await page.goto('/')
  if (gold !== undefined) {
    const p = fresh('Mage', 41)
    p.gold = gold
    p.hp = 9
    p.mp = 5
    await page.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify(p)), [key, p])
  }
  await page.locator('.map-frame').evaluate(async (el) => {
    await document.fonts.ready
    window.frameBefore = el
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
  await btn(page, 'Visit Bar').press('Enter')
  await page.locator('.academy[data-loading=false]').waitFor()
  await btn(page, 'Room guide').tap()
  await btn(page.locator('#academy-guide'), 'Bartender').tap()
  const menu = page.getByRole('dialog', { name: 'Bartender' })
  await expect(menu.locator('.tavern-tabs')).toBeVisible()
  return menu
}
test('the three complimentary dishes work without a save and supplies require a character', async ({
  page,
}) => {
  const menu = await visit(page)
  for (const dish of ['Mushroom Stew', 'Honey Oat Bread', 'Spiced Apple Cider']) {
    if (dish.includes('Cider')) await btn(menu, 'Drinks').tap()
    await btn(menu, 'Order ' + dish).tap()
    await expect(menu.locator('.tavern-total')).toContainText('On the house')
    await btn(menu, 'Confirm order').tap()
    await expect(menu.getByRole('status')).toContainText(dish)
  }
  await btn(menu, 'Adventurer Supplies').tap()
  await btn(menu, 'Buy Mana Potion').tap()
  await expect(menu.getByRole('alert')).toContainText('Choose a class')
  await expect(btn(menu, 'Confirm')).toBeDisabled()
  expect(await read(page)).toBeNull()
})
test('cancel, buy multiple, rest and reject unaffordable orders against the saved character', async ({
  page,
}) => {
  const menu = await visit(page, 32)
  const original = await read(page)
  await btn(menu, 'Adventurer Supplies').tap()
  const potion = btn(menu, 'Buy Mana Potion')
  await potion.tap()
  await btn(menu, 'Increase quantity').click()
  await expect(menu.locator('.tavern-total')).toContainText('16 gold')
  await page.keyboard.press('Escape')
  await expect(potion).toBeFocused()
  expect(await read(page)).toEqual(original)
  await potion.tap()
  await btn(menu, 'Increase quantity').click()
  await btn(menu, 'Confirm').evaluate((el) => {
    el.click()
    el.click()
  })
  await expect(menu.locator('.tavern-purse')).toContainText('16 gold')
  const paid = await read(page)
  expect(paid.stock.focus).toBe(original.stock.focus + 2)
  expect(paid.market).toEqual(original.market)
  await btn(menu, 'Rest by the Hearth').tap()
  await expect(menu.locator('.tavern-count')).toHaveCount(0)
  await btn(menu, 'Confirm rest').tap()
  const rested = await read(page)
  expect(rested.hp).toBe(stats(rested).hp)
  expect(rested.mp).toBe(stats(rested).mp)
  expect(rested.stock).toEqual(paid.stock)
  expect(rested.gold).toBe(8)
  await btn(menu, 'Buy Ember Tonic').tap()
  await expect(btn(menu, 'Increase quantity')).toBeDisabled()
  await btn(menu, 'Confirm').tap()
  await btn(menu, 'Buy Health Potion').tap()
  await expect(btn(menu, 'Confirm')).toBeDisabled()
  await expect(menu.getByRole('alert')).toContainText('Not enough gold')
  await btn(menu, 'Cancel').tap()
  await btn(menu, 'Close station').tap()
  await expect(page.locator('.academy-view')).toBeFocused()
  await page.reload()
  expect((await read(page)).gold).toBe(0)
  expect((await read(page)).stock.fury).toBe(original.stock.fury + 1)
})
test('a long balance leaves Close and keyboard navigation available on phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const menu = await visit(page, 100000000)
  const close = btn(menu, 'Close station')
  await expect(close).toBeInViewport({ ratio: 0.99 })
  await expect(menu.locator('.tavern-purse')).toContainText('100000000')
  await close.focus()
  await page.keyboard.press('Shift+Tab')
  await expect(btn(menu, 'Order Honey Oat Bread')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await close.tap()
  await expect(page.locator('.academy-view')).toBeFocused()
})
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [768, 1024],
  [1440, 900],
]) {
  test(
    'tavern header and checkout stay inside the original frame at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height })
      const menu = await visit(page, 24)
      const fixed = await menu.locator('.tavern-host').boundingBox()
      const frame = await page.locator('.map-frame').boundingBox()
      async function fits() {
        const fits = await menu.evaluate((node) => {
          const viewport = node.closest('.game-viewport').getBoundingClientRect()
          const panel = node.getBoundingClientRect()
          return (
            node.closest('.map-frame') === window.frameBefore &&
            panel.top >= viewport.top &&
            panel.bottom <= viewport.bottom &&
            panel.left >= viewport.left &&
            panel.right <= viewport.right &&
            [
              node,
              ...node.querySelectorAll(
                '.tavern-list,.tavern-review,.tavern-host,.tavern-tabs,.tavern-card,.tavern-ticket',
              ),
            ].every((el) => el.scrollWidth <= el.clientWidth + 1)
          )
        })
        expect(fits).toBe(true)
        expect(await page.locator('.map-frame').boundingBox()).toEqual(frame)
        await expect(btn(menu, 'Close station')).toBeInViewport({ ratio: 0.99 })
      }
      await fits()
      await btn(menu, 'Adventurer Supplies').tap()
      const tonic = btn(menu, 'Buy Ember Tonic')
      await tonic.scrollIntoViewIfNeeded()
      expect(await menu.locator('.tavern-host').boundingBox()).toEqual(fixed)
      await fits()
      await tonic.tap()
      await fits()
      await btn(menu, 'Confirm').tap()
      await expect(menu.getByRole('status')).toContainText('Ember Tonic')
      expect((await read(page)).gold).toBe(16)
      await fits()
    },
  )
}
