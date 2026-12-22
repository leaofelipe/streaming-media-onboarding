import { useEffect, useEffectEvent } from 'react'

/** While running, calls `onFrame` at every frame with the milliseconds since the previous one. */
export function useFrameClock(running: boolean, onFrame: (elapsed: number) => void) {
  const reportFrame = useEffectEvent(onFrame)

  useEffect(() => {
    if (!running) return

    let previous: number | undefined
    let request = requestAnimationFrame(function frame(now) {
      request = requestAnimationFrame(frame)
      reportFrame(now - (previous ?? now))
      previous = now
    })

    return () => cancelAnimationFrame(request)
  }, [running])
}
