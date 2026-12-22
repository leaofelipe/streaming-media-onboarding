import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'
import { findColors, findColorsInProject } from './color-boundary'

const css = 'src/ui/Piece/Piece.module.css'
const ts = 'src/visuals/palette.ts'
const tsx = 'src/ui/Piece/Piece.tsx'

const forbidden = [
  { path: css, source: '.a { color: #fff; }' },
  { path: css, source: '.a { background: #121517 }' },
  { path: css, source: '.a { color: rgb(0 0 0); }' },
  { path: css, source: '.a { color: hsl(120 50% 50%); }' },
  { path: css, source: '.a { color: oklch(0.7 0.1 160); }' },
  { path: css, source: '.a { border: 1px solid red; }' },
  { path: css, source: '.a:hover { --local: tomato; }' },
  { path: css, source: '.a { background: linear-gradient(var(--color-page), #000); }' },
  { path: ts, source: "export const video = '#25AD80'" },
  { path: ts, source: "export const problem = 'red'" },
  { path: tsx, source: '<rect fill="#25AD80" />' },
  { path: tsx, source: '<rect stroke="red" />' },
  { path: tsx, source: "<p style={{ color: 'rgb(0 0 0)' }} />" },
  { path: tsx, source: "<p style={{ border: '1px solid red' }} />" },
  { path: tsx, source: "<p style={{ border: on ? '1px solid red' : 'none' }} />" },
  { path: tsx, source: '<g><input accept="video/*" /><rect fill="#25AD80" />{/* x */}</g>' },
  { path: tsx, source: "const a = 'x // y'; const b = '#fff'" },
  { path: tsx, source: '<animate values="red;blue" />' }
]

const allowed = [
  { path: css, source: '.a { color: var(--color-text); }' },
  { path: css, source: '.a { background: transparent; }' },
  { path: css, source: '.a { fill: currentColor; }' },
  { path: css, source: '.a { color: inherit; }' },
  { path: css, source: '#fade .red:hover { color: var(--red); }' },
  { path: css, source: '/* was #fff */ .a { white-space: nowrap; }' },
  { path: tsx, source: '<rect fill="none" />' },
  { path: tsx, source: '<rect fill="currentColor" />' },
  { path: tsx, source: '<rect fill="url(#fade)" />' },
  { path: tsx, source: '<a href="#topo">Topo</a>' },
  { path: tsx, source: '<a href="#faca">Faca</a>' },
  { path: tsx, source: '<p>A palavra red num texto</p>' },
  { path: tsx, source: '<p>Lição #123</p>' },
  { path: tsx, source: "document.querySelector('#fade')" },
  { path: tsx, source: "const a = 1 // was '#fff'" },
  { path: tsx, source: '<p title="A palavra red num texto" />' },
  { path: 'src/styles/colors.css', source: ':root { --color-page: #0b0d0e; }' }
]

describe('color boundary', () => {
  test('no file of the project writes a color outside src/styles/', () => {
    expect(findColorsInProject(resolve(import.meta.dirname, '..'))).toEqual([])
  })

  test.each(forbidden)('rejects $source', ({ path, source }) => {
    expect(findColors(path, source)).toHaveLength(1)
  })

  test.each(allowed)('accepts $source', ({ path, source }) => {
    expect(findColors(path, source)).toEqual([])
  })

  test('the message names the file, the line and where colors live', () => {
    expect(findColors(css, '.a {\n  /* note\n  */\n  color: #fff;\n}')).toEqual([
      expect.stringMatching(/^src\/ui\/Piece\/Piece\.module\.css:4 .*#fff.*src\/styles\//)
    ])
  })
})
