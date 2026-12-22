import { PanelLeftOpen } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router'
import { useMediaQuery } from '../../hooks/useMediaQuery/useMediaQuery'
import type { Block } from '../../lessons/curriculum'
import { lessonPlaces, visibleBlocks } from '../../lessons/navigation'
import { LessonButtons } from '../../ui/LessonButtons/LessonButtons'
import { LessonDots } from '../../ui/LessonDots/LessonDots'
import { Menu, type MenuBlock } from '../../ui/Menu/Menu'
import { useProgress } from '../useProgress/useProgress'
import styles from './GuideLayout.module.css'

export function GuideLayout({ curriculum }: { curriculum: Block[] }) {
  const { completedLessonIds, completeLesson } = useProgress()
  const lessonId = useMatches().at(-1)?.handle
  const place = lessonPlaces(curriculum).find(({ lesson }) => lesson.id === lessonId)

  const { key: visit } = useLocation()
  // The same width is in GuideLayout.module.css.
  const isSmall = useMediaQuery('(width < 680px)')
  const [isSideOpen, setIsSideOpen] = useState(true)
  // Choosing a block in the menu lasts until the address changes.
  const [chosen, setChosen] = useState<{ visit: string; openBlock: string | undefined }>()
  const openBlock = chosen?.visit === visit ? chosen.openBlock : place?.block.title

  const openButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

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
    if (isSmall) dialog.current?.showModal()
    else flushSync(() => setIsSideOpen(true))
    closeButton.current?.focus()
  }

  function closeSide() {
    flushSync(() => setIsSideOpen(false))
    // The button is at the top of the lesson: scrolling to it would lose the reader's place.
    openButton.current?.focus({ preventScroll: true })
  }

  // Closing a dialog gives the focus back to the button that opened it.
  function closeDialog() {
    dialog.current?.close()
  }

  return (
    <div className={styles.layout}>
      {isSmall ? (
        // The key makes a new, closed dialog when the address changes, also with Back.
        <dialog
          key={visit}
          ref={dialog}
          className={styles.dialog}
          aria-label="Menu"
          onClick={event => {
            // The menu fills the dialog, so only a click outside it reaches the dialog itself.
            if (event.target === event.currentTarget) closeDialog()
          }}
        >
          <Menu
            blocks={blocks}
            closeButtonRef={closeButton}
            onToggleBlock={toggleBlock}
            onClose={closeDialog}
            onChooseLink={closeDialog}
          />
        </dialog>
      ) : (
        isSideOpen && (
          <aside className={styles.side}>
            <Menu
              blocks={blocks}
              closeButtonRef={closeButton}
              onToggleBlock={toggleBlock}
              onClose={closeSide}
            />
          </aside>
        )
      )}
      <main className={styles.main}>
        <div className={styles.column}>
          <div className={styles.header}>
            {(isSmall || !isSideOpen) && (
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
                onNext={() => completeLesson(place.lesson.id)}
              />
            </div>
          )}
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}
