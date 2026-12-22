export type Lesson = {
  /** Permanent and never reused: saved progress depends on it. */
  id: string
  title: string
  /** The short name shown in the menu. */
  shortTitle: string
  path: string
}

export type Block = { title: string; lessons: Lesson[] }

export const curriculum: Block[] = [
  {
    title: 'Streaming',
    lessons: [
      {
        id: 'streaming-basics',
        title: 'Streaming é assistir enquanto o vídeo chega',
        shortTitle: 'Assistir enquanto chega',
        path: '/streaming/basics'
      },
      {
        id: 'streaming-pace',
        title: 'O vídeo precisa chegar no ritmo em que é assistido',
        shortTitle: 'O ritmo do vídeo',
        path: '/streaming/pace'
      }
    ]
  }
]
