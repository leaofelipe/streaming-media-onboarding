import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import type { Block } from '../../lessons/curriculum'
import { createRoutes } from './routes'

const lesson = (id: string) => ({ id, title: `Título ${id}`, shortTitle: id, path: `/${id}` })

const curriculum: Block[] = [
  { title: 'Bloco A', lessons: ['a1', 'a2', 'a3', 'a4'].map(lesson) },
  { title: 'Bloco vazio', lessons: [] },
  { title: 'Bloco B', lessons: ['b1', 'b2'].map(lesson) }
]

afterEach(() => vi.unstubAllGlobals())

function render(path: string, completedLessonIds: string[] = [], blocks = curriculum) {
  const saved = JSON.stringify({ completedLessonIds, menuOpen: true })
  vi.stubGlobal('localStorage', { getItem: () => saved })

  const router = createMemoryRouter(createRoutes(blocks), {
    initialEntries: [path]
  })
  return renderToStaticMarkup(<RouterProvider router={router} />)
}

const all = (markup: string, pattern: RegExp) => [...markup.matchAll(pattern)].map(([, x]) => x)
const marks = (markup: string) => all(markup, /aria-label="(Concluída|Não concluída)"/g)
const openLessons = (markup: string) => all(markup, /<\/svg>(\w\d)<\/a>/g)
const spans = (markup: string, kind: 'dot' | 'line') =>
  all(markup, new RegExp(`<span class="[^"]*${kind}[^"]*"([^>]*)>`, 'g')).map(attributes =>
    all(attributes ?? '', /data-(\w+)/g).join(' ')
  )

test('the menu opens the block of the lesson and marks only that lesson as current', () => {
  const markup = render('/a3')

  expect(openLessons(markup)).toEqual(['a1', 'a2', 'a3', 'a4'])
  expect(all(markup, /aria-current="page"[^>]*href="([^"]+)"/g)).toEqual(['/a3'])
  expect(all(markup, /aria-expanded="(\w+)"/g)).toEqual(['true', 'false'])
})

test('a block without lessons is not in the menu', () => {
  expect(render('/a1')).not.toContain('Bloco vazio')
})

test('completed lessons get the check in the menu and green dots, with green lines after them', () => {
  const markup = render('/a3', ['a1', 'a3'])

  expect(marks(markup)).toEqual(['Concluída', 'Não concluída', 'Concluída', 'Não concluída'])
  expect(spans(markup, 'dot')).toEqual(['completed', '', 'current completed', ''])
  expect(spans(markup, 'line')).toEqual(['completed', '', 'completed'])
  expect(markup).toContain('aria-label="Lição 3 de 4"')
})

test('a completed lesson that is not in the curriculum is ignored, and the others stay', () => {
  const markup = render('/a3', ['lesson-gone', 'a1'])

  expect(marks(markup)).toEqual(['Concluída', ...Array(3).fill('Não concluída')])
  expect(spans(markup, 'dot')).toEqual(['completed', '', 'current', ''])
})

test('no lesson is completed when the list is empty', () => {
  const markup = render('/a3')

  expect(marks(markup)).toEqual(Array(4).fill('Não concluída'))
  expect(spans(markup, 'dot')).toEqual(['', '', 'current', ''])
  expect(spans(markup, 'line')).toEqual(['', '', ''])
})

test.each([
  { path: '/a1', texts: ['Próxima'], arrows: 1 },
  { path: '/a2', texts: ['Anterior', 'Próxima'], arrows: 2 },
  { path: '/a4', texts: ['Anterior', 'Próximo bloco'], arrows: 2 },
  { path: '/b2', texts: ['Anterior', 'Concluir'], arrows: 1 }
])('$path has the buttons $texts', ({ path, texts, arrows }) => {
  const markup = render(path)

  expect(all(markup, /(Anterior|Próxima|Próximo bloco|Concluir)/g)).toEqual(texts)
  expect(all(markup, /(lucide-arrow-(?:left|right))/g)).toHaveLength(arrows)
})

test('a lesson shows the content it brings in the curriculum, or only the title', () => {
  const Content = () => <p>Conteúdo da a1</p>
  const lessons = [{ ...lesson('a1'), Content }, lesson('a2')]
  const blocks = [{ title: 'Bloco A', lessons }]

  expect(render('/a1', [], blocks)).toMatch(/<h1>Título a1<\/h1><div[^>]*><p>Conteúdo da a1/)
  expect(render('/a2', [], blocks)).toMatch(/<h1>Título a2<\/h1><div class="[^"]*buttons/)
})

test('an unknown address keeps the menu, without dots and buttons', () => {
  const markup = render('/nada')

  expect(markup).toContain('Página não encontrada')
  expect(all(markup, /aria-expanded="(\w+)"/g)).toEqual(['false', 'false'])
  expect(markup).not.toMatch(/Lição \d|Anterior|Próxim|Concluir/)
})
