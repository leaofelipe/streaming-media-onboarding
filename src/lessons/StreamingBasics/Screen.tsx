import { Hourglass } from 'lucide-react'
import { useId } from 'react'
import styles from './Comparison.module.css'
import type { Side } from './timeline'

type Props = { content: Side['screen']; arrived: number }

export function Screen({ content, arrived }: Props) {
  return (
    <svg className={styles.screen} width="96" height="60" aria-hidden="true">
      <rect className={styles.frame} x="1" y="1" width="94" height="58" rx="8" />
      {content === 'waiting' && <Hourglass className={styles.waiting} x="37" y="19" size={24} />}
      {content === 'ready' && <path className={styles.ready} d="M42 21v18l15-9z" />}
      {(content === 'playing' || content === 'paused') && <Film arrived={arrived} />}
      {content === 'paused' && <path className={styles.pause} d="M43 21v18M53 21v18" />}
    </svg>
  )
}

/** The film: a sun that crosses the sky behind a hill, three times. */
function Film({ arrived }: { arrived: number }) {
  const clip = useId()
  const crossing = (arrived * 3) % 1

  return (
    <>
      <clipPath id={clip}>
        <rect x="2" y="2" width="92" height="56" rx="7" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <circle
          className={styles.sun}
          cx={12 + crossing * 72}
          cy={34 - 20 * Math.sin(crossing * Math.PI)}
          r="6"
        />
        <path className={styles.hill} d="M0 60V46Q24 30 48 44T96 40V60z" />
      </g>
    </>
  )
}
