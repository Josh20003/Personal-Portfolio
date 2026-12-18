import { expect, test } from '@playwright/test'
import { profile } from '../src/data/profile.js'

test.use({ reducedMotion: 'reduce', hasTouch: true })
test('the night scene moves only in view with motion enabled and stops in professional view', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.addInitScript(() => {
    const clear = CanvasRenderingContext2D.prototype.clearRect
    window.contactFrames = 0
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.classList.contains('contact-valley')) window.contactFrames++
      return clear.apply(this, args)
    }
  })
  await page.goto('/#contact')
  const scene = page.locator('.contact-scene')
  await expect(scene).toHaveCSS('pointer-events', 'none')
  await expect(scene).toHaveAttribute('aria-hidden', 'true')
  const frames = () => page.evaluate(() => window.contactFrames)
  const paused = async () => {
    const count = await frames()
    await page.waitForTimeout(250)
    expect(await frames()).toBe(count)
  }
  await expect.poll(frames).toBeGreaterThan(0)
  await paused()
  const waterAndSign = () =>
    scene.evaluate((el) =>
      [...el.querySelectorAll('canvas')].map((canvas) => {
        const region = document.createElement('canvas')
        region.width = 48
        region.height = 48
        const isValley = canvas.classList.contains('contact-valley')
        region
          .getContext('2d')
          .drawImage(canvas, isValley ? 644 : 139, isValley ? 414 : 150, 48, 48, 0, 0, 48, 48)
        return region.toDataURL()
      }),
    )
  const still = await waterAndSign()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect
    .poll(async () => (await waterAndSign()).every((picture, i) => picture !== still[i]))
    .toBe(true)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(scene).not.toBeInViewport()
  await page.waitForTimeout(150)
  await paused()
  const previous = await frames()
  await scene.scrollIntoViewIfNeeded()
  await expect.poll(frames).toBeGreaterThan(previous + 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(150)
  await paused()
  await page.getByRole('button', { name: 'Professional view' }).click()
  await expect(scene).toHaveCount(0)
  await expect(page.locator('#contact form')).toBeVisible()
  await paused()
  expect(errors).toEqual([])
})

test('the animated contact artwork leaves links and draft fields accessible across widths', async ({
  page,
}) => {
  await page.goto('/#contact')
  const contact = page.locator('#contact')
  const form = contact.locator('form')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 812 })
    await expect(contact.locator('a[href^="tel:"]')).toHaveCount(0)
    await expect(contact.getByRole('link', { name: profile.email })).toHaveAttribute(
      'href',
      'mailto:' + profile.email,
    )
    expect(
      await contact.evaluate((el) =>
        [...el.querySelectorAll('a,button,input,textarea')].every((item) => {
          const box = item.getBoundingClientRect()
          return (
            box.left >= 0 && box.right <= innerWidth && item.scrollWidth <= item.clientWidth + 1
          )
        }),
      ),
    ).toBe(true)
  }
  await form.getByRole('button', { name: 'Open email app' }).tap()
  expect(await form.evaluate((el) => el.checkValidity())).toBe(false)
  await form.getByLabel('Your name').fill('A visitor')
  await form.getByLabel('Your email').fill('hello@example.org')
  const message = form.getByLabel('Message')
  await message.fill('   ')
  expect(await form.evaluate((el) => el.checkValidity())).toBe(false)
  await message.fill('My project idea')
  expect(await form.evaluate((el) => el.checkValidity())).toBe(true)
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(message).toHaveValue('My project idea')
})
