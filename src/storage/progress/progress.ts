const key = 'streaming-media-onboarding'

export type Progress = {
  /** May have ids that the curriculum does not know: they are kept, and the screens ignore them. */
  completedLessonIds: string[]
  /** Whether the menu beside the lesson is open. */
  menuOpen: boolean
}

export function readProgress(): Progress {
  const initial: Progress = { completedLessonIds: [], menuOpen: true }

  try {
    const saved = localStorage.getItem(key)
    return saved ? { ...initial, ...JSON.parse(saved) } : initial
  } catch {
    return initial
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
