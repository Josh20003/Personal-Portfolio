import { test, expect } from '@playwright/test'
import { about, profile } from '../src/data/profile.js'
import { points } from '../src/utils/route.js'
import { destinations } from '../src/data/navigation.js'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const link = (page, name) => page.getByRole('link', { name, exact: true })
const issues = new WeakMap()

test.beforeEach(async ({ page }) => {
  const errors = []
  issues.set(page, errors)
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) errors.push(msg.text())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})
test.afterEach(async ({ page }) => expect(issues.get(page)).toEqual([]))

test('the RPG and professional views share one profile and the original portrait', async ({
  page,
}) => {
  await page.goto('/#about')
  const card = page.locator('main > #about .profile')
  const title = `${profile.name} | ${profile.headline}`
  await expect(page).toHaveTitle(title)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
  await expect(page.locator('#name')).toHaveText(profile.name)
  await expect(page.locator('footer')).toContainText(profile.name)
  await expect(card.locator('p')).toHaveText(about.intro)
  for (const classic of [false, true]) {
    if (classic) await button(page, 'Professional view').click()
    await expect(page.locator('.profile')).toHaveCount(1)
    await expect(card.locator('h3')).toHaveText('John Joshua Meñez')
    await expect(card.locator('strong')).toHaveText('Web & Android Developer')
    await expect(card.locator('.portrait img')).toHaveAttribute('src', '/character.webp')
    await expect(card.locator('dt')).toHaveText(['Education', 'Specialization', 'Interests'])
    await expect(card.locator('dd').nth(0)).toHaveText(about.education)
    await expect(card.locator('dd').nth(1)).toHaveText(about.specialty)
    await expect(card.locator('li')).toHaveText(about.interests.map((item) => item.name))
    if (classic)
      await expect(page.locator('.lead p')).toHaveText([
        profile.intro,
        profile.degree + ' · Expected graduation ' + profile.graduation,
      ])
  }
})

