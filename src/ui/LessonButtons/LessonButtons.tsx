import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import styles from './LessonButtons.module.css'

type Props = {
  previousPath: string | undefined
  next: { label: string; path: string; hasArrow: boolean }
}

export function LessonButtons({ previousPath, next }: Props) {
  return (
    <div className={styles.buttons}>
      {previousPath && (
        <Link className={styles.previous} to={previousPath}>
          <ArrowLeft size={18} />
          Anterior
        </Link>
      )}
      <Link className={styles.next} to={next.path}>
        {next.label}
        {next.hasArrow && <ArrowRight size={18} />}
      </Link>
    </div>
  )
}
