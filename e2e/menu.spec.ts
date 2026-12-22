import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 680, height: 680 } })

test('the menu highlights the lesson without a box and opens another one', async ({ page }) => {
  await page.goto('/streaming/basics')
  const menu = page.getByRole('navigation', { name: 'Blocos e lições' })
  const current = menu.getByRole('link', { name: 'Assistir enquanto chega' })
  const other = menu.getByRole('link', { name: 'O ritmo do vídeo' })

  await expect(current).toHaveAttribute('aria-current', 'page')
  await expect(current).toHaveCSS('color', 'rgb(228, 231, 234)')
  await expect(current).toHaveCSS('font-weight', '500')
  await expect(current).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(current).toHaveCSS('border-style', 'none')
  await expect(current.locator('circle')).toHaveCSS('stroke', 'rgb(228, 231, 234)')
  await expect(other).toHaveCSS('color', 'rgb(149, 155, 163)')
  await expect(other.locator('circle')).toHaveCSS('stroke', 'rgb(74, 82, 88)')
  await expect(page.getByRole('img', { name: 'Lição 1 de 2' })).toBeVisible()

  await other.click()
  await expect(page).toHaveURL('/streaming/pace')
  await expect(other).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('img', { name: 'Lição 2 de 2' })).toBeVisible()

  await page.getByRole('link', { name: 'Streaming Media' }).click()
  await expect(page).toHaveURL('/streaming/basics')
})

test('a block closes and opens without leaving the lesson', async ({ page }) => {
  await page.goto('/streaming/pace')
  const block = page.getByRole('button', { name: 'Streaming' })
  const lesson = page.getByRole('link', { name: 'O ritmo do vídeo' })

  await block.click()
  await expect(lesson).toHaveCount(0)
  await block.click()
  await expect(lesson).toBeVisible()
  await expect(page).toHaveURL('/streaming/pace')
})

test('the menu closes and opens again, and the focus follows', async ({ page }) => {
  await page.goto('/streaming/basics')
  const open = page.getByRole('button', { name: 'Abrir menu' })
  const close = page.getByRole('button', { name: 'Fechar menu' })
  const menu = page.getByRole('navigation')

  await close.click()
  await expect(menu).toHaveCount(0)
  await expect(page.getByRole('main')).toHaveCSS('width', '680px')
  await expect(open).toBeFocused()

  await page.getByRole('link', { name: 'Próxima' }).click()
  await expect(page).toHaveURL('/streaming/pace')
  await expect(menu).toHaveCount(0)

  await open.click()
  await expect(menu).toBeVisible()
  await expect(close).toBeFocused()

  await page.reload()
  await expect(menu).toBeVisible()

  await close.click()
  await page.reload()
  await expect(open).toBeVisible()
  await expect(menu).toHaveCount(0)
})

test('the menu can be opened on an unknown address', async ({ page }) => {
  await page.goto('/nada')
  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await expect(page.getByRole('navigation')).toBeVisible()
})

test('the menu scrolls inside and stays in view while the lesson scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 680, height: 150 })
  await page.goto('/streaming/basics')
  await page.addStyleTag({ content: 'h1 { height: 3000px }' })

  await page.evaluate(() => scrollTo(0, 1000))
  await expect(page.getByRole('button', { name: 'Fechar menu' })).toBeInViewport()

  await page.mouse.move(100, 75)
  await page.mouse.wheel(0, 500)
  await expect(page.getByRole('link', { name: 'O ritmo do vídeo' })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => scrollY)).toBe(1000)
})

test('closing the menu keeps the place in a tall lesson', async ({ page }) => {
  await page.goto('/streaming/basics')
  await page.addStyleTag({ content: 'h1 { height: 3000px }' })
  await page.evaluate(() => scrollTo(0, 1500))

  await page.getByRole('button', { name: 'Fechar menu' }).click()
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeFocused()
  expect(await page.evaluate(() => scrollY)).toBe(1500)
})
