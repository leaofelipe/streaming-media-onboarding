import { Essential } from '../../ui/Essential/Essential'
import { Comparison } from './Comparison'

export function StreamingBasics() {
  return (
    <>
      <p>Um filme online fica em um servidor. Há duas formas de assistir a ele na sua tela.</p>
      <p>
        Por <dfn>download</dfn>, o arquivo é copiado para o seu aparelho. Neste exemplo, o filme só
        toca quando a cópia termina.
      </p>
      <p>
        Por <dfn>streaming</dfn>, o filme toca enquanto o resto ainda está chegando.
      </p>
      <p>
        Em uma internet de 20&nbsp;Mbps, um filme de 2&nbsp;horas e 4,5&nbsp;GB leva 30&nbsp;minutos
        para chegar inteiro.
      </p>
      <Comparison />
      <Essential>Streaming é assistir enquanto o vídeo chega.</Essential>
    </>
  )
}
