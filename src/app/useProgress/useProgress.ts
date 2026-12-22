import { useState } from 'react'
import { readProgress, saveProgress, type Progress } from '../../storage/progress/progress'

export function useProgress() {
  const [progress, setProgress] = useState(readProgress)

  // The screen changes even when the browser does not save.
  function update(change: (progress: Progress) => Progress) {
    setProgress(change)
    saveProgress(change)
  }

  return {
    completedLessonIds: progress.completedLessonIds,
    menuOpen: progress.menuOpen,
    completeLesson: (id: string) =>
      update(current => ({
        ...current,
        completedLessonIds: [...new Set([...current.completedLessonIds, id])]
      })),
    setMenuOpen: (menuOpen: boolean) => update(current => ({ ...current, menuOpen }))
  }
}
