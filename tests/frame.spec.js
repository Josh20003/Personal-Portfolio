import { test, expect } from '@playwright/test'
import { machines } from '../src/world/arcade.js'
const button = (page, name) => page.getByRole('button', { name, exact: true })
const dimensions = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 760],
  [320, 568],
  [568, 320],
  [844, 390],
]
test.describe.configure({ mode: 'parallel' })
test.use({ reducedMotion: 'reduce', hasTouch: true })
for (const [width, height] of dimensions) {
  test('stationary game frame and four tavern games at ' + width, async ({ page }) => {
    test.setTimeout(90000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const frame = page.locator('.map-frame')
    const view = page.locator('.game-viewport')
    await page.locator('.land').evaluate(async (el) => {
      await el.decode()
      await document.fonts.ready
    })
    await frame.evaluate((el) => {
      window.originalFrame = el
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
    })
    const start = await frame.boundingBox()
    expect(start.y).toBeGreaterThanOrEqual(0)
    expect(start.y + start.height).toBeLessThanOrEqual(height + 1)
    expect(
      await frame.evaluate((el) => {
        const header = document.querySelector('.top').getBoundingClientRect()
        return header.bottom <= el.getBoundingClientRect().top + 1
      }),
    ).toBe(true)
    async function contained(step) {
      const issues = await view.evaluate((el) => {
        const b = el.getBoundingClientRect()
        const outside = (n) => {
          const r = n.getBoundingClientRect()
          return (
            r.width &&
            r.height &&
            (r.left < b.left - 1 ||
              r.right > b.right + 1 ||
              r.top < b.top - 1 ||
              r.bottom > b.bottom + 1)
          )
        }
        const errors = [
          ...el.querySelectorAll(
            '.academy,.frame-game,.frame-title,.frame-game button,.frame-game canvas,.scoreline,.hud,.frame-shade>*,.academy-panel,.academy-action,.academy-pad,.academy-tools',
          ),
        ]
          .filter(outside)
          .map((n) => n.className + ' ' + n.textContent.slice(0, 22))
        if (
          window.originalFrame !== el.parentElement ||
          el.parentElement.querySelectorAll(':scope > i').length !== 4
        )
          errors.push('frame replaced')
        if (document.documentElement.scrollWidth > innerWidth) errors.push('overflow')
        if (getComputedStyle(el).overflow !== 'clip') errors.push('unclipped')
        return errors
      })
      expect(issues, step).toEqual([])
      expect(await frame.boundingBox(), step).toEqual(start)
    }
    const enter = async (name) => {
      await button(page, 'Visit ' + name).focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('.academy-action,.academy-prompt')).toHaveCount(0)
      await page.locator('.academy[data-loading="false"]').waitFor()
      await contained(name)
    }
    await contained('village')
    await button(page, 'Zoom in on player').tap()
    await contained('zoom')
    await button(page, 'Zoom out of village').tap()
    for (const [name, station, id] of [
      ['About', 'Character profile', 'about'],
      ['Contact', 'Write a letter', 'contact'],
      ['Projects', 'Project Gallery', 'projects'],
    ]) {
      await enter(name)
      const sign = view.locator('.station-sign[aria-controls="' + id + '"]')
      await expect(sign).toBeInViewport({ ratio: 0.99 })
      const title = await view.locator('.academy-title').boundingBox()
      const tools = await view.locator('.academy-tools').boundingBox()
      expect((await sign.boundingBox()).y).toBeGreaterThan(
        Math.max(title.y + title.height, tools.y + tools.height),
      )
      await button(page, 'Room guide').tap()
      await button(page.locator('#academy-guide'), station).tap()
      const section = page.locator('main > #' + id)
      await expect(section).toBeFocused()
      await expect(page).toHaveURL(new RegExp('#' + id + '$'))
      await expect(section.locator('h2')).toBeInViewport()
      await expect(view.locator('#' + id)).toHaveCount(0)
      await page.goBack()
      await expect(view.locator('.academy-view')).toBeFocused()
      await contained(name + ' restored')
      await button(page, 'Return to village').tap()
      await expect(view.locator('.academy')).toHaveCount(0)
    }
    await enter('Skills')
    await button(page, 'Room guide').tap()
    await button(page.locator('#academy-guide'), 'Skill Tree').tap()
    await expect(page.locator('main > #projects + #skills')).toBeFocused()
    await expect(page.locator('#skills + #contact')).toHaveCount(1)
    await expect(page.locator('#skills-heading')).toBeInViewport()
    await expect(view.locator('#skills, .skill-book')).toHaveCount(0)
    await page.getByRole('link', { name: 'Return to Skill House' }).tap()
    await expect(view.locator('.academy-view')).toBeFocused()
    await contained('Skills restored')
    await button(page, 'Return to village').tap()
    await expect(view.locator('.academy')).toHaveCount(0)
    await enter('Bar')
    for (const m of machines) {
      await button(page, 'Room guide').tap()
      await page
        .locator('#academy-guide')
        .getByRole('button', { name: 'Games table', exact: true })
        .tap()
      const pos = () => page.locator('.student-player').evaluate((n) => n.style.transform)
      const pivot = await pos()
      await button(page.locator('.academy-panel'), m.name).tap()
      await button(page, 'Start game').waitFor()
      await contained(m.id + ' ready')
      await button(page, 'Start game').tap()
      await button(page, 'Pause').waitFor()
      await contained(m.id + ' running')
      await button(page, 'Pause').tap()
      await contained(m.id + ' paused')
      await button(page, 'Resume').tap()
      await button(page, 'Restart').tap()
      await button(page, 'Exit game').tap()
      await expect(page.locator('.academy-view')).toBeFocused()
      expect(await pos()).toEqual(pivot)
      await contained(m.id + ' closed')
    }
    await button(page, 'Return to village').tap()
    await expect(view.locator('.academy')).toHaveCount(0)
    await contained('village restored')
    expect(errors).toEqual([])
  })
}