for (const width of [1920, 1440, 1366, 1024, 768, 430, 390, 375, 320]) {
  test(`layout, navigation and modal at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 860 })
    await page.goto('/')
    await page.locator('.land').evaluate((img) => img.decode())
    await page.evaluate(() => document.fonts.ready)
    const layout = await page.evaluate(() => {
      const region = document.querySelector('.map-window').getBoundingClientRect()
      const signs = Array.from(document.querySelectorAll('.sign'), (sign) =>
        sign.getBoundingClientRect(),
      )
      const controls = Array.from(document.querySelectorAll('.house'), (house) =>
        house.getBoundingClientRect(),
      )
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        clipped:
          region.width / region.height > 1.7 &&
          [
            ...signs,
            ...controls,
            ...Array.from(document.querySelectorAll('.dog .sprite, .villager .sprite'), (el) =>
              el.getBoundingClientRect(),
            ),
          ].some(
            (r) =>
              r.left < region.left ||
              r.right > region.right ||
              r.top < region.top ||
              r.bottom > region.bottom,
          ),
        overlaps: signs.some((a, i) =>
          signs
            .slice(i + 1)
            .some(
              (b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
            ),
        ),
        tiny: controls.some((r) => r.width < 44 || r.height < 44),
      }
    })
    expect(layout).toEqual({ overflow: false, clipped: false, overlaps: false, tiny: false })
    await button(page, 'Audio settings').click()
    const panel = await page.locator('#audio-options').boundingBox()
    expect(panel.x).toBeGreaterThanOrEqual(0)
    expect(panel.x + panel.width).toBeLessThanOrEqual(width)
    await page.keyboard.press('Escape')
    await button(page, 'Open terminal').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    const box = await page.getByRole('dialog').boundingBox()
    expect(box.width).toBeLessThan(width)
    expect(box.height).toBeLessThan(page.viewportSize().height)
    await button(page, 'Close terminal').click()
    if (width <= 896) await button(page, 'Menu').click()
    await link(page, 'Arcade').click()
    await expect(page.getByLabel('Snake board')).toBeInViewport()
    if (width <= 768) await expect(button(page, 'Move up')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('one activation walks to each doorway, enters automatically and allows revisits', async ({
  page,
}) => {
  test.setTimeout(85000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  for (const { id, name, worldName } of [...destinations, destinations.at(-1)]) {
    const house = button(page, 'Visit ' + (worldName || name))
    await house.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.academy[data-loading=false]')).toBeVisible({ timeout: 16500 })
    await expect(page.locator('.academy-action,.academy-prompt')).toHaveCount(0)
    const door = await page.locator('.traveler').evaluate((n) => n.style.transform)
    expect(door).toContain(points[id].x + 'px, ' + points[id].y + 'px')
    if (id === 'projects') {
      await expect(page.getByRole('group', { name: 'Projects House floor' })).toBeFocused({
        timeout: 10000,
      })
      await page.keyboard.press('e')
      await expect(page.locator('main > #projects')).toBeFocused()
      await page.goBack()
      await expect(page.locator('.academy-view')).toBeFocused()
      await button(page, 'Return to village').click()
      await expect(page.locator('.map-window')).toBeFocused()
      continue
    }
    if (['skills', 'arcade'].includes(id)) {
      await expect(page.locator('.academy[data-loading=false]')).toBeVisible()
      await expect(page.locator('.academy-action.outside')).toHaveCount(0)
      await expect(page.locator('.traveler.walking')).toHaveCount(0)
      const position = await page.locator('.traveler').evaluate((el) => el.style.transform)
      if (id === 'arcade') {
        await expect(page.getByRole('region', { name: 'Bar & Tavern' })).toBeVisible()
        await expect(page.locator('.station-sign.games')).toHaveCount(1)
        await button(page, 'Return to village').click()
        await expect(page.locator('.map-window')).toBeFocused()
        continue
      }
      await expect(page.getByRole('region', { name: 'The Skill House' })).toBeVisible()
      const room = page.locator('.academy-scene')
      await expect(room).toBeVisible()
      expect(
        await room.evaluate((el) =>
          el.getAnimations({ subtree: true }).map((a) => a.animationName),
        ),
      ).toEqual(
        expect.arrayContaining([
          'hearth-frames',
          'lamp-flicker',
          'altar-frames',
          'altar-drift',
          'pet-frames',
          'scholar-read',
          'leaf-rustle',
        ]),
      )
      await button(page, 'Return to village').click()
      await expect(page.locator('.academy')).toHaveCount(0)
      await expect(page.locator('.map-window')).toBeFocused()
      expect(await page.locator('.traveler').evaluate((el) => el.style.transform)).toEqual(position)
      continue
    }
    await expect(page.locator('.academy[data-loading=false]')).toBeVisible({ timeout: 13000 })
    await button(page, 'Room guide').click()
    await button(
      page.locator('#academy-guide'),
      id === 'about' ? 'Character profile' : 'Write a letter',
    ).click()
    await expect(page.locator('main > #' + id)).toBeFocused({ timeout: 10000 })
    await expect(page.locator('.traveler.walking')).toHaveCount(0)
    expect(
      await page.evaluate(() => {
        const actor = document.querySelector('.traveler').getBoundingClientRect()
        const map = document.querySelector('.map-window').getBoundingClientRect()
        return (
          actor.left >= map.left &&
          actor.right <= map.right &&
          actor.top >= map.top &&
          actor.bottom <= map.bottom
        )
      }),
    ).toBe(true)
    await page.goBack()
    await expect(page.locator('.academy-view')).toBeFocused()
    await button(page, 'Return to village').click()
    await expect(page.locator('.map-window')).toBeFocused()
    await expect(house).toBeInViewport()
  }
})

test('rapid activation changes direction and a direct link cancels an in-flight trip', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const about = button(page, 'Visit About')
  await about.click()
  await expect(page.locator('.traveler.walking')).toHaveCount(1)
  await expect(page.locator('.academy')).toHaveCount(0)
  const other = await button(page, 'Visit Projects').boundingBox()
  await page.mouse.click(other.x + other.width / 2, other.y + other.height / 2)
  await expect(page.getByRole('group', { name: 'Projects House floor' })).toBeFocused()
  await button(page, 'Return to village').click()
  await expect(page.locator('.map-window')).toBeFocused()
  await expect(about).toBeInViewport()
  await button(page, 'Visit Contact').click()
  await expect(page.locator('.traveler.walking')).toHaveCount(1)
  await link(page, 'Skills').click()
  await expect(page.locator('.traveler.walking')).toHaveCount(0)
  await expect(page.locator('#skills')).toBeInViewport()
  await expect(page).toHaveURL(/#skills$/)
})

test('hash entry, anchors, skills, project detail, search and remembered presentation', async ({
  page,
}) => {
  await page.goto('/#projects')
  await expect(page.locator('#projects')).toBeInViewport()
  for (const { id, name } of destinations) {
    await link(page, name).click()
    await expect(page.locator('#' + id)).toBeInViewport()
  }
  await link(page, 'Skills').click()
  await button(page, 'React, Unlocked').click()
  await expect(page.locator('.skill-details h3')).toHaveText('React')
  await expect(page.locator('.evidence a[href="#projects"]')).toHaveText([
    'Expensify',
    'EchoAI',
    'Bitwise',
  ])
  await link(page.locator('.evidence'), 'Expensify').click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('article', { name: 'Expensify' })).toBeInViewport()
  await page.getByRole('searchbox', { name: 'Search projects or tools' }).fill('Flutter')
  await expect(page.getByRole('article')).toHaveCount(1)
  await button(page, 'Flip for details on JeepNi').click()
  await expect(page.getByRole('region', { name: 'JeepNi project details' })).toContainText(
    'Google Maps routing',
  )
  await page
    .getByRole('searchbox', { name: 'Search projects or tools' })
    .fill('nonexistent-project')
  await expect(page.getByText('No matching projects')).toBeVisible()
  await button(page, 'Clear filters').click()
  await expect(page.getByRole('article')).toHaveCount(2)
  await link(page, 'Village').click()
  await button(page, 'Professional view').click()
  await expect(page.locator('.world')).toHaveCount(0)
  await page.reload()
  await expect(link(page, 'See projects')).toBeVisible()
  await button(page, 'Explore village').click()
  await expect(page.locator('.world')).toBeVisible()
})

test('terminal commands, history, escaping, focus containment and return', async ({ page }) => {
  await page.goto('/')
  const trigger = button(page, 'Open terminal')
  await trigger.click()
  const input = page.getByRole('textbox', { name: 'Command' })
  await expect(input).toBeFocused()
  await expect(page.locator('.game-viewport dialog.terminal-dialog')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBe(true)
  }
  const log = page.getByRole('log')
  for (const [text, response] of [
    ['help', 'skills'],
    ['about', about.name],
    ['education', profile.degree],
    ['projects', 'EchoAI'],
    ['skills', 'Kotlin'],
    ['contact', profile.email],
    ['github', profile.github],
    ['date', String(new Date().getFullYear())],
    ['<img src=x onerror=alert()>', 'Unknown command'],
  ]) {
    await input.fill(text)
    await input.press('Enter')
    await expect(log.locator('p').last()).toContainText(response)
    if (text === 'about') await expect(log.locator('p').last()).toContainText(about.education)
    if (text === 'education')
      await expect(log.locator('p').last()).toContainText(profile.graduation)
    if (text === 'contact') {
      await expect(log.locator('p').last()).toContainText(profile.linkedin)
      await expect(log.locator('p').last()).not.toHaveText(/\+\d{7,}/)
    }
  }
  await expect(log.locator('img')).toHaveCount(0)
  await input.fill('draft')
  await input.press('ArrowUp')
  await expect(input).toHaveValue(/onerror/)
  await input.press('ArrowDown')
  await expect(input).toHaveValue('draft')
  await input.fill('clear')
  await input.press('Enter')
  await expect(log).not.toContainText('EchoAI')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
})

test('audio is opt-in, pauses, remembers preferences and reports rejection', async ({ page }) => {
  await page.goto('/')
  const music = button(page, 'Village music')
  const audio = page.locator('audio')
  await expect(audio).toHaveJSProperty('paused', true)
  await button(page, 'Audio settings').click()
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await expect(audio).toHaveJSProperty('paused', false)
  await music.click()
  await expect(audio).toHaveJSProperty('paused', true)
  await button(page, 'Sound effects').click()
  const nature = button(page, 'Nature sounds')
  await expect(nature).toHaveAttribute('aria-pressed', 'false')
  await nature.click()
  await expect(nature).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('slider', { name: 'Master volume' }).fill('25')
  await nature.click()
  await expect(nature).toHaveAttribute('aria-pressed', 'false')
  await expect(audio).toHaveJSProperty('volume', 0.25)
  await page.reload()
  await button(page, 'Audio settings').click()
  await expect(button(page, 'Sound effects')).toHaveAttribute('aria-pressed', 'false')
  await expect(audio).toHaveJSProperty('volume', 0.25)
  await audio.evaluate((el) => {
    el.play = () => Promise.reject(Error('blocked'))
  })
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText(/Music could not start/)).toBeVisible()
})

test('contact destinations, copy success and blocked-clipboard fallback', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#contact')
  await expect(page.locator('#contact')).toContainText(profile.name)
  await expect(page.locator('#contact')).toContainText(profile.location)
  expect(profile).not.toHaveProperty('phone')
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
  await expect(page.locator('#contact')).not.toHaveText(/\+\d{7,}/)
  await expect(link(page, profile.email)).toHaveAttribute('href', 'mailto:' + profile.email)
  await expect(link(page, 'github.com/Josh20003')).toHaveAttribute('href', profile.github)
  const linkedin = link(page, 'LinkedIn')
  await expect(linkedin).toBeVisible()
  await expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/joshmenez/')
  await expect(linkedin).toHaveAttribute('target', '_blank')
  await expect(page.locator('a[target=_blank]:not([rel="noopener noreferrer"])')).toHaveCount(0)
  await button(page, 'Copy email').click()
  await expect(page.getByText('Email copied.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email)
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(Error('blocked'))
  })
  await button(page, 'Copy email').click()
  await expect(page.getByText(/Clipboard unavailable/)).toBeVisible()
})

test('missing audio APIs and denied storage do not block travel or game start', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('restricted')
      },
    })
    window.AudioContext = undefined
    window.webkitAudioContext = undefined
  })
  await page.goto('/')
  await button(page, 'Audio settings').click()
  await button(page, 'Nature sounds').click()
  await expect(page.getByText(/Nature sounds unavailable/)).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, 'Visit Bar').click()
  await page.locator('.academy[data-loading=false] .station-sign.games').click()
  await button(page.locator('.academy-panel'), 'Snake Dungeon').click()
  await button(page, 'Start game').click()
  await expect(page.locator('.hud')).toContainText('Best 100')
  await button(page, 'Pause').click()
  await expect(button(page, 'Resume')).toBeVisible()
})
