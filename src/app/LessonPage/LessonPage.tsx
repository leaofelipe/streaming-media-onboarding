import type { Lesson } from '../../lessons/curriculum'
import styles from './LessonPage.module.css'

export function LessonPage({ title, Content }: Pick<Lesson, 'title' | 'Content'>) {
  return (
    <>
      <title>{`${title} - Streaming Media`}</title>
      <h1>{title}</h1>
      {Content && (
        <div className={styles.content}>
          <Content />
        </div>
      )}
    </>
  )
}
