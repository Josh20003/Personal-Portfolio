import { test, expect } from '@playwright/test'
import { fresh, key } from '../src/dungeon/progress.js'
import { trees } from '../src/dungeon/skills.js'
const btn = (scope, name) => scope.getByRole('button', { name, exact: true })
test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
test.describe.configure({ mode: 'parallel' })
const game = (page) => page.locator('.chronicles')
const data = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
async function home(page) {
  await page.goto('/')
  await rememberFrame(page)
}
async function rememberFrame(page) {
  await page.locator('.land').evaluate(async (el) => {
    await el.decode()
    await document.fonts.ready
  })
  await page.locator('.map-frame').evaluate((el) => {
    window.keptFrame = el
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
}
async function open(page) {
  await btn(page, 'Trails').tap()
  await btn(page.locator('#trail-guide'), 'Dungeon').tap()
  await expect(game(page)).toBeVisible()
}
async function choose(page, job) {
  const g = game(page)
  await btn(g, 'Preview ' + job).tap()
  await btn(g, 'Choose Class').tap()
  await expect(g).toContainText('begin your adventure as a ' + job)
  await btn(g, 'Confirm Adventure').tap()
  await expect(btn(g, trees[job][0].name)).toBeVisible()
}
async function contained(page) {
  const issues = await game(page).evaluate((g) => {
    const b = g.closest('.game-viewport').getBoundingClientRect()
    const outside = (n) => {
      const r = n.getBoundingClientRect()
      return (
        r.width &&
        r.height &&
        (r.left < b.left - 1 ||
          r.top < b.top - 1 ||
          r.right > b.right + 1 ||
          r.bottom > b.bottom + 1)
      )
    }
    const bad = [
      ...g.querySelectorAll(
        '.d-panel,.d-stick,.d-hud button,.d-actions,.d-bar,.d-boss,.d-use,.d-toast,.adventure-stage',
      ),
    ]
      .filter(outside)
      .map((e) => e.className)
    if (g.closest('.map-frame') !== window.keptFrame) bad.push('frame replaced')
    if (g.querySelector('.d-panel')?.scrollWidth > g.querySelector('.d-panel')?.clientWidth + 1)
      bad.push('scroll width')
    return bad
  })
  expect(issues).toEqual([])
}
test('Pine Ridge prompt, class confirmation, combat, return, reload and Continue', async ({
  page,
}) => {
  test.setTimeout(60000)
  await home(page)
  await btn(page, 'Trails').tap()
  await btn(page.locator('#trail-guide'), 'Pine ridge').tap()
  await expect(page.locator('.cave-gate span')).toBeVisible()
  await page.keyboard.press('e')
  const g = game(page)
  await expect(g.locator('[data-portrait]')).toHaveCount(3)
  await btn(g, 'Preview Archer').click()
  await btn(g, 'Choose Class').click()
  await btn(g, 'Back').click()
  expect(await data(page)).toBeNull()
  await choose(page, 'Mage')
  await expect(g.locator('.d-hint')).toBeVisible({ timeout: 10000 })
  await expect(g.getByRole('meter', { name: 'Health' })).toHaveAttribute('aria-valuenow', '85')
  await page.keyboard.down('j')
  await expect(g.locator('.d-hint')).toHaveCount(0)
  await expect
    .poll(async () => (await data(page))?.counts.slime, { timeout: 12000 })
    .toBeGreaterThanOrEqual(1)
  await page.keyboard.up('j')
  await page.keyboard.press('Escape')
  await expect(g).toContainText('Adventure paused')
  await contained(page)
  await btn(g, 'Save game').tap()
  await btn(g, 'Return to village').tap()
  await expect(g).toHaveCount(0)
  await expect(page.locator('.map-window')).toBeFocused()
  await page.reload()
  await rememberFrame(page)
  await open(page)
  await btn(g, 'New Game').tap()
  await btn(g, 'Preview Swordsman').tap()
  await btn(g, 'Choose Class').tap()
  await btn(g, 'Back').tap()
  await btn(g, 'Back').tap()
  await expect(g.locator('[data-portrait]')).toHaveAttribute('data-portrait', 'Mage')
  await btn(g, 'Continue').tap()
  await expect(btn(g, 'Arcane Bolt')).toBeVisible()
  await expect(g.locator('.d-goal')).toContainText('4 foes')
  await contained(page)
})
for (const [width, height, job] of [
  [320, 568, 'Swordsman'],
  [390, 844, 'Mage'],
  [568, 320, 'Archer'],
  [1366, 768, 'Swordsman'],
]) {
  test(job + ' can use the framed controls and menus at ' + width, async ({ page }) => {
    test.setTimeout(60000)
    await page.setViewportSize({ width, height })
    await home(page)
    await open(page)
    const g = game(page)
    await contained(page)
    await choose(page, job)
    await contained(page)
    await btn(g, 'Dodge').tap()
    await btn(g, 'Pause adventure').tap()
    for (const panel of [
      'Character',
      'Inventory',
      'Skills',
      'Quests',
      'Map',
      'Settings',
      'Pause',
    ]) {
      await btn(g, panel).tap()
      await expect(g).toHaveAttribute('data-panel', panel)
      await contained(page)
    }
    await btn(g, 'Return to village').tap()
    await expect(g).toHaveCount(0)
  })
}
test('academy trains the selected class, tavern supplies carry over, corrupt slots stay blocked', async ({
  page,
}) => {
  test.setTimeout(55000)
  await home(page)
  const p = fresh('Archer', 43)
  p.level = 5
  p.gold = 40
  p.ranks.fire = 1
  p.slots[1] = 'fire'
  await page.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify(p)), [key, p])
  await btn(page, 'Visit Skills').press('Enter')
  await btn(page, 'Room guide').tap()
  await btn(page.locator('#academy-guide'), 'Adventurer skills').tap()
  const tree = page.locator('.d-tree')
  await expect(btn(tree, 'Fireball')).toHaveCount(0)
  await btn(tree, 'Piercing Arrow').tap()
  await btn(tree, 'Unlock · 1 point').tap()
  await tree.getByRole('combobox').selectOption('2')
  await btn(page, 'Close station').tap()
  await btn(page, 'Return to village').tap()
  await btn(page, 'Visit Bar').press('Enter')
  await btn(page, 'Room guide').tap()
  await btn(page.locator('#academy-guide'), 'Bartender').tap()
  await btn(page, 'Adventurer Supplies').tap()
  await btn(page, 'Buy Health Potion').tap()
  await btn(page, 'Confirm').tap()
  expect((await data(page)).stock.heal).toBe(4)
  expect((await data(page)).gold).toBe(32)
  await btn(page, 'Close station').tap()
  await btn(page, 'Return to village').tap()
  await open(page)
  await btn(game(page), 'Continue').tap()
  await expect(btn(game(page), 'Piercing Arrow')).toContainText('2')
  await page.keyboard.press('2')
  await expect(btn(game(page), 'Piercing Arrow')).toHaveAttribute('aria-disabled', 'true')
  expect((await data(page)).ranks.fire).toBeUndefined()
})
test('Guardian defeat and retry restore health without replacing the character or frame', async ({
  page,
}) => {
  test.setTimeout(50000)
  await home(page)
  const p = fresh('Archer', 43)
  p.floor = 5
  p.counts.depth = 5
  p.hp = 1
  p.level = 9
  await page.evaluate(([k, p]) => localStorage.setItem(k, JSON.stringify(p)), [key, p])
  await open(page)
  const g = game(page)
  await btn(g, 'Continue').tap()
  await expect(g.getByRole('meter', { name: 'Guardian' })).toBeVisible()
  await expect(g.locator('.d-face [data-portrait]')).toHaveAttribute('data-portrait', 'Archer')
  await contained(page)
  await expect(g).toHaveAttribute('data-panel', 'Defeat', { timeout: 26000 })
  await btn(g, 'Retry checkpoint').tap()
  const health = g.getByRole('meter', { name: 'Health' })
  await expect(health).toHaveAttribute('aria-valuenow', await health.getAttribute('aria-valuemax'))
  await expect(btn(g, 'Quick Shot')).toBeVisible()
  await expect(g.getByRole('meter', { name: 'Guardian' })).toBeVisible()
  await contained(page)
})
test('normal motion walks to the arch and animated class previews stay in the same frame', async ({
  page,
}) => {
  test.setTimeout(45000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await home(page)
  await btn(page, 'Visit Dungeon').click()
  await expect(page.locator('.traveler')).toHaveClass(/walking/)
  await expect(game(page)).toBeVisible({ timeout: 21000 })
  const portrait = game(page).locator('[data-portrait="Mage"]')
  const first = await portrait.evaluate((el) => el.toDataURL())
  await expect.poll(() => portrait.evaluate((el) => el.toDataURL())).not.toBe(first)
  await contained(page)
})
