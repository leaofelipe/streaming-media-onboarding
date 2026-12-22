import type { ComponentType } from 'react'
import { StreamingBasics } from './StreamingBasics/StreamingBasics'

export type Lesson = {
  /** Permanent and never reused: saved progress depends on it. */
  id: string
  title: string
  /** The short name shown in the menu. */
  shortTitle: string
  path: string
  /** What comes below the title. Without it, the lesson shows only the title. */
  Content?: ComponentType
}

export type Block = { title: string; lessons: Lesson[] }

export const curriculum: Block[] = [
  {
    title: 'Streaming',
    lessons: [
      {
        id: 'streaming-basics',
        title: 'Streaming e download: qual é a diferença',
        shortTitle: 'Streaming e download',
        path: '/streaming/basics',
        Content: StreamingBasics
      },
      {
        id: 'streaming-pace',
        title: 'Bitrate e banda: quando o vídeo trava',
        shortTitle: 'Bitrate e banda',
        path: '/streaming/pace'
      }
    ]
  }
]
