import { Outlet, ScrollRestoration, useMatches } from 'react-router'
import type { Block } from '../../lessons/curriculum'
import { lessonPlaces } from '../../lessons/navigation'
import { LessonButtons } from '../../ui/LessonButtons/LessonButtons'
import styles from './GuideLayout.module.css'

export function GuideLayout({ curriculum }: { curriculum: Block[] }) {
  const lessonId = useMatches().at(-1)?.handle
  const place = lessonPlaces(curriculum).find(({ lesson }) => lesson.id === lessonId)

  return (
    <div className={styles.layout}>
      <main className={styles.main}>
        <div className={styles.column}>
          <Outlet />
          {place && (
            <div className={styles.buttons}>
              <LessonButtons
                previousPath={place.previous?.path}
                next={{ ...place.next, hasArrow: place.next.label !== 'Concluir' }}
              />
            </div>
          )}
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
