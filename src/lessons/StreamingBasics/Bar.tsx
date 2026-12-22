import styles from './Comparison.module.css'
import { filledPart, pieceWidth, positionInBar, type Block } from './timeline'

type Props = {
  blocks: Block[]
  arrived: number
  playhead: number | undefined
  piece?: number | undefined
}

/** The whole film: what arrived is full, and the light line is the point being played. */
export function Bar({ blocks, arrived, playhead, piece }: Props) {
  return (
    <svg className={styles.bar} aria-hidden="true">
      {blocks.map(({ x, width }) => (
        <Stretch key={x} className={styles.track} x={x} width={width} />
      ))}
      {blocks.map(block => (
        <Stretch
          key={block.x}
          className={styles.video}
          x={block.x}
          width={block.width * filledPart(block, arrived)}
        />
      ))}
      {piece !== undefined && <Stretch className={styles.video} x={piece} width={pieceWidth} />}
      {playhead !== undefined && (
        <rect
          className={styles.playhead}
          x={`${positionInBar(blocks, playhead)}%`}
          y="-4"
          width="3"
          height="24"
          rx="1.5"
          transform="translate(-1.5 0)"
        />
      )}
    </svg>
  )
}

function Stretch(props: { className: string | undefined; x: number; width: number }) {
  return (
    <rect
      className={props.className}
      x={`${props.x}%`}
      width={`${props.width}%`}
      height="16"
      rx="3"
    />
  )
}
