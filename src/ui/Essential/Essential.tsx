import type { ReactNode } from 'react'
import styles from './Essential.module.css'

/** The one sentence that closes every lesson. */
export function Essential({ children }: { children: ReactNode }) {
  return (
    <div className={styles.essential}>
      <div className={styles.label}>O essencial</div>
      <p className={styles.sentence}>{children}</p>
    </div>
  )
}
