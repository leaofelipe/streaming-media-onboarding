import { expect, test } from 'vitest'
import type { Block } from './curriculum'
import { lessonPlaces, visibleBlocks } from './navigation'

const lesson = (id: string) => ({ id, title: id, shortTitle: id, path: `/${id}` })
const block = (title: string, ...ids: string[]): Block => ({ title, lessons: ids.map(lesson) })

const summary = (curriculum: Block[]) =>
  lessonPlaces(curriculum).map(({ block, lesson, previous, next }) => [
    block.title,
    lesson.id,
    previous?.id,
    next.label,
    next.path
  ])

test('previous and next follow the order of two blocks', () => {
  expect(summary([block('A', 'a1', 'a2', 'a3'), block('B', 'b1', 'b2')])).toEqual([
    ['A', 'a1', undefined, 'Próxima', '/a2'],
    ['A', 'a2', 'a1', 'Próxima', '/a3'],
    ['A', 'a3', 'a2', 'Próximo bloco', '/b1'],
    ['B', 'b1', 'a3', 'Próxima', '/b2'],
    ['B', 'b2', 'b1', 'Concluir', '/']
  ])
})

test('a block with one lesson leads to the next block, and an empty block is skipped', () => {
  expect(summary([block('A', 'a1'), block('Empty'), block('B', 'b1')])).toEqual([
    ['A', 'a1', undefined, 'Próximo bloco', '/b1'],
    ['B', 'b1', 'a1', 'Concluir', '/']
  ])
})

test('a block without lessons is not visible', () => {
  const [a, empty, b] = [block('A', 'a1'), block('Empty'), block('B', 'b1')]
  expect(visibleBlocks([a, empty, b])).toEqual([a, b])
})
