/** A stretch of the bar, in percent of its width, and the part of the film it holds, from 0 to 1. */
export type Block = { x: number; width: number; from: number; to: number }

const arrivalSeconds = 1800
const streamingWaitSeconds = 5

const firstWidth = 2
const gap = 0.8
const equalBlocks = 10
const equalWidth = (100 - firstWidth - gap * equalBlocks) / equalBlocks
const firstPart = streamingWaitSeconds / arrivalSeconds

export const downloadBlocks: Block[] = [{ x: 0, width: 100, from: 0, to: 1 }]

// The first block holds what arrives before the film starts. At scale it would be too thin to see.
export const streamingBlocks: Block[] = [
  { x: 0, width: firstWidth, from: 0, to: firstPart },
  ...Array.from({ length: equalBlocks }, (_, index) => ({
    x: firstWidth + gap + index * (equalWidth + gap),
    width: equalWidth,
    from: firstPart + ((1 - firstPart) * index) / equalBlocks,
    to: firstPart + ((1 - firstPart) * (index + 1)) / equalBlocks
  }))
]
