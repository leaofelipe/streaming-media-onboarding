import { useReducer } from 'react'
import { useFrameClock } from '../../hooks/useFrameClock/useFrameClock'
import { Panel } from '../../ui/Panel/Panel'
import { Bar } from './Bar'
import styles from './Comparison.module.css'
import { Screen } from './Screen'
import {
  downloadBlocks,
  initialComparison,
  pieceInBar,
  reduceComparison,
  streamingBlocks,
  viewComparison
} from './timeline'

const mainButton = {
  idle: { label: 'Iniciar', type: 'start' },
  running: { label: 'Pausar', type: 'pause' },
  paused: { label: 'Continuar', type: 'resume' },
  finished: { label: 'Recomeçar', type: 'start' }
} as const

export function Comparison() {
  const [comparison, dispatch] = useReducer(reduceComparison, initialComparison)
  const { phase } = comparison
  useFrameClock(phase === 'running', elapsed => dispatch({ type: 'frame', elapsed }))

  const { arrived, received, download, streaming } = viewComparison(comparison)
  const { label, type } = mainButton[phase]

  return (
    <div className={styles.comparison}>
      <Panel>
        <div className={styles.side}>
          <div className={styles.summary}>
            <Screen content={download.screen} arrived={arrived} />
            <div>
              <div className={styles.name}>Download: baixar tudo antes</div>
              <div className={styles.status}>{download.status}</div>
            </div>
          </div>
          <Bar blocks={downloadBlocks} arrived={arrived} playhead={download.playhead} />
          <div className={styles.received}>{received}</div>
        </div>
        <div className={styles.side}>
          <div className={styles.summary}>
            <Screen content={streaming.screen} arrived={arrived} />
            <div>
              <div className={styles.name}>Streaming: assistir enquanto chega</div>
              <div className={styles.status}>{streaming.status}</div>
            </div>
          </div>
          <Bar
            blocks={streamingBlocks}
            arrived={arrived}
            playhead={streaming.playhead}
            piece={pieceInBar(comparison)}
          />
          <div className={styles.received}>{received}</div>
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={() => dispatch({ type })}>
            {label}
          </button>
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
