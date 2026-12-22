import { expect, test, type Page } from '@playwright/test'

const pages = ['/']

// The fonts Chromium really drew the element with, not the ones the CSS asked for.
async function drawnFonts(page: Page, selector: string) {
  const session = await page.context().newCDPSession(page)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const { root } = await session.send('DOM.getDocument')
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId })
  return fonts.map(({ postScriptName, isCustomFont }) => ({ postScriptName, isCustomFont }))
}

test('the guide shows its name in the approved type and colors', async ({ page }) => {
  await page.goto('/')

  const heading = page.getByRole('heading', { level: 1, name: 'Streaming Media' })
  await expect(heading).toHaveCSS('font-size', '28px')
  await expect(heading).toHaveCSS('font-weight', '600')
  await expect(heading).toHaveCSS('color', 'rgb(228, 231, 234)')
  await expect(heading).toHaveCSS('-webkit-font-smoothing', 'antialiased')
})

for (const path of pages) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} is dark with the system in ${colorScheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(path)

      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 13, 14)')
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    })
  }

  test(`${path} is never white before the CSS arrives`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.route(/\.(css|js)$/, route => route.abort())
    await page.goto(path)

    const screenshot = await page.screenshot({ clip: { x: 0, y: 0, width: 1, height: 1 } })
    const pixel = await page.evaluate(async data => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const context = document.createElement('canvas').getContext('2d')!
      context.drawImage(image, 0, 0)
      return Array.from(context.getImageData(0, 0, 1, 1).data.subarray(0, 3))
    }, screenshot.toString('base64'))

    expect(Math.max(...pixel)).toBeLessThan(32)
  })

  test(`${path} asks nothing from the internet and draws its own font`, async ({ page }) => {
    const external: string[] = []
    await page.route(
      ({ hostname }) => hostname !== 'localhost',
      route => {
        external.push(route.request().url())
        return route.abort()
      }
    )
    await page.goto(path)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await page.evaluate(() => document.fonts.ready)

    expect(await drawnFonts(page, 'h1')).toEqual([
      { postScriptName: 'IBMPlexSans-SemiBold', isCustomFont: true }
    ])
    expect(external).toEqual([])
  })
}
