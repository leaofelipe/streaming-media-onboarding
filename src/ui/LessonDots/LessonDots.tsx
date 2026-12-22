import { Fragment } from 'react'
import styles from './LessonDots.module.css'

type Props = { lessons: { path: string; isCurrent: boolean; isCompleted: boolean }[] }

export function LessonDots({ lessons }: Props) {
  const position = lessons.findIndex(({ isCurrent }) => isCurrent) + 1

  return (
    <div className={styles.dots} role="img" aria-label={`Lição ${position} de ${lessons.length}`}>
      {lessons.map(({ path, isCurrent, isCompleted }, index) => (
        <Fragment key={path}>
          {index > 0 && (
            <span
              className={styles.line}
              data-completed={lessons[index - 1]?.isCompleted || undefined}
            />
          )}
          <span
            className={styles.dot}
            data-current={isCurrent || undefined}
            data-completed={isCompleted || undefined}
          />
        </Fragment>
      ))}
    </div>
  )
}
