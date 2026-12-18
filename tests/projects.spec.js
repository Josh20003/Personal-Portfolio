import { test, expect } from '@playwright/test'
import { projects, journalSections, learningPlan } from '../src/data/projects.js'

const card = (page, title) => page.getByRole('article', { name: title, exact: true })
const errors = new WeakMap()
test.beforeEach(async ({ page }) => {
  const seen = []
  errors.set(page, seen)
  page.on('pageerror', (e) => seen.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) seen.push(m.text())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#projects')
  await page.locator('.quest').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

test('project covers flip independently and reset on section and search changes', async ({
  page,
}) => {
  const first = card(page, 'Expensify')
  const second = card(page, 'EchoAI')
  await expect(page.locator('.quest')).toHaveCount(projects.length)
  await expect(page.locator('#projects details')).toHaveCount(0)
  await expect(first.locator('.quest-pivot')).toHaveCSS('transition-duration', '0s')
  await first.locator('.quest-cover').click()
  await expect(second.getByRole('region')).toHaveCount(0)
  await second.getByRole('heading').click()
  await expect(page.locator('.quest[data-flipped=true]')).toHaveCount(2)
  await first.getByText('Project type').click()
  await expect(first.getByRole('region')).toHaveCount(0)
  await expect(second.getByRole('region')).toBeVisible()
  const sections = page.getByRole('group', { name: 'Journal section' })
  await expect(sections.getByRole('button')).toHaveText(['Projects', 'Certificate', 'Badges'])
  await sections.getByRole('button', { name: 'Certificate' }).click()
  await expect(page.locator('.quest')).toHaveCount(4)
  const certificate = journalSections.Certificate[0]
  const firstCert = card(page, certificate.title)
  await firstCert.locator('.quest-cover').click()
  await expect(firstCert.getByRole('region')).toContainText(certificate.issuer)
  await expect(firstCert.getByRole('region')).toContainText(certificate.date)
  await page.getByRole('searchbox', { name: 'Search certificates' }).fill(learningPlan.title)
  await expect(page.locator('.learning-plan')).toContainText(learningPlan.title)
  await expect(page.locator('.learning-plan')).toContainText('Learning plan')
  await expect(page.locator('.quest-book')).toHaveCount(0)
  await sections.getByRole('button', { name: 'Projects' }).click()
  await expect(second.getByRole('region')).toHaveCount(0)
  await second.locator('.quest-cover').click()
  const search = page.getByRole('searchbox', { name: 'Search projects or tools' })
  await search.fill('node.js')
  await expect(page.locator('.quest')).toHaveCount(1)
  await expect(second.getByRole('button', { name: /Flip for details/ })).toBeVisible()
  await search.fill('Flutter')
  await expect(card(page, 'JeepNi')).toBeVisible()
  await sections.getByRole('button', { name: 'Badges' }).press('Enter')
  await expect(page.locator('.badge-grid button')).toHaveCount(3)
  await expect(page.getByRole('searchbox', { name: 'Search badges' })).toHaveValue('')
  await sections.getByRole('button', { name: 'Projects' }).click()
  await expect(search).toHaveValue('')
  await search.fill('unknown tool')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.locator('.quest[data-flipped=false]')).toHaveCount(projects.length)
})

test('the badge book shows the uploaded training artwork, details and searchable records', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Badges', exact: true }).click()
  const grid = page.locator('.badge-grid')
  await expect(grid.locator('.badge-empty[aria-hidden=true]')).toHaveCount(6)
  const artwork = await grid
    .locator('image')
    .first()
    .evaluate(async (el) => {
      const image = new Image()
      image.src = el.getAttribute('href')
      await image.decode()
      return [image.naturalWidth, image.naturalHeight]
    })
  expect(artwork).toEqual([925, 144])
  await expect(page.locator('.book-nav')).toHaveCount(0)
  for (const badge of journalSections.Badges) {
    const entry = grid.getByRole('button', { name: badge.title, exact: true })
    await expect(entry).toContainText(badge.shortTitle)
    await expect(entry).toContainText('AWS Academy')
    await expect(entry).toContainText('Trained')
    await expect(entry.getByRole('img')).toHaveAttribute('viewBox', badge.viewBox)
    await expect(entry.locator('image')).toHaveAttribute('href', badge.image)
    await entry.press('Enter')
    const dialog = page.getByRole('dialog', { name: badge.title })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('img')).toHaveAttribute('viewBox', badge.viewBox)
    await expect(dialog.locator('dd')).toHaveText(['AWS Academy', badge.category, 'Trained'])
    await expect(dialog).toContainText('Training Badge')
    await expect(dialog.locator('p')).toHaveText(badge.fullDescription)
    await expect(dialog.getByRole('link')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(entry).toBeFocused()
  }
  const search = page.getByRole('searchbox', { name: 'Search badges' })
  await search.fill('cloud computing')
  await expect(grid.getByRole('button')).toHaveCount(2)
  await search.fill('artificial intelligence')
  await expect(grid.getByRole('button')).toHaveCount(1)
  await expect(grid).toContainText('Generative AI Foundations')
  await search.fill('trained')
  await expect(grid.getByRole('button')).toHaveCount(3)
  await search.fill('certified')
  await expect(page.getByText('No matching badges')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(grid.getByRole('button')).toHaveCount(3)
})

test('nine badge positions and the detail panel fit phone, tablet and desktop widths', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Badges', exact: true }).click()
  const grid = page.locator('.badge-grid')
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 })
    if (width === 1366) {
      await page.locator('#projects').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await expect(page.locator('.badge-book')).toBeInViewport({ ratio: 1 })
    }
    const positions = await grid.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        slots: el.childElementCount,
        columns: style.gridTemplateColumns.split(' ').length,
        rows: style.gridTemplateRows.split(' ').length,
        fits:
          el.scrollWidth <= el.clientWidth &&
          el.getBoundingClientRect().right <= innerWidth &&
          [...el.querySelectorAll('button')].every((b) => b.scrollWidth <= b.clientWidth),
      }
    })
    expect(positions).toEqual({ slots: 9, columns: 3, rows: 3, fits: true })
    await grid.getByRole('button').last().click()
    const modal = page.getByRole('dialog')
    await expect(modal).toBeVisible()
    expect(
      await modal.evaluate(
        (el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth,
      ),
    ).toBe(true)
    await modal.getByRole('button', { name: 'Close badge details' }).click()
    await expect(modal).toHaveCount(0)
  }
})

