import { expect, test as base } from '@playwright/test'

const settings = (page) => page.getByRole('button', { name: 'Audio settings' })
const music = (page) => page.getByRole('button', { name: 'Village music' })
const volume = (page) => page.getByRole('slider', { name: 'Music volume' })

const test = base.extend({
  reducedMotion: 'reduce',
  launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
})

test('one continuous loop fades, pauses and resumes across navigation and mix changes', async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Observe the real browser clock without exposing the player from the app.
    window.tracks = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer?.duration > 60) window.tracks.push(this)
      return start.apply(this, args)
    }
    const ramp = AudioParam.prototype.linearRampToValueAtTime
    AudioParam.prototype.linearRampToValueAtTime = function (...args) {
      window.gains ??= []
      window.gains.push(this)
      return ramp.apply(this, args)
    }
  })
  await page.goto('/')
  const value = () => page.evaluate(() => window.gains?.[0].value)
  const time = () => page.evaluate(() => window.tracks[0].context.currentTime)
  await expect.poll(value).toBe(0.5)
  await settings(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
  await volume(page).fill('0')
  await expect.poll(value).toBe(0)
  await volume(page).fill('100')
  await expect.poll(value).toBe(1)
  await page.getByRole('slider', { name: 'Master volume' }).fill('30')
  await expect.poll(value).toBeCloseTo(0.3)
  await music(page).click()
  await expect.poll(() => page.evaluate(() => window.tracks[0].context.state)).toBe('suspended')
  expect(await value()).toBe(0)
  const paused = await time()
  await page.waitForTimeout(170)
  expect(await time()).toBe(paused)
  await music(page).click()
  await expect.poll(time).toBeGreaterThan(paused)
  await expect.poll(value).toBeCloseTo(0.3)
  // A quick second press must reverse the fade without leaving a pending pause.
  await music(page).evaluate((el) => {
    el.click()
    el.click()
  })
  await expect.poll(value).toBeCloseTo(0.3)
  await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(() => page.evaluate(() => window.tracks[0].context.state)).toBe('suspended')
  await page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Contact', exact: true }).click()
  await expect(page.locator('#contact')).toBeInViewport()
  expect(await page.evaluate(() => window.tracks.length)).toBe(1)
})

const restricted = base.extend({
  launchOptions: { args: ['--autoplay-policy=document-user-activation-required'] },
  hasTouch: true,
  viewport: { width: 390, height: 844 },
})
restricted(
  'the first tap unlocks one preloaded player on a phone-sized screen',
  async ({ page }) => {
    await page.addInitScript(() => {
      const decode = AudioContext.prototype.decodeAudioData
      AudioContext.prototype.decodeAudioData = async function (...args) {
        const buffer = await decode.apply(this, args)
        if (buffer.duration > 60) window.musicClock = this
        return buffer
      }
    })
    let requests = 0
    page.on('request', (r) => {
      if (r.url().endsWith('/village-theme.mp3')) requests++
    })
    await page.goto('/')
    await settings(page).waitFor()
    await page.waitForFunction(() => window.musicClock)
    expect(requests).toBe(1)
    expect(await page.evaluate(() => window.musicClock.state)).toBe('suspended')
    await settings(page).tap()
    await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
    await expect(volume(page)).toHaveValue('50')
    await volume(page).press('ArrowRight')
    await expect(volume(page)).toHaveValue('51')
    expect(requests).toBe(1)
  },
)

restricted('music starts on mouse down and respects an earlier opt-out', async ({ page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    window.musicStarts = 0
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer?.duration > 60) window.musicStarts++
      return start.apply(this, args)
    }
  })
  await page.goto('/')
  await settings(page).waitFor()
  await page.mouse.move(5, 90)
  await page.mouse.down()
  await expect.poll(() => page.evaluate(() => window.musicStarts)).toBe(1)
  await page.mouse.up()
  await settings(page).click()
  await music(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await settings(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'false')
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.endsWith('/village-theme.mp3')),
    ),
  ).toBe(false)
})

test('native fallback waits for a gesture, stops retrying after denial and recovers on demand', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.AudioContext = window.webkitAudioContext = undefined
    const play = HTMLMediaElement.prototype.play
    window.attempts = 0
    HTMLMediaElement.prototype.play = function () {
      if (++window.attempts <= 2)
        return Promise.reject(new DOMException('blocked', 'NotAllowedError'))
      window.track = this
      return play.call(this)
    }
  })
  await page.goto('/')
  const attempts = () => page.evaluate(() => window.attempts)
  await expect.poll(attempts).toBe(1)
  await page.keyboard.press('Tab')
  await expect.poll(attempts).toBe(2)
  await settings(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText(/Music could not start/)).toBeVisible()
  expect(await attempts()).toBe(2)
  await music(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => page.evaluate(() => window.track.volume)).toBe(0.5)
  await music(page).click()
  await expect.poll(() => page.evaluate(() => window.track.paused)).toBe(true)
})

test('a damaged soundtrack stays off and can be retried', async ({ page }) => {
  await page.route(
    '**/village-theme.mp3',
    (route) => route.fulfill({ status: 200, body: 'invalid audio' }),
    { times: 1 },
  )
  await page.goto('/')
  await settings(page).click()
  await expect(page.getByText(/Music unavailable/)).toBeVisible()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'false')
  await music(page).click()
  await expect(music(page)).toHaveAttribute('aria-pressed', 'true')
})
