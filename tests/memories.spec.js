import { test, expect } from '@playwright/test'
import { albums } from '../src/data/memories.js'

const button = (area, name) => area.getByRole('button', { name, exact: true })
test.use({ hasTouch: true, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page
    .locator('.map-frame')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await button(page, 'Visit About').press('Enter')
  await page.locator('.academy[data-loading=false]').waitFor()
  await page.evaluate(() => document.fonts.ready)
})

test('the player must reach the shelf, can cancel the walk, and can reopen with E', async ({
  page,
}) => {
  test.setTimeout(50000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const player = page.locator('.student-player'),
    panel = page.locator('.memory-room')
  const start = await player.getAttribute('style')
  await page.locator('.academy-view').focus()
  await page.keyboard.press('e')
  await expect(panel).toHaveCount(0)
  await page.locator('.memory-shelf').click()
  await expect(player).toHaveClass(/walking/)
  await expect(panel).toHaveCount(0)
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(140)
  await page.keyboard.up('ArrowLeft')
  await expect(player).not.toHaveClass(/walking/)
  await expect(panel).toHaveCount(0)
  await page.locator('.memory-shelf').click()
  await expect(panel).toBeVisible({ timeout: 16000 })
  expect(await player.getAttribute('style')).not.toEqual(start)
  const here = await player.getAttribute('style')
  await button(panel, 'Georgy’s Memories').click()
  await expect(panel).toHaveAttribute('data-mode', 'opening')
  await expect(panel).toHaveAttribute('data-mode', 'reading')
  await page.keyboard.press('ArrowRight')
  await expect(panel.locator('.memory-leaf.forward')).toHaveCount(1)
  await expect(panel.locator('.memory-book')).toHaveAttribute('aria-busy', 'false')
  await page.keyboard.press('ArrowLeft')
  await expect(panel.locator('.memory-leaf.backward')).toHaveCount(1)
  await expect(panel.locator('.memory-book')).toHaveAttribute('aria-busy', 'false')
  await expect(player).toHaveAttribute('style', here)
  await button(panel, 'Close book').click()
  await expect(panel).toHaveAttribute('data-mode', 'closing')
  await expect(panel).toHaveAttribute('data-mode', 'shelf')
  await page.keyboard.press('Escape')
  await expect(page.locator('.memory-prompt')).toBeVisible()
  await page.keyboard.press('e')
  await expect(panel).toBeVisible()
  await button(panel, 'Close bookshelf').click()
  await expect(page.locator('.academy-view')).toBeFocused()
  await page.keyboard.down('ArrowDown')
  await expect(page.locator('.memory-prompt')).toBeHidden()
  await page.keyboard.up('ArrowDown')
})

test('the two books show every original JPEG, with working page edges and enlargement', async ({
  page,
}) => {
  test.setTimeout(60000)
  const panel = page.locator('.memory-room'),
    sources = []
  page.on('request', (req) => {
    if (req.url().includes('/memories/')) sources.push(req.url())
  })
  await button(page, 'Room guide').tap()
  await button(page.locator('#academy-guide'), 'Browse memory books').tap()
  await expect(panel).toBeVisible()
  expect(sources).toEqual([])
  const seen = new Set()
  for (const book of albums) {
    await button(panel, book.title).tap()
    await expect(button(panel, 'Previous page')).toBeDisabled()
    await page.keyboard.press('ArrowLeft')
    for (const [i, spread] of book.pages.entries()) {
      const images = panel.locator('.memory-print img')
      await expect(images).toHaveCount(spread.photos.length)
      const tribute = panel.locator('.album-dedication')
      if (book.id === 'alex' && i === book.pages.length - 1) {
        await expect(tribute).toHaveText('RIP Alex 2010 - 2026')
        await expect(panel.locator('.dedication-paw + .album-inscription')).toHaveText(
          'I love you, lexing!',
        )
        await expect(images).toHaveCount(0)
      } else await expect(tribute).toHaveCount(0)
      const paths = await images.evaluateAll(async (imgs) =>
        Promise.all(
          imgs.map(async (img) => {
            await img.decode()
            return new URL(img.currentSrc).pathname
          }),
        ),
      )
      expect(paths).toEqual(spread.photos.map((photo) => photo.src))
      for (const path of paths) seen.add(path)
      if (i + 1 < book.pages.length) await panel.locator('.paper-edge.right').tap()
    }
    await expect(button(panel, 'Next page')).toBeDisabled()
    const before = await panel.getByRole('status').textContent()
    await page.keyboard.press('ArrowRight')
    await expect(panel.getByRole('status')).toHaveText(before)
    await panel.locator('.paper-edge.left').tap()
    await expect(panel.getByRole('status')).not.toHaveText(before)
    const print = panel.locator('.memory-print').first()
    const src = await print.locator('img').getAttribute('src')
    await print.tap()
    await expect(panel.locator('.memory-enlarged img')).toHaveAttribute('src', src)
    await expect(button(panel, 'Return to album')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(print).toBeFocused()
    await button(panel, 'Return to bookshelf').tap()
    await expect(button(panel, book.title)).toBeFocused()
  }
  for (const [id, n] of [
    ['georgy', 11],
    ['alex', 20],
  ]) {
    for (let i = 1; i <= n; i++)
      expect(seen.has('/memories/' + id + '/' + String(i).padStart(2, '0') + '.jpg')).toBe(true)
  }
  expect(seen.size).toBe(31)
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [1440, 900],
])
  test('shelf, swipe, book and viewer stay framed at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const frame = page.locator('.map-frame')
    await frame.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      window.frameElementReference = el
    })
    const panel = page.locator('.memory-room')
    async function checkFrame() {
      expect(
        await panel.evaluate((el) => {
          const b = el.closest('.game-viewport').getBoundingClientRect()
          return [
            ...el.querySelectorAll(
              'button:not([tabindex="-1"]),img,h2,.memory-blurb,.memory-spread',
            ),
          ]
            .filter((n) => {
              const r = n.getBoundingClientRect()
              return (
                r.x < b.x - 1 || r.y < b.y - 1 || r.right > b.right + 1 || r.bottom > b.bottom + 1
              )
            })
            .map((n) => n.className)
        }),
      ).toEqual([])
      expect(await frame.evaluate((el) => window.frameElementReference === el)).toBe(true)
    }
    await expect(page.locator('.memory-shelf')).toBeInViewport({ ratio: 0.95 })
    await page.locator('.memory-shelf').tap()
    await checkFrame()
    await button(panel, 'Album sounds').tap()
    await expect(button(panel, 'Album sounds')).toHaveAttribute('aria-pressed', 'false')
    await button(panel, 'Alex’s Memories').tap()
    await checkFrame()
    const box = await panel.locator('.memory-book').boundingBox()
    const cdp = await page.context().newCDPSession(page)
    const touch = (type, x) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x ? [{ x: box.x + box.width * x, y: box.y + box.height * 0.5 }] : [],
      })
    await touch('touchStart', 0.8)
    await touch('touchMove', 0.5)
    await touch('touchMove', 0.2)
    await touch('touchEnd')
    await expect(panel.getByRole('status')).toHaveText('Page 02 / 11')
    await expect(panel.locator('.memory-enlarged')).toHaveCount(0)
    await panel.locator('.memory-print').first().tap()
    await expect(panel.locator('.memory-enlarged img')).toBeVisible()
    await checkFrame()
    await button(panel, 'Return to album').tap()
    await button(panel, 'Close book').tap()
    await button(panel, 'Close bookshelf').tap()
    await expect(page.locator('.memory-prompt')).toBeVisible()
    await page.locator('.memory-prompt').tap()
    await expect(button(panel, 'Album sounds')).toHaveAttribute('aria-pressed', 'false')
  })