test('project keyboard focus follows the visible face, supports scrolling and opens links independently', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Next page' }).click()
  const first = card(page, projects[3].title)
  const open = first.getByRole('button', { name: /Flip for details/ })
  const back = first.getByRole('button', { name: /Back to cover/ })
  await open.press('Enter')
  await expect(back).toBeFocused()
  await expect(back).toHaveCSS('outline-style', 'solid')
  await expect(open).toHaveCount(0)
  await page.keyboard.press('Space')
  await expect(open).toBeFocused()
  await page.keyboard.press('Space')
  await page.keyboard.press('Tab')
  const story = first.getByRole('region')
  await expect(story).toBeFocused()
  await page.keyboard.press('End')
  await expect.poll(() => story.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press('Tab')
  await expect(story.getByRole('link', { name: /Open Bitwise/ })).toBeFocused()
  await page.keyboard.press('Tab')
  const link = first.getByRole('link', { name: /GitHub/ })
  await expect(link).toBeFocused()
  await page
    .context()
    .route('https://github.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Repository</title>' }),
    )
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.keyboard.press('Enter')])
  await expect(popup).toHaveURL(projects[3].githubUrl)
  await popup.close()
  await expect(back).toBeVisible()
  await link.press('Escape')
  await expect(open).toBeFocused()
  await open.press('Enter')
  await expect.poll(() => story.evaluate((el) => el.scrollTop)).toBe(0)
})

