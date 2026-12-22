import { useReducer, useRef } from 'react'
import { useFrameClock } from '../../hooks/useFrameClock/useFrameClock'
import { useMediaQuery } from '../../hooks/useMediaQuery/useMediaQuery'
import { Panel } from '../../ui/Panel/Panel'
import { Bar } from './Bar'
import styles from './Comparison.module.css'
import { Screen } from './Screen'
import {
  downloadBlocks,
  initialComparison,
  inSteps,
  pieceInBar,
  reduceComparison,
  streamingBlocks,
  viewComparison
} from './timeline'

const mainButton = {
  idle: { label: 'Iniciar animação', type: 'start' },
  running: { label: 'Pausar', type: 'pause' },
  paused: { label: 'Continuar', type: 'resume' },
  finished: { label: 'Recomeçar', type: 'start' }
} as const

export function Comparison() {
  const [comparison, dispatch] = useReducer(reduceComparison, initialComparison)
  const { phase } = comparison
  useFrameClock(phase === 'running', elapsed => dispatch({ type: 'frame', elapsed }))

  const lessMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const shown = lessMotion ? inSteps(comparison) : comparison
  const { arrived, received, download, streaming } = viewComparison(shown)
  const { label, type } = mainButton[phase]
  const mainButtonRef = useRef<HTMLButtonElement>(null)

  function restart() {
    // This button goes away when the comparison runs, and the focus would go with it.
    mainButtonRef.current?.focus()
    dispatch({ type: 'start' })
  }

  return (
    <div className={styles.comparison}>
      <Panel>
        <div className={styles.controls}>
          <button
            ref={mainButtonRef}
            type="button"
            data-primary={phase === 'idle' || undefined}
            onClick={() => dispatch({ type })}
          >
            {label}
          </button>
          {phase === 'paused' && (
            <button type="button" onClick={restart}>
              Recomeçar
            </button>
          )}
          <div className={styles.note}>Tempo acelerado: cada segundo aqui vale 3&nbsp;minutos.</div>
        </div>
        <div className={styles.part}>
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
              piece={lessMotion ? undefined : pieceInBar(comparison)}
            />
            <div className={styles.received}>{received}</div>
            <div className={styles.legend}>
              No streaming, cada bloco é uma parte do filme, e a linha clara mostra o ponto que está
              tocando.
            </div>
          </div>
        </div>
        <div className={`${styles.part} ${styles.conclusion}`}>
          <strong>A velocidade é a mesma dos dois lados.</strong> O que muda é a espera. O streaming
          toca assim que o primeiro bloco chega. O download espera o arquivo inteiro.
        </div>
      </Panel>
    </div>
  )
}
