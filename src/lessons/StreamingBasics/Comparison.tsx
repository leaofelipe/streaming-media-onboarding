import { Panel } from '../../ui/Panel/Panel'
import styles from './Comparison.module.css'
import { downloadBlocks, streamingBlocks, type Block } from './timeline'

export function Comparison() {
  return (
    <div className={styles.comparison}>
      <Panel>
        <Side name="Download: baixar tudo antes" blocks={downloadBlocks} />
        <Side name="Streaming: assistir enquanto chega" blocks={streamingBlocks} />
        <div className={styles.controls}>
          <button type="button">Iniciar</button>
        </div>
        <div className={styles.note}>
          No streaming, cada bloco é uma parte do filme, e a linha clara mostra o ponto que está
          tocando.
        </div>
        <div className={styles.note}>Tempo acelerado: cada segundo aqui vale 3&nbsp;minutos.</div>
      </Panel>
    </div>
  )
}

function Side({ name, blocks }: { name: string; blocks: Block[] }) {
  return (
    <div className={styles.side}>
      <div className={styles.summary}>
        <svg className={styles.screen} width="96" height="60" aria-hidden="true">
          <rect className={styles.frame} x="1" y="1" width="94" height="58" rx="8" />
        </svg>
        <div>
          <div className={styles.name}>{name}</div>
          <div className={styles.status}>Ainda não começou</div>
        </div>
      </div>
      <svg className={styles.bar} aria-hidden="true">
        {blocks.map(({ x, width }) => (
          <rect
            key={x}
            className={styles.track}
            x={`${x}%`}
            width={`${width}%`}
            height="16"
            rx="3"
          />
        ))}
      </svg>
      <div className={styles.received}>Chegaram 0,0 de 4,5 GB</div>
    </div>
  )
}