test('project cards complete a 600ms 3D turn in both directions without shifting the grid', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const first = card(page, 'Expensify')
  await first.hover()
  await expect(first).toHaveAttribute('data-flipped', 'false')
  await expect(first).not.toHaveCSS('perspective', 'none')
  const pivot = first.locator('.quest-pivot')
  await expect(pivot).toHaveCSS('transform-style', 'preserve-3d')
  for (const face of await first.locator('.quest-face').all())
    await expect(face).toHaveCSS('backface-visibility', 'hidden')
  const sizes = () =>
    page
      .locator('.quest')
      .evaluateAll((cards) =>
        cards.map((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]),
      )
  const before = await sizes()
  await pivot.evaluate((el) => {
    el.addEventListener('transitionend', (event) => {
      if (event.target === el && event.propertyName === 'transform')
        el.dataset.completed = String(event.elapsedTime)
    })
  })
  for (const sign of [-1, 1]) {
    await pivot.evaluate((el) => delete el.dataset.completed)
    await first.getByRole('button').click()
    await expect(pivot).toHaveAttribute('data-completed', '0.6')
    expect(
      await pivot.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m11),
    ).toBeCloseTo(sign)
    expect(await sizes()).toEqual(before)
  }
})

test.describe('mobile project journal', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 700 } })
  test('tapping the cover and return control, scrolling and opening a screenshot', async ({
    page,
  }) => {
    const next = page.getByRole('button', { name: 'Next page' })
    await expect(page.getByRole('article')).toHaveCount(1)
    await next.tap()
    await expect(card(page, 'EchoAI')).toBeVisible()
    await next.tap()
    await expect(page.locator('.book-number')).toHaveText('Page 3 of 4')
    await expect(card(page, 'JeepNi')).toBeVisible()
    await next.tap()
    const bitwise = card(page, 'Bitwise')
    await bitwise.scrollIntoViewIfNeeded()
    await bitwise.locator('.quest-cover').tap()
    const story = bitwise.getByRole('region')
    await expect(story).toBeVisible()
    const github = bitwise.getByRole('link', { name: /on GitHub/ })
    const pinned = await github.boundingBox()
    await story.evaluate((el) => (el.scrollTop = el.scrollHeight))
    expect(await github.boundingBox()).toEqual(pinned)
    const screen = story.getByRole('link').first()
    const [popup] = await Promise.all([page.waitForEvent('popup'), screen.tap()])
    await expect(popup).toHaveURL(/bitwise-v2\.png$/)
    await popup.close()
    await expect(bitwise.getByRole('link', { name: /on GitHub/ })).toBeInViewport()
    await bitwise.getByRole('button', { name: /Back to cover/ }).tap()
    await expect(bitwise.getByRole('button', { name: /Flip for details/ })).toBeVisible()
    await expect(next).toBeDisabled()
    await expect(page.locator('.book-number')).toHaveText('Page 4 of 4')
    await page.getByRole('button', { name: 'Previous page' }).tap()
    await expect(card(page, 'JeepNi')).toBeVisible()
  })
})

test('project artwork, scroll panes and fixed links fit from phone to desktop', async ({
  page,
}) => {
  await page
    .locator('.quest-front button')
    .evaluateAll((buttons) => buttons.forEach((button) => button.click()))
  await expect(page.locator('.quest[data-flipped=true]')).toHaveCount(projects.length)
  for (const width of [320, 375, 390, 430, 640, 767, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.getByRole('article')).toHaveCount(width < 768 ? 1 : 2)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0)
    const clipped = await page
      // The decorative title scroll projects beyond the gold rails. Check the text and controls inside it.
      .locator(
        '.quest-scroll h3, .quest-intro p, .quest-tags, .quest-bar, .quest-back, .quest-story',
      )
      .evaluateAll((items) =>
        items
          .filter(
            (el) =>
              el.scrollWidth > el.clientWidth + 1 ||
              (el.matches('.quest-story')
                ? el.clientHeight < 180
                : el.scrollHeight > el.clientHeight + 1),
          )
          .map((el) => [el.closest('article').ariaLabel, el.className]),
      )
    expect(clipped, 'Card overflow at ' + width + 'px').toEqual([])
  }
})
test('project book paging, keyboard boundaries, filters and a single matching entry', async ({
  page,
}) => {
  const next = page.getByRole('button', { name: 'Next page' })
  const previous = page.getByRole('button', { name: 'Previous page' })
  const number = page.locator('.book-number')
  const search = page.getByRole('searchbox', { name: 'Search projects or tools' })
  await expect(previous).toBeDisabled()
  await expect(number).toHaveText('Page 1 of 2')
  await card(page, 'Expensify').locator('.quest-cover').click()
  await next.press('ArrowRight')
  await expect(number).toHaveText('Page 2 of 2')
  await expect(page.locator('.quest-book')).not.toHaveAttribute('data-turn', /.+/)
  await expect(previous).toBeFocused()
  await expect(next).toBeDisabled()
  await expect(card(page, 'Bitwise')).toBeVisible()
  await expect(card(page, 'Expensify')).toHaveCount(0)
  await page.keyboard.press('ArrowRight')
  await expect(number).toHaveText('Page 2 of 2')
  await page.keyboard.press('ArrowLeft')
  await expect(card(page, 'Expensify').getByRole('region')).toBeVisible()
  await next.click()
  await search.fill('Personal Project')
  await expect(number).toHaveText('Page 1 of 2')
  await next.click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page
    .locator('.chapter-index')
    .getByRole('button', { name: /Expensify/ })
    .click()
  await expect(card(page, 'Expensify').getByRole('button')).toBeFocused()
  await expect(number).toHaveText('Page 1 of 2')
  await next.click()
  await search.fill('Echo')
  await expect(number).toHaveText('Page 1 of 1')
  await expect(previous).toBeDisabled()
  await expect(next).toBeDisabled()
  await expect(card(page, 'EchoAI')).toBeVisible()
  await search.fill('Flutter')
  await expect(card(page, 'JeepNi')).toBeVisible()
  await expect(number).toHaveText('Page 1 of 1')
  await search.fill('missing project')
  await expect(page.locator('.quest-book')).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(number).toHaveText('Page 1 of 2')
})

