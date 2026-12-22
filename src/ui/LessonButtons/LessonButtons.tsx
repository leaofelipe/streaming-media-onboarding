import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import styles from './LessonButtons.module.css'

type Props = {
  previousPath: string | undefined
  next: { label: string; path: string; hasArrow: boolean }
  onNext: () => void
}

export function LessonButtons({ previousPath, next, onNext }: Props) {
  return (
    <div className={styles.buttons}>
      {previousPath && (
        <Link className={styles.previous} to={previousPath}>
          <ArrowLeft size={18} />
          Anterior
        </Link>
      )}
      <Link
        className={styles.next}
        to={next.path}
        onClick={event => {
          // The second click of a double click lands on the button of the lesson just opened.
          if (event.detail > 1) event.preventDefault()
          // With Alt, the browser does not open the next lesson.
          else if (!event.altKey) onNext()
        }}
      >
        {next.label}
        {next.hasArrow && <ArrowRight size={18} />}
      </Link>
    </div>
  )
}
