import { Check, ChevronDown, ChevronUp, Circle, PanelLeftClose } from 'lucide-react'
import type { Ref } from 'react'
import { Link } from 'react-router'
import styles from './Menu.module.css'

type MenuLesson = { shortTitle: string; path: string; isCurrent: boolean; isCompleted: boolean }

export type MenuBlock = {
  title: string
  isCurrent: boolean
  isOpen: boolean
  lessons: MenuLesson[]
}

type Props = {
  blocks: MenuBlock[]
  closeButtonRef: Ref<HTMLButtonElement>
  onToggleBlock: (block: MenuBlock) => void
  onClose: () => void
  onChooseLink?: () => void
}

export function Menu({ blocks, closeButtonRef, onToggleBlock, onClose, onChooseLink }: Props) {
  return (
    <div className={styles.menu}>
      <div className={styles.top}>
        <Link className={styles.guide} to="/" onClick={onChooseLink}>
          Streaming Media
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.close}
          data-icon-button
          aria-label="Fechar menu"
          onClick={onClose}
        >
          <PanelLeftClose size={20} />
        </button>
      </div>
      <nav aria-label="Blocos e lições">
        {blocks.map(block => (
          <div key={block.title}>
            <button
              type="button"
              className={`${styles.block} ${block.isCurrent ? styles.currentBlock : ''}`}
              aria-expanded={block.isOpen}
              onClick={() => onToggleBlock(block)}
            >
              {block.title}
              {block.isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {block.isOpen && (
              <ul className={styles.lessons}>
                {block.lessons.map(lesson => (
                  <li key={lesson.path}>
                    <Link
                      className={styles.lesson}
                      to={lesson.path}
                      aria-current={lesson.isCurrent ? 'page' : undefined}
                      onClick={onChooseLink}
                    >
                      <LessonMark isCompleted={lesson.isCompleted} />
                      {lesson.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}

function LessonMark({ isCompleted }: { isCompleted: boolean }) {
  return isCompleted ? (
    <Check className={styles.done} size={22} strokeWidth={3} role="img" aria-label="Concluída" />
  ) : (
    // The view box without the usual margin makes the circle as large as the completed mark.
    <Circle
      className={styles.empty}
      size={22}
      viewBox="1 1 22 22"
      strokeWidth={1.5}
      role="img"
      aria-label="Não concluída"
    />
  )
}
