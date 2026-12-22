import type { Block, Lesson } from './curriculum'

export type NextStep = {
  label: 'Próxima' | 'Próximo bloco' | 'Concluir'
  path: string
}

export type LessonPlace = {
  block: Block
  lesson: Lesson
  previous: Lesson | undefined
  next: NextStep
}

export function visibleBlocks(curriculum: Block[]): Block[] {
  return curriculum.filter(({ lessons }) => lessons.length > 0)
}

/** Where every lesson is in the guide, in order. */
export function lessonPlaces(curriculum: Block[]): LessonPlace[] {
  const places = curriculum.flatMap(block => block.lessons.map(lesson => ({ block, lesson })))

  return places.map((place, index) => ({
    ...place,
    previous: places[index - 1]?.lesson,
    next: nextStep(place.block, places[index + 1])
  }))
}

function nextStep(block: Block, following: { block: Block; lesson: Lesson } | undefined): NextStep {
  if (!following) return { label: 'Concluir', path: '/' }

  return {
    label: following.block === block ? 'Próxima' : 'Próximo bloco',
    path: following.lesson.path
  }
}
