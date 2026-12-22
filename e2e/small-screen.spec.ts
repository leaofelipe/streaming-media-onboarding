import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 360, height: 740 } })

const menu = (page: Page) => page.getByRole('dialog', { name: 'Menu' })
const openButton = (page: Page) => page.getByRole('button', { name: 'Abrir menu' })

async function openMenu(page: Page) {
  await openButton(page).click()
  await expect(menu(page)).toBeVisible()
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

test('the menu starts closed, opens over the lesson and goes to another lesson', async ({
  page
}) => {
  await page.goto('/streaming/basics')
  await expect(menu(page)).toBeHidden()

  const title = page.getByRole('heading', { level: 1 })
  const before = await title.boundingBox()
  await openMenu(page)
  expect(await title.boundingBox()).toEqual(before)
  await expect(menu(page)).toHaveCSS('width', '248px')

  await menu(page).getByRole('link', { name: 'Bitrate e banda' }).click()
  await expect(page).toHaveURL('/streaming/pace')
  await expect(menu(page)).toBeHidden()
})

test('the menu closes in every way that keeps the lesson, and the focus returns', async ({
  page
}) => {
  await page.goto('/streaming/pace')
  const next = (await page.getByRole('link', { name: 'Concluir' }).boundingBox())!

  const ways = {
    'close button': () => page.getByRole('button', { name: 'Fechar menu' }).click(),
    Escape: () => page.keyboard.press('Escape'),
    'click outside, over the next button': () =>
      page.mouse.click(next.x + next.width - 5, next.y + 20)
  }

  for (const [way, close] of Object.entries(ways)) {
    await openMenu(page)
    await close()
    await expect(menu(page), way).toBeHidden()
    await expect(openButton(page), way).toBeFocused()
    await expect(page, way).toHaveURL('/streaming/pace')
  }
})

test('the menu closes with the current lesson, the guide name and Back', async ({ page }) => {
  await page.goto('/streaming/basics')
  await page.getByRole('link', { name: 'Próxima' }).click()

  await openMenu(page)
  await menu(page).getByRole('link', { name: 'Bitrate e banda' }).click()
  await expect(menu(page)).toBeHidden()
  await expect(page).toHaveURL('/streaming/pace')

  await openMenu(page)
  await menu(page).getByRole('link', { name: 'Streaming Media' }).click()
  await expect(menu(page)).toBeHidden()
  await expect(page).toHaveURL('/streaming/basics')

  await openMenu(page)
  await page.goBack()
  await expect(page).toHaveURL('/streaming/pace')
  await expect(menu(page)).toBeHidden()
})

test('opening and closing a block keeps the menu open', async ({ page }) => {
  await page.goto('/streaming/basics')
  await openMenu(page)
  const block = menu(page).getByRole('button', { name: 'Streaming' })

  await block.click()
  await expect(menu(page).getByRole('link', { name: 'Bitrate e banda' })).toHaveCount(0)
  await block.click()
  await expect(menu(page).getByRole('link', { name: 'Bitrate e banda' })).toBeVisible()
})

test('the lesson behind the menu does not scroll or take the focus', async ({ page }) => {
  await page.goto('/streaming/basics')
  await page.addStyleTag({ content: 'h1 { height: 3000px }' })
  await openMenu(page)

  await page.mouse.move(320, 400)
  await page.mouse.wheel(0, 500)
  for (let press = 0; press < 12; press++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(false)
  }
  expect(await page.evaluate(() => scrollY)).toBe(0)

  await page.keyboard.press('Escape')
  await page.mouse.wheel(0, 500)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test('the menu moves to the side at 680px and remembers how it was there', async ({ page }) => {
  const resize = (width: number) => page.setViewportSize({ width, height: 740 })
  const side = page.getByRole('complementary')

  await resize(680)
  await page.goto('/streaming/basics')
  await expect(side).toBeVisible()

  await resize(679)
  await expect(side).toHaveCount(0)
  await expect(menu(page)).toBeHidden()

  await openMenu(page)
  await resize(680)
  await expect(side).toBeVisible()
  await expect(menu(page)).toHaveCount(0)

  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await resize(679)
  await openMenu(page)
  await resize(680)
  await expect(side).toHaveCount(0)
  await expect(openButton(page)).toBeVisible()
})

test('dots that do not fit go below the block name in one row', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/streaming/basics')
  const dots = page.getByRole('img', { name: 'Lição 1 de 2' })
  const name = page
    .locator('main div', { has: dots })
    .last()
    .getByText('Streaming', { exact: true })
  expect((await dots.boundingBox())!.y).toBeLessThan((await name.boundingBox())!.y + 20)

  // The guide has only two lessons so far, so the test repeats the last one.
  await dots.evaluate(element => {
    for (let count = 2; count < 12; count++) {
      for (const child of [...element.children].slice(-2)) element.append(child.cloneNode())
    }
  })

  const row = (await dots.boundingBox())!
  const block = (await name.boundingBox())!
  expect(row.y).toBeGreaterThanOrEqual(block.y + block.height)
  expect(row.height).toBe(16)
  expect(row.x + row.width).toBeLessThanOrEqual(300)
  expect(await overflow(page)).toBe(0)
})

for (const width of [320, 340, 360, 679, 680, 1440]) {
  test(`nothing overflows at ${width}px, and the buttons share the row`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('/streaming/pace')
    const previous = (await page.getByRole('link', { name: 'Anterior' }).boundingBox())!
    const last = (await page.getByRole('link', { name: 'Concluir' }).boundingBox())!

    expect(await overflow(page)).toBe(0)
    expect(previous.y).toBe(last.y)
    expect(previous.width).toBeCloseTo(Math.min(156, (width - 40 - 12) / 2), 1)
    expect(last.width).toBeCloseTo(previous.width, 1)
  })
}

test('on a wide screen the lesson has 720px in the center of its space', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/streaming/pace')
  const edges = async () => {
    const first = (await page.getByRole('link', { name: 'Anterior' }).boundingBox())!
    const last = (await page.getByRole('link', { name: 'Concluir' }).boundingBox())!
    return [first.x, last.x + last.width]
  }

  expect(await edges()).toEqual([484, 1204])
  await page.getByRole('button', { name: 'Fechar menu' }).click()
  expect(await edges()).toEqual([360, 1080])
})
