import { test, expect } from '@playwright/test'
import { projects } from '../src/data/projects.js'
import { reading } from '../src/data/academy.js'

const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const errors = new WeakMap()
test.use({ reducedMotion: 'reduce', hasTouch: true })
test.beforeEach(async ({ page }) => {
  const failures = []
  errors.set(page, failures)
  page.on('pageerror', (e) => failures.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) failures.push(e.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push(r.url())
  })
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

async function enter(page) {
  await page.goto('/')
  await page.locator('.land').evaluate(async (el) => {
    await el.decode()
    await document.fonts.ready
  })
  await page
    .locator('.map-frame')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const bounds = await page.locator('.map-frame').boundingBox()
  await button(page, 'Visit Projects').press('Enter')
  await expect(page.getByRole('group', { name: 'Projects House floor' })).toBeFocused({
    timeout: 12000,
  })
  return bounds
}
async function visit(page, name) {
  await button(page, 'Room guide').tap()
  await button(page.locator('#academy-guide'), name).tap()
  if (name !== 'Entrance') await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.academy-prompt')).toHaveCount(0)
}
async function pose(page) {
  return page
    .locator('.projects-room,.projects-room .actor')
    .evaluateAll((els) =>
      els.map((el) => [el.style.transform, el.dataset.state, el.dataset.clip, el.dataset.frame]),
    )
}

test('the gallery opens the full journal and retains its search and cards between visits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const bounds = await enter(page)
  const room = page.locator('.projects-room')
  await room.locator('.project-window').click()
  const journal = page.locator('main > #projects')
  await expect(journal).toBeFocused()
  const paused = await pose(page)
  await button(journal, 'Next page').tap()
  await button(journal, 'Flip for details on Bitwise').press('Enter')
  await expect(journal.getByRole('region', { name: 'Bitwise project details' })).toContainText(
    projects[3].achievement,
  )
  await expect(journal.getByRole('link', { name: 'Bitwise on GitHub' })).toHaveAttribute(
    'href',
    projects[3].githubUrl,
  )
  await expect(journal.getByRole('link', { name: 'Bitwise live site' })).toHaveCount(0)
  await expect(journal.locator('.book-number')).toContainText('Page 2')
  await page.keyboard.press('Escape')
  await expect(button(journal, 'Flip for details on Bitwise')).toBeFocused()
  await button(journal, 'Previous page').tap()
  await button(journal, 'Certificate').tap()
  await expect(journal).toContainText('Cybersecurity Fundamentals')
  await button(journal, 'Badges').tap()
  await button(journal, 'AWS Academy Cloud Foundations').tap()
  await expect(journal.getByRole('dialog')).toContainText('Cloud Computing')
  await button(journal, 'Close badge details').tap()
  await button(journal, 'Projects').tap()
  await journal.getByRole('searchbox').fill('Node.js')
  await button(journal, 'Flip for details on EchoAI').tap()
  await page.goBack()
  await expect(page.locator('.academy-view')).toBeFocused()
  expect(await pose(page)).toEqual(paused)
  await room.locator('.station-sign.gallery').tap()
  await expect(journal).toBeFocused()
  await expect(journal.getByRole('searchbox')).toHaveValue('Node.js')
  await expect(button(journal, 'Back to cover for EchoAI')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.academy-view')).toBeFocused()
  await visit(page, 'Entrance')
  await expect(page.locator('.academy')).toHaveCount(0)
  expect(await page.locator('.map-frame').boundingBox()).toEqual(bounds)
})

for (const [width, height] of [
  [1440, 900],
  [320, 568],
]) {
  test('exhibits, development library, developer and dogs at ' + width, async ({ page }) => {
    test.setTimeout(60000)
    await page.setViewportSize({ width, height })
    const bounds = await enter(page)
    const dialog = page.getByRole('dialog')
    const close = async () => {
      const issues = await dialog.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.getBoundingClientRect().bottom -
          el.closest('.game-viewport').getBoundingClientRect().bottom,
      ])
      expect(Math.max(...issues)).toBeLessThanOrEqual(1)
      await button(dialog, 'Close station').tap()
      expect(await page.locator('.map-frame').boundingBox()).toEqual(bounds)
    }
    await visit(page, 'Featured Projects')
    await expect(dialog.locator('.project-preview')).toHaveCount(projects.length)
    await button(dialog, 'Inspect EchoAI').tap()
    await expect(dialog.getByRole('combobox')).toHaveValue('echoai')
    await close()
    await close()
    await visit(page, 'Build Log')
    await expect(dialog.getByRole('combobox')).toHaveValue('echoai')
    await expect(dialog.locator('ol strong')).toHaveText(['Design', 'Develop', 'Test', 'Deploy'])
    await expect(dialog).not.toContainText('%')
    await dialog.getByRole('combobox').selectOption('bitwise')
    await expect(dialog).toContainText(projects[3].achievement)
    await close()
    await visit(page, 'Tech Stack')
    for (const tech of ['Flutter', 'React', 'Supabase']) {
      if (width < 640) await dialog.getByRole('combobox').selectOption(tech)
      else await button(dialog, tech).tap()
      await expect(dialog.locator('.related-work button')).toHaveText(
        projects.filter((p) => p.technologies.includes(tech)).map((p) => p.title),
      )
    }
    await button(dialog, 'JeepNi').tap()
    await expect(dialog).toContainText(projects[2].fullDescription)
    await close()
    if (width < 640) await expect(dialog.getByRole('combobox')).toHaveValue('Supabase')
    else await expect(button(dialog, 'Supabase')).toHaveAttribute('aria-pressed', 'true')
    await close()
    await visit(page, 'Development Library')
    for (const entry of reading)
      await expect(dialog.getByRole('link', { name: entry.title })).toHaveAttribute(
        'href',
        entry.url,
      )
    await close()
    await button(page, 'Room guide').tap()
    await button(page.locator('#academy-guide'), 'Developer').tap()
    await expect(dialog).toContainText('Welcome to the workshop')
    await button(dialog, 'Next').tap()
    await button(dialog, 'Next').tap()
    await button(dialog, 'Finish').tap()
    for (const name of ['Georgy', 'Alex']) {
      await visit(page, name)
      await expect(page.locator('.projects-room .' + name.toLowerCase())).toHaveAttribute(
        'data-clip',
        'happy',
      )
      await close()
    }
    await button(page, 'Return to village').tap()
    await expect(page.locator('.map-window')).toBeFocused()
  })
}
test('touch movement and the full journal work on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const bounds = await enter(page)
  const initial = await pose(page)
  const pad = button(page, 'Walk left')
  await pad.hover()
  await page.mouse.down()
  await expect.poll(async () => (await pose(page))[0][0]).not.toBe(initial[0][0])
  await page.mouse.up()
  await page.locator('.projects-room .project-window').tap()
  const journal = page.locator('main > #projects')
  await expect(journal).toBeFocused()
  const next = button(journal, 'Next page')
  await next.tap()
  await expect(journal.locator('.book-number')).toContainText('Page 2')
  await journal.locator('.folio-active .quest-cover').tap()
  await expect(journal.getByRole('region', { name: 'EchoAI project details' })).toContainText(
    projects[1].fullDescription,
  )
  await expect(button(journal, 'Back to cover for EchoAI')).toBeVisible()
  await page.goBack()
  await expect(page.locator('.academy-view')).toBeFocused()
  expect(await page.locator('.map-frame').boundingBox()).toEqual(bounds)
})
test('normal motion uses real frames, pauses behind an exhibit and cleans up on exit', async ({
  page,
}) => {
  test.setTimeout(50000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await enter(page)
  const room = page.locator('.projects-room')
  const developer = room.locator('[data-stop="trader"]')
  await expect(developer).toHaveAttribute('data-state', 'typing')
  expect(
    await room.evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.animationName)),
  ).toEqual(
    expect.arrayContaining([
      'hearth-frames',
      'lamp-flicker',
      'editor-scroll',
      'flag',
      'project-orbit',
      'project-image',
      'leaf-rustle',
      'altar-drift',
    ]),
  )
  await page.keyboard.down('Shift')
  await page.keyboard.down('ArrowLeft')
  await expect(room.locator('.student-player.running')).toHaveCount(1)
  await page.keyboard.up('ArrowLeft')
  await page.keyboard.up('Shift')
  await expect(room.locator('.student-player.walking')).toHaveCount(0)
  await expect(
    room.locator('.station-sign.featured,.station-sign.details,.station-sign.stack'),
  ).toHaveCount(0)
  await button(page, 'Room guide').click()
  await button(page.locator('#academy-guide'), 'Featured Projects').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const paused = await pose(page)
  await page.waitForTimeout(400)
  expect(await pose(page)).toEqual(paused)
  await page.keyboard.press('Escape')
  await expect(developer).toHaveAttribute('data-state', 'walking', { timeout: 16000 })
  await page.keyboard.press('Escape')
  await expect(room).toHaveCount(0)
  await expect(page.locator('.map-window')).toBeFocused()
})
