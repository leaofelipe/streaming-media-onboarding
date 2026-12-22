import type { Page } from '@playwright/test'

// The fonts Chromium really drew the element with, not the ones the CSS asked for.
export async function drawnFonts(page: Page, selector: string) {
  const session = await page.context().newCDPSession(page)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const { root } = await session.send('DOM.getDocument')
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId })
  return fonts.map(({ postScriptName, isCustomFont }) => ({ postScriptName, isCustomFont }))
}
