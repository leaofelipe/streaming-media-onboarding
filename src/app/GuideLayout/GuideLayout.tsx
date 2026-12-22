import { PanelLeftOpen } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router'
import type { Block } from '../../lessons/curriculum'
import { lessonPlaces, visibleBlocks } from '../../lessons/navigation'
import { LessonButtons } from '../../ui/LessonButtons/LessonButtons'
import { LessonDots } from '../../ui/LessonDots/LessonDots'
import { Menu, type MenuBlock } from '../../ui/Menu/Menu'
import styles from './GuideLayout.module.css'

type Props = { curriculum: Block[]; completedLessonIds: readonly string[] }

export function GuideLayout({ curriculum, completedLessonIds }: Props) {
  const lessonId = useMatches().at(-1)?.handle
  const place = lessonPlaces(curriculum).find(({ lesson }) => lesson.id === lessonId)

  const { key: visit } = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(true)
  // Choosing a block in the menu lasts until the address changes.
  const [chosen, setChosen] = useState<{ visit: string; openBlock: string | undefined }>()
  const openBlock = chosen?.visit === visit ? chosen.openBlock : place?.block.title

  const openButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  const blocks = visibleBlocks(curriculum).map(({ title, lessons }) => ({
    title,
    isCurrent: title === place?.block.title,
    isOpen: title === openBlock,
    lessons: lessons.map(({ id, shortTitle, path }) => ({
      shortTitle,
      path,
      isCurrent: id === lessonId,
      isCompleted: completedLessonIds.includes(id)
    }))
  }))
  const currentBlock = blocks.find(({ isCurrent }) => isCurrent)

  function toggleBlock({ title, isOpen }: MenuBlock) {
    setChosen({ visit, openBlock: isOpen ? undefined : title })
  }

  function openMenu() {
    flushSync(() => setIsMenuOpen(true))
    closeButton.current?.focus()
  }

  function closeMenu() {
    flushSync(() => setIsMenuOpen(false))
    openButton.current?.focus()
  }

  return (
    <div className={styles.layout}>
      {isMenuOpen && (
        <aside className={styles.side}>
          <Menu
            blocks={blocks}
            closeButtonRef={closeButton}
            onToggleBlock={toggleBlock}
            onClose={closeMenu}
          />
        </aside>
      )}
      <main className={styles.main}>
        <div className={styles.column}>
          <div className={styles.header}>
            {!isMenuOpen && (
              <button
                ref={openButton}
                type="button"
                className={styles.open}
                data-icon-button
                aria-label="Abrir menu"
                onClick={openMenu}
              >
                <PanelLeftOpen size={20} />
              </button>
            )}
            {currentBlock && (
              <>
                <span className={styles.block}>{currentBlock.title}</span>
                <LessonDots lessons={currentBlock.lessons} />
              </>
            )}
          </div>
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
