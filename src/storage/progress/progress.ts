const key = 'streaming-media-onboarding'

export type Progress = {
  /** May have ids that the curriculum does not know: they are kept, and the screens ignore them. */
  completedLessonIds: string[]
  /** Whether the menu beside the lesson is open. */
  menuOpen: boolean
}

export function readProgress(): Progress {
  const { completedLessonIds, menuOpen } = readRecord()

  // A damaged field does not take the other one with it.
  return {
    completedLessonIds: Array.isArray(completedLessonIds)
      ? [...new Set(completedLessonIds.filter(id => typeof id === 'string'))]
      : [],
    menuOpen: typeof menuOpen === 'boolean' ? menuOpen : true
  }
}

function readRecord(): { [field in keyof Progress]?: unknown } {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

/** Applies the change to what is saved now, which another tab may have changed. */
export function saveProgress(change: (saved: Progress) => Progress) {
  try {
    localStorage.setItem(key, JSON.stringify(change(readProgress())))
  } catch {
    // The browser blocks the storage or it is full: the guide works without saving.
  }
}

export function clearCompletedLessons() {
  saveProgress(saved => ({ ...saved, completedLessonIds: [] }))
}
