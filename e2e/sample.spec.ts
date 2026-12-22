import { expect, test } from '@playwright/test'
import { drawnFonts } from './drawn-fonts'

test.use({ viewport: { width: 680, height: 680 } })

test('the guide does not link to the sample page', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Streaming Media')
  await expect(page.locator('a')).toHaveCount(0)
})

test('the title and the panel look like the reference', async ({ page }) => {
  await page.goto('/amostra')

  const heading = page.getByRole('heading', { level: 1, name: 'Amostra' })
  await expect(heading).toHaveCSS('font-size', '28px')
  await expect(heading).toHaveCSS('line-height', '35px')
  await expect(heading).toHaveCSS('font-weight', '600')
  await expect(heading).toHaveCSS('color', 'rgb(228, 231, 234)')

  const panel = page.locator('div', { has: page.getByText('Fechar menu') }).last()
  await expect(panel).toHaveCSS('background-color', 'rgb(18, 21, 23)')
  await expect(panel).toHaveCSS('width', '368px')
  await expect(panel).toHaveCSS('border-radius', '16px')
  await expect(panel).toHaveCSS('border-style', 'none')
  await expect(panel).toHaveCSS('box-shadow', 'none')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow).toBe(0)
})

test('text, new term and secondary text follow the identity', async ({ page }) => {
  await page.goto('/amostra')

  const text = page.getByText('Um vídeo é uma sequência')
  await expect(text).toHaveCSS('font-size', '18px')
  await expect(text).toHaveCSS('font-weight', '400')
  await expect(text).toHaveCSS('color', 'rgb(184, 189, 196)')

  const term = page.locator('dfn')
  await expect(term).toHaveCSS('font-weight', '500')
  await expect(term).toHaveCSS('font-style', 'normal')
  await expect(term).toHaveCSS('color', 'rgb(76, 203, 159)')

  await expect(page.getByText('Texto secundário, para')).toHaveCSS('color', 'rgb(149, 155, 163)')
})

const colors = [
  { use: 'Página', swatches: { '--color-page': 'rgb(11, 13, 14)' } },
  { use: 'Painel do desenho', swatches: { '--color-panel': 'rgb(18, 21, 23)' } },
  { use: 'Título', swatches: { '--color-heading': 'rgb(228, 231, 234)' } },
  { use: 'Texto', swatches: { '--color-text': 'rgb(184, 189, 196)' } },
  { use: 'Texto secundário', swatches: { '--color-text-secondary': 'rgb(149, 155, 163)' } },
  {
    use: 'Vídeo e concluído',
    swatches: { '--color-video': 'rgb(37, 173, 128)', '--color-done': 'rgb(37, 173, 128)' }
  },
  { use: 'Termo novo', swatches: { '--color-term': 'rgb(76, 203, 159)' } }
]

for (const { use, swatches } of colors) {
  test(`the sample page shows the color for "${use}"`, async ({ page }) => {
    await page.goto('/amostra')

    const item = page
      .getByRole('listitem')
      .filter({ has: page.getByText(use, { exact: true }) })
      .filter({ hasText: '--color-' })

    for (const [variable, value] of Object.entries(swatches)) {
      await expect(item).toContainText(variable)
      const swatch = item.locator(`[style*="${variable})"]`)
      await expect(swatch).toBeVisible()
      await expect(swatch).toHaveCSS('background-color', value)
      await expect(swatch.locator('..')).not.toHaveCSS('background-color', value)
    }
  })
}

for (const { name, size } of [
  { name: 'Fechar menu', size: '20' },
  { name: 'Abrir menu', size: '20' },
  { name: 'Seta para baixo', size: '16' },
  { name: 'Seta para cima', size: '16' }
]) {
  test(`the sample page shows the icon "${name}"`, async ({ page }) => {
    await page.goto('/amostra')

    const icon = page.getByRole('listitem').filter({ hasText: name }).locator('svg')
    await expect(icon).toBeVisible()
    await expect(icon).toHaveAttribute('height', size)
    await expect(icon).toHaveCSS('color', 'rgb(149, 155, 163)')
  })
}

for (const { selector, font } of [
  { selector: 'h1', font: 'IBMPlexSans-SemiBold' },
  { selector: 'p', font: 'IBMPlexSans-Regular' },
  { selector: 'dfn', font: 'IBMPlexSans-Medium' }
]) {
  test(`<${selector}> is drawn with ${font}`, async ({ page }) => {
    await page.goto('/amostra')
    await page.evaluate(() => document.fonts.ready)

    // The paragraph has accents, so a font without them would show up here as a second one.
    expect(await drawnFonts(page, selector)).toContainEqual({
      postScriptName: font,
      isCustomFont: true
    })
    expect((await drawnFonts(page, selector)).every(({ isCustomFont }) => isCustomFont)).toBe(true)
  })
}
