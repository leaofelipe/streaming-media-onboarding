import { expect, test, type Page } from '@playwright/test'

const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement!
    const { outlineStyle, outlineWidth, textDecorationLine, textDecorationThickness } =
      getComputedStyle(element)
    return {
      name: element.getAttribute('aria-label') ?? element.textContent,
      sign:
        outlineStyle === 'solid'
          ? `outline ${outlineWidth}`
          : `${textDecorationLine} ${textDecorationThickness}`
    }
  })

async function tabThrough(page: Page, count: number) {
  const stops = []
  for (let press = 0; press < count; press++) {
    await page.keyboard.press('Tab')
    stops.push(await focused(page))
  }
  return stops
}

test('Tab reaches every control, each with a visible focus', async ({ page }) => {
  await page.setViewportSize({ width: 680, height: 680 })
  await page.goto('/streaming/pace')
  await page.getByRole('heading', { level: 1 }).waitFor()

  expect(await tabThrough(page, 7)).toEqual([
    { name: 'Streaming Media', sign: 'underline 2px' },
    { name: 'Fechar menu', sign: 'outline 2px' },
    { name: 'Streaming', sign: 'underline 2px' },
    { name: 'Assistir enquanto chega', sign: 'underline 2px' },
    { name: 'O ritmo do vídeo', sign: 'underline 2px' },
    { name: 'Anterior', sign: 'underline 2px' },
    { name: 'Concluir', sign: 'underline 2px' }
  ])
})

test('Enter and Space do everything in the small screen menu', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/streaming/basics')
  await page.getByRole('heading', { level: 1 }).waitFor()

  await page.keyboard.press('Tab')
  expect(await focused(page)).toEqual({ name: 'Abrir menu', sign: 'outline 2px' })
  await page.keyboard.press('Enter')
  expect(await focused(page)).toEqual({ name: 'Fechar menu', sign: 'outline 2px' })

  const block = page.getByRole('button', { name: 'Streaming' })
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(block).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Enter')
  await expect(block).toHaveAttribute('aria-expanded', 'true')

  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/streaming/pace')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('the link of an unknown address has a visible focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/nada')
  await page.getByRole('heading', { level: 1 }).waitFor()

  const [, link] = await tabThrough(page, 2)
  expect(link).toEqual({ name: 'Ir para o início', sign: 'outline 2px' })
})

test('a mouse click does not show the focus sign', async ({ page }) => {
  await page.goto('/streaming/basics')

  for (const name of ['Fechar menu', 'Abrir menu']) {
    await page.getByRole('button', { name }).click()
    expect((await focused(page)).sign).toMatch(/^none/)
  }
  await page.getByRole('link', { name: 'O ritmo do vídeo' }).click()
  expect((await focused(page)).sign).toMatch(/^none/)
})
