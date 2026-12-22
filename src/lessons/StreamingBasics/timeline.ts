export type Phase = 'idle' | 'running' | 'paused' | 'finished'

/** `seconds` is the time of the example: how long the film has been arriving. */
export type Comparison = { phase: Phase; seconds: number }

export type Action =
  { type: 'start' } | { type: 'pause' } | { type: 'resume' } | { type: 'frame'; elapsed: number }

const arrivalSeconds = 1800
const streamingWaitSeconds = 5
const filmSeconds = 7200
const filmGigabytes = 4.5

const secondsPerMillisecond = 180 / 1000
// A hidden tab or a frozen page sends one late frame. It must not make the comparison jump.
const longestFrame = 100

export const initialComparison: Comparison = { phase: 'idle', seconds: 0 }

export function reduceComparison(comparison: Comparison, action: Action): Comparison {
  const { phase, seconds } = comparison

  switch (action.type) {
    case 'start':
      return { phase: 'running', seconds: 0 }
    case 'pause':
      return phase === 'running' ? { phase: 'paused', seconds } : comparison
    case 'resume':
      return phase === 'paused' ? { phase: 'running', seconds } : comparison
    case 'frame': {
      if (phase !== 'running') return comparison
      const next = seconds + Math.min(action.elapsed, longestFrame) * secondsPerMillisecond
      return next < arrivalSeconds
        ? { phase, seconds: next }
        : { phase: 'finished', seconds: arrivalSeconds }
    }
  }
}

/** What one side shows. `playhead` is the point of the film being played, from 0 to 1. */
export type Side = {
  screen: 'empty' | 'waiting' | 'playing' | 'paused' | 'ready'
  status: string
  playhead: number | undefined
}

export type View = {
  /** The part of the film that arrived, from 0 to 1. It is the same on both sides. */
  arrived: number
  received: string
  download: Side
  streaming: Side
}

const gigabytes = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
})

export function viewComparison({ phase, seconds }: Comparison): View {
  const arrived = seconds / arrivalSeconds

  return {
    arrived,
    received: `Chegaram ${gigabytes.format(arrived * filmGigabytes)} de ${gigabytes.format(filmGigabytes)} GB`,
    download: viewDownload(phase, seconds),
    streaming: viewStreaming(phase, seconds)
  }
}

const notStarted: Side = { screen: 'empty', status: 'Ainda não começou', playhead: undefined }

function viewDownload(phase: Phase, seconds: number): Side {
  if (phase === 'idle') return notStarted
  if (phase === 'finished') return { screen: 'ready', status: 'Esperou 30 minutos', playhead: 0 }

  const minutes = Math.floor(seconds / 60)
  return {
    screen: 'waiting',
    status: minutes > 0 ? `Esperando há ${minutes} min` : 'Esperando',
    playhead: undefined
  }
}

function viewStreaming(phase: Phase, seconds: number): Side {
  if (phase === 'idle') return notStarted
  if (seconds < streamingWaitSeconds) {
    return { screen: 'waiting', status: 'Esperando', playhead: undefined }
  }
  return {
    screen: phase === 'paused' ? 'paused' : 'playing',
    status: phase === 'finished' ? 'Esperou 5 segundos' : 'Assistindo',
    playhead: (seconds - streamingWaitSeconds) / filmSeconds
  }
}

/** A stretch of the bar, in percent of its width, and the part of the film it holds, from 0 to 1. */
export type Block = { x: number; width: number; from: number; to: number }

const firstWidth = 2
const gap = 0.8
const equalBlocks = 10
const equalWidth = (100 - firstWidth - gap * equalBlocks) / equalBlocks

/** When each block of the streaming finishes arriving, in seconds. */
const blockEnds = Array.from(
  { length: equalBlocks + 1 },
  (_, index) =>
    streamingWaitSeconds + ((arrivalSeconds - streamingWaitSeconds) * index) / equalBlocks
)

export const downloadBlocks: Block[] = [{ x: 0, width: 100, from: 0, to: 1 }]

// The first block holds what arrives before the film starts. At scale it would be too thin to see.
export const streamingBlocks: Block[] = blockEnds.map((end, index) => ({
  x: index === 0 ? 0 : firstWidth + gap + (index - 1) * (equalWidth + gap),
  width: index === 0 ? firstWidth : equalWidth,
  from: (blockEnds[index - 1] ?? 0) / arrivalSeconds,
  to: end / arrivalSeconds
}))

/** With less motion, time shows only the moments when a block finishes arriving. */
export function inSteps({ phase, seconds }: Comparison): Comparison {
  return { phase, seconds: blockEnds.findLast(end => end <= seconds) ?? 0 }
}

/** How much of the block is full, from 0 to 1. */
export function filledPart({ from, to }: Block, arrived: number): number {
  return Math.min(1, Math.max(0, (arrived - from) / (to - from)))
}

/** Where a point of the film is in the bar, in percent of its width. */
export function positionInBar(blocks: Block[], point: number): number {
  const block = blocks.find(({ to }) => point < to) ?? blocks.at(-1)
  return block ? block.x + block.width * filledPart(block, point) : 0
}

export const pieceWidth = 2.4
const secondsPerPiece = 90

/** Where the piece on its way is: it enters from the right and joins what already arrived. */
export function pieceInBar({ phase, seconds }: Comparison): number | undefined {
  if ((phase !== 'running' && phase !== 'paused') || seconds === 0) return undefined

  const front = positionInBar(streamingBlocks, seconds / arrivalSeconds)
  const start = 100 - pieceWidth
  const x = start - ((seconds % secondsPerPiece) / secondsPerPiece) * (start - front)
  return x > front ? x : undefined
}
