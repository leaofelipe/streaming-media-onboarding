import { expect, test } from 'vitest'
import { curriculum } from './curriculum'

// Every id ever used, in any order. Saved progress depends on them: only add to this list, never
// change or remove an id, and never give an old id to another lesson.
const registeredIds = ['streaming-basics', 'streaming-pace']

const lessons = curriculum.flatMap(({ lessons }) => lessons)

test('the lesson ids are exactly the registered ones: register a new id here', () => {
  expect(lessons.map(({ id }) => id).sort()).toEqual([...registeredIds].sort())
})

test('no two lessons share an address', () => {
  const paths = lessons.map(({ path }) => path)
  expect(new Set(paths).size).toBe(paths.length)
})
