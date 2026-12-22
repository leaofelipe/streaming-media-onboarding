import { expect, test } from '@playwright/test'

const first = 'Streaming é assistir enquanto o vídeo chega'
const second = 'O vídeo precisa chegar no ritmo em que é assistido'

for (const { path, title } of [
  { path: '/streaming/basics', title: first },
  { path: '/streaming/pace', title: second }
]) {
  test(`${path} opens its lesson, also after a reload`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page).toHaveTitle(`${title} - Streaming Media`)

    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  })
}

test('/ opens the first lesson, and Back leaves the guide', async ({ page }) => {
  await page.goto('/sample')
  await page.goto('/')
  await expect(page).toHaveURL('/streaming/basics')

  await page.goBack()
  await expect(page).toHaveURL('/sample')
})

test('the buttons go through the lessons, and Back returns to the one left through /', async ({
  page
}) => {
  await page.goto('/streaming/basics')
  await expect(page.getByRole('link', { name: 'Anterior' })).toHaveCount(0)

  await page.getByRole('link', { name: 'Próxima' }).click()
  await expect(page).toHaveURL('/streaming/pace')

  await page.getByRole('link', { name: 'Anterior' }).click()
  await expect(page).toHaveURL('/streaming/basics')

  await page.goto('/streaming/pace')
  await page.getByRole('link', { name: 'Concluir' }).click()
  await expect(page).toHaveURL('/streaming/basics')

  await page.goBack()
  await expect(page).toHaveURL('/streaming/pace')
})

test('a new lesson opens at the top, and the buttons come after a tall lesson', async ({
  page
}) => {
  await page.goto('/streaming/basics')
  await page.addStyleTag({ content: 'h1 { height: 3000px }' })

  const next = page.getByRole('link', { name: 'Próxima' })
  expect((await next.boundingBox())!.y).toBeGreaterThan(3000)

  await next.click()
  await expect(page).toHaveURL('/streaming/pace')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

for (const path of ['/nada', '/streaming', '/streaming/nada']) {
  test(`${path} says that the address does not exist`, async ({ page }) => {
    await page.goto(path)

    await expect(page).toHaveTitle('Página não encontrada - Streaming Media')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada')
    await expect(page.getByText('Este endereço não existe no guia.')).toBeVisible()
    await expect(page.getByRole('link', { name: /Próxim|Anterior|Concluir/ })).toHaveCount(0)

    await page.getByRole('link', { name: 'Ir para o início' }).click()
    await expect(page).toHaveURL('/streaming/basics')
  })
}

test('the buttons sit in the corners with the approved size', async ({ page }) => {
  await page.setViewportSize({ width: 680, height: 680 })
  await page.goto('/streaming/pace')

  const previous = (await page.getByRole('link', { name: 'Anterior' }).boundingBox())!
  const next = (await page.getByRole('link', { name: 'Concluir' }).boundingBox())!
  const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!

  for (const { width, height } of [previous, next]) {
    expect({ width, height }).toEqual({ width: 156, height: 44 })
  }
  expect(previous.x).toBe(title.x)
  expect(next.x + next.width).toBe(680 - 32)
  expect(next.y + next.height).toBe(680 - 28)
})
