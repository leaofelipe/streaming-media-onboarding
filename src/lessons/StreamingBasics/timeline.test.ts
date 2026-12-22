import { expect, test } from 'vitest'
import {
  downloadBlocks,
  filledPart,
  initialComparison,
  inSteps,
  pieceInBar,
  positionInBar,
  reduceComparison,
  streamingBlocks,
  viewComparison,
  type Comparison
} from './timeline'

const running = (seconds: number): Comparison => ({ phase: 'running', seconds })
const frame = (elapsed: number) => ({ type: 'frame', elapsed }) as const

const status = (comparison: Comparison) => {
  const { download, streaming } = viewComparison(comparison)
  return [download.status, streaming.status]
}

test('it opens stopped, and no frame moves it', () => {
  expect(initialComparison).toEqual({ phase: 'idle', seconds: 0 })
  expect(reduceComparison(initialComparison, frame(50))).toEqual(initialComparison)
  expect(status(initialComparison)).toEqual(['Ainda não começou', 'Ainda não começou'])
  expect(viewComparison(initialComparison).received).toBe('Chegaram 0,0 de 4,5 GB')
})

test('one second is worth 3 minutes, and it takes 10 seconds', () => {
  let comparison = reduceComparison(initialComparison, { type: 'start' })
  for (let count = 0; count < 20; count++) comparison = reduceComparison(comparison, frame(50))
  expect(comparison.phase).toBe('running')
  expect(comparison.seconds).toBeCloseTo(180)

  for (let count = 0; count < 179; count++) comparison = reduceComparison(comparison, frame(50))
  expect(comparison.phase).toBe('running')
  comparison = reduceComparison(comparison, frame(51))
  expect(comparison).toEqual({ phase: 'finished', seconds: 1800 })
})

test('a late frame, after 4 seconds, moves only 18 seconds of the example', () => {
  expect(reduceComparison(running(600), frame(4000)).seconds).toBeCloseTo(618)
})

test('the last frame stops at 30 minutes', () => {
  expect(reduceComparison(running(1795), frame(100))).toEqual({ phase: 'finished', seconds: 1800 })
  expect(reduceComparison({ phase: 'finished', seconds: 1800 }, frame(100)).seconds).toBe(1800)
})

test('pause keeps the point, resume goes on from it, and start goes back to zero', () => {
  const paused = reduceComparison(running(700), { type: 'pause' })
  expect(paused).toEqual({ phase: 'paused', seconds: 700 })
  expect(reduceComparison(paused, frame(100))).toEqual(paused)
  expect(reduceComparison(paused, { type: 'resume' })).toEqual(running(700))
  expect(reduceComparison(paused, { type: 'start' })).toEqual(running(0))
})

test('a pause that arrives after the end changes nothing, and start runs it again', () => {
  const finished: Comparison = { phase: 'finished', seconds: 1800 }
  expect(reduceComparison(finished, { type: 'pause' })).toEqual(finished)
  expect(reduceComparison(finished, { type: 'start' })).toEqual(running(0))
})

test.each([
  [4, 'Esperando', 'Esperando'],
  [5, 'Esperando', 'Assistindo'],
  [59, 'Esperando', 'Assistindo'],
  [60, 'Esperando há 1 min', 'Assistindo'],
  [1799, 'Esperando há 29 min', 'Assistindo']
])('at %i s the download says "%s" and the streaming "%s"', (seconds, download, streaming) => {
  expect(status(running(seconds))).toEqual([download, streaming])
})

test('at 12 minutes, 1,8 of 4,5 GB arrived', () => {
  expect(viewComparison(running(720)).received).toBe('Chegaram 1,8 de 4,5 GB')
})

test('the end shows how long each side waited, with the download ready at the start', () => {
  const { received, download, streaming } = viewComparison({ phase: 'finished', seconds: 1800 })

  expect(received).toBe('Chegaram 4,5 de 4,5 GB')
  expect(download).toEqual({ screen: 'ready', status: 'Esperou 30 minutos', playhead: 0 })
  expect(streaming).toMatchObject({ screen: 'playing', status: 'Esperou 5 segundos' })
  expect(streaming.playhead).toBeCloseTo(0.25, 2)
})

test('the download is one block, and the streaming fills one of its equal blocks every 3 minutes', () => {
  const full = (seconds: number) =>
    streamingBlocks.filter(block => filledPart(block, seconds / 1800) === 1).length

  expect(downloadBlocks).toHaveLength(1)
  expect(streamingBlocks).toHaveLength(11)
  expect([4.9, 5, 180, 185, 900, 905, 1800].map(full)).toEqual([0, 1, 1, 2, 5, 6, 11])
})

test('the film plays only after the first block is full, and never what has not arrived', () => {
  for (let seconds = 0; seconds < 1800; seconds++) {
    const { arrived, streaming } = viewComparison(running(seconds))
    const firstIsFull = filledPart(streamingBlocks[0]!, arrived) === 1

    expect(streaming.playhead !== undefined).toBe(firstIsFull)
    if (streaming.playhead !== undefined) {
      expect(positionInBar(streamingBlocks, streaming.playhead)).toBeLessThan(
        positionInBar(streamingBlocks, arrived)
      )
    }
  }
})

test('a piece enters from the right and goes to what already arrived', () => {
  const [entering, halfway, late] = [901, 945, 985].map(seconds => pieceInBar(running(seconds))!)

  expect(entering).toBeGreaterThan(95)
  expect(halfway).toBeLessThan(entering!)
  expect(late).toBeLessThan(halfway!)
  expect(late).toBeGreaterThan(positionInBar(streamingBlocks, 985 / 1800))
  expect(pieceInBar({ phase: 'paused', seconds: 945 })).toBe(halfway)
  expect(pieceInBar(initialComparison)).toBeUndefined()
  expect(pieceInBar({ phase: 'finished', seconds: 1800 })).toBeUndefined()
})

test('the streaming screen shows the pause, and the download goes on waiting', () => {
  const { download, streaming } = viewComparison({ phase: 'paused', seconds: 840 })

  expect([download.screen, download.status]).toEqual(['waiting', 'Esperando há 14 min'])
  expect([streaming.screen, streaming.status]).toEqual(['paused', 'Assistindo'])
  expect(viewComparison({ phase: 'paused', seconds: 4 }).streaming.screen).toBe('waiting')
})

test('with less motion, time stops only where a block finishes arriving', () => {
  const minutes = (seconds: number) => Math.floor(inSteps(running(seconds)).seconds / 60)
  const steps = new Set(Array.from({ length: 1801 }, (_, s) => inSteps(running(s)).seconds))

  expect(steps.size).toBe(12)
  expect(inSteps(running(4)).seconds).toBe(0)
  expect(inSteps(running(5)).seconds).toBe(5)
  expect(minutes(14 * 60)).toBe(12)
  expect(status(inSteps(running(14 * 60)))).toEqual(['Esperando há 12 min', 'Assistindo'])
  expect([...steps].map(seconds => Math.floor(seconds / 60))).toEqual([
    0, 0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30
  ])
  expect(inSteps({ phase: 'finished', seconds: 1800 })).toEqual({
    phase: 'finished',
    seconds: 1800
  })
})
