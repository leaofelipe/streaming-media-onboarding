import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { readProgress, saveProgress, type Progress } from './progress'

const key = 'streaming-media-onboarding'
const initial = { completedLessonIds: [], menuOpen: true }

let items: Map<string, string>

const savedProgress = () => JSON.parse(items.get(key)!)

const complete = (id: string) => (progress: Progress) => ({
  ...progress,
  completedLessonIds: [...progress.completedLessonIds, id]
})

beforeEach(() => {
  items = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => items.get(name) ?? null,
    setItem: (name: string, value: string) => items.set(name, value)
  })
})

afterEach(() => vi.unstubAllGlobals())

test('without a record, it reads the initial progress and saves nothing', () => {
  expect(readProgress()).toEqual(initial)
  expect(items.size).toBe(0)
})

test('it saves both fields in the only key and reads them back', () => {
  saveProgress(complete('a'))

  expect([...items]).toEqual([[key, '{"completedLessonIds":["a"],"menuOpen":true}']])
  expect(readProgress()).toEqual({ completedLessonIds: ['a'], menuOpen: true })
})

test('it changes what is saved now, and keeps what another tab saved', () => {
  readProgress()
  items.set(key, '{"completedLessonIds":["a","b"],"menuOpen":true}')

  saveProgress(progress => ({ ...progress, menuOpen: false }))

  expect(savedProgress()).toEqual({ completedLessonIds: ['a', 'b'], menuOpen: false })
})

test('with the storage blocked, it reads the initial progress and saving does not throw', () => {
  vi.stubGlobal('localStorage', undefined)

  expect(readProgress()).toEqual(initial)
  expect(() => saveProgress(complete('a'))).not.toThrow()
})

test('with the storage full, saving does not throw and the last record stays', () => {
  saveProgress(complete('a'))
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => items.get(name) ?? null,
    setItem: () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })

  expect(() => saveProgress(complete('b'))).not.toThrow()
  expect(readProgress().completedLessonIds).toEqual(['a'])
})
