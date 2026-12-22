import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App'

test('the app shows the guide name as its level 1 heading', () => {
  expect(renderToStaticMarkup(<App />)).toContain('<h1>Streaming Media</h1>')
})
