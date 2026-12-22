import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Panel } from '../../ui/Panel/Panel'
import styles from './SamplePage.module.css'

const icons = [
  { name: 'Fechar menu', Icon: PanelLeftClose, size: 20 },
  { name: 'Abrir menu', Icon: PanelLeftOpen, size: 20 },
  { name: 'Seta para baixo', Icon: ChevronDown, size: 16 },
  { name: 'Seta para cima', Icon: ChevronUp, size: 16 }
]

const colors = [
  { use: 'Página', variables: ['--color-page'] },
  { use: 'Painel do desenho', variables: ['--color-panel'] },
  { use: 'Título', variables: ['--color-heading'] },
  { use: 'Texto', variables: ['--color-text'] },
  { use: 'Texto secundário', variables: ['--color-text-secondary'] },
  { use: 'Vídeo e concluído', variables: ['--color-video', '--color-done'] },
  { use: 'Termo novo', variables: ['--color-term'] }
]

export function SamplePage() {
  return (
    <main className={styles.page}>
      <h1>Amostra</h1>

      <div className={styles.panel}>
        <Panel>
          <ul className={styles.icons}>
            {icons.map(({ name, Icon, size }) => (
              <li key={name}>
                <Icon size={size} />
                {name}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <p>
        Um vídeo é uma sequência de imagens. A quantidade de imagens mostradas por segundo se chama{' '}
        <dfn>Frame Rate</dfn>.
      </p>
      <p className={styles.secondary}>Texto secundário, para informações de apoio.</p>

      <ul className={styles.colors}>
        {colors.map(({ use, variables }) => (
          <li key={use}>
            <span className={styles.backdrop}>
              {variables.map(variable => (
                <span
                  key={variable}
                  className={styles.swatch}
                  style={{ background: `var(${variable})` }}
                />
              ))}
            </span>
            <span>
              <span>{use}</span>
              <span className={styles.variables}>{variables.join(' e ')}</span>
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