test('project book turns both ways, locks during each turn and keeps a stable spine', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const book = page.locator('.quest-book')
  const start = await book.boundingBox()
  for (const direction of ['forward', 'backward']) {
    const forward = direction === 'forward'
    const action = page.getByRole('button', { name: forward ? 'Next page' : 'Previous page' })
    // Hold the real animations while Playwright crosses the browser boundary.
    // On a busy machine a second click could otherwise arrive after the 600 ms turn.
    await book.evaluate((el) => {
      el.addEventListener('animationstart', function pauseTurn(event) {
        if (!event.animationName.startsWith('leaf-')) return
        el.removeEventListener('animationstart', pauseTurn)
        for (const animation of el.getAnimations({ subtree: true })) {
          if (animation.animationName?.startsWith('leaf-')) animation.pause()
        }
      })
    })
    await action.click()
    await expect(book).toHaveAttribute('data-turn', direction)
    const turns = await book.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.animationName?.startsWith('leaf-'))
        .map((a) => a.effect.getTiming().duration),
    )
    expect(turns).toEqual([600, 600])
    await page
      .locator('.book-nav button')
      .evaluateAll((buttons) => buttons.forEach((b) => b.click()))
    await book.evaluate((el) => {
      for (const animation of el.getAnimations({ subtree: true })) {
        if (animation.animationName?.startsWith('leaf-')) animation.play()
      }
    })
    await expect(book).not.toHaveAttribute('data-turn', /.+/)
    await expect(page.locator('.book-number')).toHaveText(forward ? 'Page 2 of 2' : 'Page 1 of 2')
    await expect(page.getByRole('article')).toHaveCount(2)
    const after = await book.boundingBox()
    expect(after.width).toEqual(start.width)
    expect(after.height).toEqual(start.height)
  }
})
test('project screenshots open the supplied full-resolution originals without turning a page', async ({
  page,
}) => {
  for (const [title, width, height, spread] of [
    ['Expensify', 1912, 825, 1],
    ['EchoAI', 1915, 955, 1],
    ['Bitwise', 1918, 823, 2],
  ]) {
    if (spread === 2) await page.getByRole('button', { name: 'Next page' }).click()
    const entry = card(page, title)
    await entry.getByRole('button', { name: /Flip for details/ }).click()
    const screenshot = entry.getByRole('region').getByRole('link', { name: 'Open ' + title })
    await expect(screenshot).toBeInViewport()
    const [full] = await Promise.all([page.waitForEvent('popup'), screenshot.click()])
    const size = await full.locator('img').evaluate(async (img) => {
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    })
    expect(size).toEqual([width, height])
    await full.close()
    await expect(entry).toHaveAttribute('data-flipped', 'true')
    await expect(page.locator('.book-number')).toHaveText(`Page ${spread} of 2`)
  }
})
