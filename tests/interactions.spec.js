import { expect, test } from '@playwright/test'
import { benches } from '../src/utils/route.js'

const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const position = (locator) => locator.evaluate((node) => node.style.transform)
test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page
    .locator('.map-frame')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
})
async function enter(page, name) {
  await button(page, 'Visit ' + name).tap()
  await expect(page.locator('.academy-action,.academy-prompt')).toHaveCount(0)
  await page.locator('.academy[data-loading=false]').waitFor()
}
test('Nico opens immediately with a click or tap, without moving or leaving a prompt', async ({
  page,
}) => {
  const player = page.locator('.traveler'),
    npc = page.locator('#npc-trader')
  const start = await position(player)
  for (const input of ['click', 'tap']) {
    await npc[input]()
    await expect(page.getByRole('dialog')).toContainText('Nico')
    expect(await position(player)).toEqual(start)
    await page.keyboard.press('Escape')
    await expect(page.locator('.map-window')).toBeFocused()
    await expect(page.locator('.academy-action.outside')).toHaveCount(0)
  }
})
test('display art and plaques are inert, all four workshop plaques are absent', async ({
  page,
}) => {
  for (const [house, ids] of [
    ['Projects', ['featured', 'details', 'stack', 'log']],
    ['Skills', ['learned', 'practice', 'research', 'badges']],
  ]) {
    await enter(page, house)
    const scene = page.locator('.academy-scene'),
      player = scene.locator('.student-player')
    const initial = await position(player)
    for (const id of ids) {
      await expect(scene.locator('[data-stop="' + id + '"]')).toHaveCount(0)
      const signs = scene.locator('.station-sign.' + id)
      await expect(signs).toHaveCount(house === 'Projects' ? 0 : 1)
      const art = scene.locator('[data-exhibit="' + id + '"]')
      expect(await art.count()).toBeGreaterThan(0)
      for (const part of await art.all()) {
        const b = await part.boundingBox()
        await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
        expect(await position(player)).toBe(initial)
        await expect(page.getByRole('dialog')).toHaveCount(0)
      }
    }
    await button(page, 'Return to village').tap()
    await expect(scene).toHaveCount(0)
  }
})
test('room signs and artwork go directly to the portfolio and Back restores the player', async ({
  page,
}) => {
  for (const [house, station, id] of [
    ['Projects', 'gallery', 'projects'],
    ['Skills', 'tree', 'skills'],
    ['About', 'biography', 'about'],
    ['Contact', 'mail', 'contact'],
  ]) {
    await enter(page, house)
    const scene = page.locator('.academy-scene')
    const player = scene.locator('.student-player')
    const start = await position(player)
    const sign = scene.locator('.station-sign.' + station)
    const art = scene.locator(
      id === 'skills' ? '.altar-stone' : '[data-stop="' + station + '"]:not(.station-sign)',
    )
    for (const activate of [() => sign.tap(), () => art.tap(), () => sign.press('Enter')]) {
      await activate()
      const section = page.locator('main > #' + id)
      await expect(section).toBeFocused()
      await expect(section.locator('h2')).toBeInViewport()
      await expect(page.locator('.game-viewport #' + id)).toHaveCount(0)
      await page.goBack()
      await expect(page.locator('.academy-view')).toBeFocused()
      await expect(scene).toBeInViewport()
      expect(await position(player)).toBe(start)
    }
    await page.goForward()
    await expect(page.locator('main > #' + id)).toBeFocused()
    await page.goBack()
    await expect(page.locator('.academy-view')).toBeFocused()
    await button(page, 'Return to village').tap()
    await expect(scene).toHaveCount(0)
  }
})
test('reopening contact after a manual scroll keeps the draft and returns to the full room', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const frame = page.locator('.map-frame')
  const center = () =>
    frame.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await center()
  await button(page, 'Trails').tap()
  await button(page.locator('#trail-guide'), 'Contact').tap()
  await page.locator('.academy[data-loading=false]').waitFor()
  const sign = page.locator('.station-sign.mail')
  await sign.tap()
  const letter = page.locator('main > #contact textarea')
  await letter.fill('Test draft')
  await center()
  await sign.tap()
  await expect(page.locator('main > #contact')).toBeFocused()
  await expect(letter).toHaveValue('Test draft')
  await page.goBack()
  await expect(page.locator('.academy-view')).toBeFocused()
  await expect(frame).toBeInViewport({ ratio: 0.999 })
})
test('every host and the developer respond to one tap, including tavern orders', async ({
  page,
}) => {
  for (const [house, target, text] of [
    ['Projects', '.resident[data-stop=trader]', 'Welcome to the workshop'],
    ['Skills', '.elder[data-stop]', 'Welcome, adventurer'],
    ['Bar', '.desk-host', 'Welcome to the tavern'],
    ['About', '.desk-host', 'Welcome to the library'],
    ['Contact', '.desk-host', 'Welcome to the Contact Guild'],
  ]) {
    await enter(page, house)
    const scene = page.locator('.academy-scene'),
      player = scene.locator('.student-player')
    const before = await position(player)
    await scene.locator(target).tap()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText(text)
    expect(await position(player)).toEqual(before)
    if (house === 'Bar') {
      await button(dialog, 'Order Honey Oat Bread').tap()
      await button(dialog, 'Confirm order').tap()
      await expect(dialog.getByRole('status')).toContainText('Honey Oat Bread')
    }
    if (house === 'Contact') {
      await button(dialog, 'Open contact desk').tap()
      const letter = page.locator('#contact form')
      await expect(letter).toBeVisible()
      await button(letter, 'Open email app').tap()
      expect(await letter.evaluate((el) => el.checkValidity())).toBe(false)
      await expect(page.locator('#contact a[href*="linkedin.com"]')).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/joshmenez/',
      )
      await page.goBack()
    } else if (house === 'About') {
      await button(dialog, 'Read profile').tap()
      await expect(page.locator('main > #about')).toBeFocused()
      await page.goBack()
    } else await page.keyboard.press('Escape')
    await expect(page.locator('.academy-view')).toBeFocused()
    await button(page, 'Return to village').tap()
    await expect(scene).toHaveCount(0)
  }
})
test('weather and sound levels persist and muting never starts music', async ({ page }) => {
  await button(page, 'World settings').tap()
  await page.getByLabel('Daylight').selectOption('night')
  await page.getByLabel('Weather').selectOption('heavy-rain')
  await button(page, 'Done').tap()
  await button(page, 'Audio settings').tap()
  await page.getByRole('slider', { name: 'Effects volume' }).fill('45')
  await page.getByRole('slider', { name: 'Ambient volume' }).fill('70')
  await button(page, 'Mute all').tap()
  await page.reload()
  await expect(page.locator('.world')).toHaveAttribute('data-time', 'night')
  await expect(page.locator('.world')).toHaveAttribute('data-weather', 'heavy-rain')
  await button(page, 'Audio settings').tap()
  await expect(page.getByRole('slider', { name: 'Effects volume' })).toHaveValue('45')
  await expect(page.getByRole('slider', { name: 'Ambient volume' })).toHaveValue('70')
  await expect(button(page, 'Mute all')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Village music')).toHaveAttribute('aria-pressed', 'false')
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.endsWith('/village-theme.mp3')),
    ),
  ).toBe(false)
})
test('all five benches work by touch and a second tap stands up', async ({ page }) => {
  const player = page.locator('.traveler')
  for (const { name } of benches) {
    const seat = button(page, name)
    await seat.tap()
    await expect(seat).toHaveAttribute('aria-pressed', 'true')
    await expect(player).toHaveAttribute('data-activity', 'seated')
    await seat.tap()
    await expect(seat).toHaveAttribute('aria-pressed', 'false')
    await expect(player).toHaveAttribute('data-activity', '')
  }
})
test('the player walks to a seat and can leave with the keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  const player = page.locator('.traveler')
  await button(page, 'West fountain bench').tap()
  await expect(player).toHaveClass(/walking/)
  await expect(player).toHaveAttribute('data-activity', 'seated')
  const seated = await position(player)
  await page.keyboard.down('ArrowLeft')
  await expect(player).toHaveAttribute('data-activity', '')
  await expect.poll(() => position(player)).not.toBe(seated)
  await page.keyboard.up('ArrowLeft')
})
test('the trail guide gives small screens access to every bench', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const seat of benches) {
    await button(page, 'Trails').tap()
    await button(page, 'Sit on ' + seat.name.toLowerCase()).tap()
    await expect(button(page, seat.name)).toHaveAttribute('aria-pressed', 'true')
  }
})
test('the player can chat while seated and stand up through Trails', async ({ page }) => {
  const player = page.locator('.traveler')
  await button(page, 'East fountain bench').tap()
  await page.locator('#npc-trader').tap()
  await expect(page.getByRole('dialog')).toContainText('Nico')
  await page.keyboard.press('Escape')
  await expect(player).toHaveAttribute('data-activity', 'seated')
  await button(page, 'Trails').tap()
  await button(page, 'Stand up from east fountain bench').tap()
  await expect(player).toHaveAttribute('data-activity', '')
})
