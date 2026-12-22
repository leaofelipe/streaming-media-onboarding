import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 1280, height: 720 } })

const green = 'rgb(37, 173, 128)'
const key = 'streaming-media-onboarding'

const next = (page: Page) => page.getByRole('link', { name: /Próxima|Concluir/ })
const saved = (page: Page) =>
  page.evaluate(name => JSON.parse(localStorage.getItem(name) ?? 'null'), key)

/** The marks in the menu, in the order of the lessons. */
async function expectMarks(page: Page, marks: ('Concluída' | 'Não concluída')[]) {
  const lessons = page.getByRole('navigation').getByRole('listitem')
  await expect(lessons).toHaveCount(marks.length)
  for (const [index, mark] of marks.entries()) {
    await expect(lessons.nth(index).getByRole('img', { name: mark, exact: true })).toBeVisible()
  }
}

test('the next button completes the lesson, and the check stays after a reload', async ({
  page
}) => {
  await page.goto('/streaming/basics')
  await expectMarks(page, ['Não concluída', 'Não concluída'])
  expect(await saved(page)).toBeNull()

  await next(page).click()
  await expect(page).toHaveURL('/streaming/pace')

  for (const visit of ['now', 'after a reload']) {
    await test.step(visit, async () => {
      if (visit !== 'now') await page.reload()
      await expectMarks(page, ['Concluída', 'Não concluída'])
      const dots = page.getByRole('img', { name: 'Lição 2 de 2' }).locator('span')
      await expect(dots.nth(0)).toHaveCSS('background-color', green)
      await expect(dots.nth(1)).toHaveCSS('background-color', green)
      await expect(dots.nth(2)).not.toHaveCSS('background-color', green)
    })
  }
  expect(await saved(page)).toEqual({ completedLessonIds: ['streaming-basics'], menuOpen: true })
})

test('Enter on "Concluir" completes the last lesson, only once', async ({ page }) => {
  for (let visit = 0; visit < 2; visit++) {
    await page.goto('/streaming/pace')
    await next(page).press('Enter')
    await expect(page).toHaveURL('/streaming/basics')
    await expectMarks(page, ['Não concluída', 'Concluída'])
  }
  expect((await saved(page)).completedLessonIds).toEqual(['streaming-pace'])
})

test('no other way out of a lesson completes it', async ({ page }) => {
  await page.goto('/streaming/basics')
  await page.getByRole('link', { name: 'O ritmo do vídeo' }).click()
  await expect(page).toHaveURL('/streaming/pace')
  await page.getByRole('link', { name: 'Anterior' }).click()
  await expect(page).toHaveURL('/streaming/basics')
  await page.goBack()
  await expect(page).toHaveURL('/streaming/pace')
  await page.getByRole('link', { name: 'Streaming Media' }).click()
  await expect(page).toHaveURL('/streaming/basics')
  await next(page).click({ modifiers: ['Alt'] })

  await expect(page).toHaveURL('/streaming/basics')
  await expectMarks(page, ['Não concluída', 'Não concluída'])
  expect(await saved(page)).toBeNull()
})

test('a double click goes forward and completes one lesson only', async ({ page }) => {
  await page.goto('/streaming/basics')
  await next(page).dblclick({ delay: 30 })

  await expectMarks(page, ['Concluída', 'Não concluída'])
  await expect(page).toHaveURL('/streaming/pace')
})

for (const modifier of ['ControlOrMeta', 'Shift'] as const) {
  test(`${modifier} + click completes the lesson, also in the tab it opens`, async ({
    page,
    context
  }) => {
    await page.goto('/streaming/basics')
    const opening = context.waitForEvent('page')
    await next(page).click({ modifiers: [modifier] })
    const opened = await opening

    await expect(opened).toHaveURL('/streaming/pace')
    await expectMarks(opened, ['Concluída', 'Não concluída'])
    await expect(page).toHaveURL('/streaming/basics')
    await expectMarks(page, ['Concluída', 'Não concluída'])
  })
}

test('two tabs keep what each one completed, and show it after a reload', async ({
  page,
  context
}) => {
  const other = await context.newPage()
  await page.goto('/streaming/basics')
  await other.goto('/streaming/pace')
  await expectMarks(page, ['Não concluída', 'Não concluída'])
  await expectMarks(other, ['Não concluída', 'Não concluída'])

  await next(page).click()
  await expectMarks(page, ['Concluída', 'Não concluída'])
  await next(other).click()
  await expectMarks(other, ['Não concluída', 'Concluída'])

  await other.reload()
  await expectMarks(other, ['Concluída', 'Concluída'])
})

test('with the storage blocked, the guide works and forgets on reload', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError')
      }
    })
  )

  await page.goto('/streaming/basics')
  await next(page).click()
  await expect(page).toHaveURL('/streaming/pace')
  await expectMarks(page, ['Concluída', 'Não concluída'])

  await page.reload()
  await expectMarks(page, ['Não concluída', 'Não concluída'])
  expect(errors).toEqual([])
})

test('closing the menu in an old tab keeps what another tab completed', async ({
  page,
  context
}) => {
  const other = await context.newPage()
  await page.goto('/streaming/basics')
  await expectMarks(page, ['Não concluída', 'Não concluída'])
  await other.goto('/streaming/basics')
  await next(other).click()
  await expect(other).toHaveURL('/streaming/pace')
  await next(other).click()
  await expect(other).toHaveURL('/streaming/basics')

  await page.getByRole('button', { name: 'Fechar menu' }).click()

  expect(await saved(page)).toEqual({
    completedLessonIds: ['streaming-basics', 'streaming-pace'],
    menuOpen: false
  })
})

test('the small screen menu and the window width do not change the saved menu', async ({
  page
}) => {
  const open = page.getByRole('button', { name: 'Abrir menu' })
  const side = page.getByRole('complementary')
  const dialog = page.getByRole('dialog', { name: 'Menu' })

  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/streaming/basics')
  await expect(dialog).toBeHidden()
  await open.click()
  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(side).toBeVisible()
  expect(await saved(page)).toBeNull()

  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await page.setViewportSize({ width: 360, height: 740 })
  await page.reload()
  await open.click()
  await expect(dialog).toBeVisible()
  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(open).toBeVisible()
  await expect(side).toHaveCount(0)
  expect((await saved(page)).menuOpen).toBe(false)
})

test('a damaged record does not break the guide, and an unknown lesson stays saved', async ({
  page
}) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  const open = async (record: string) => {
    await page.goto('/streaming/basics')
    await page.evaluate(([name, value]) => localStorage.setItem(name!, value!), [key, record])
    await page.goto('/streaming/pace')
  }

  await open('{not json')
  await expectMarks(page, ['Não concluída', 'Não concluída'])

  await open('{"completedLessonIds":["lesson-gone","streaming-basics"],"menuOpen":"x"}')
  await expectMarks(page, ['Concluída', 'Não concluída'])
  await next(page).click()
  await expectMarks(page, ['Concluída', 'Concluída'])
  expect(await saved(page)).toEqual({
    completedLessonIds: ['lesson-gone', 'streaming-basics', 'streaming-pace'],
    menuOpen: true
  })
  expect(errors).toEqual([])
})
