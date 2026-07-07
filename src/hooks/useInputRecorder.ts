import { useCallback, useEffect, useRef, useState } from 'react'
import type { InputEvent } from '../types'

interface RecorderManager {
  startRecording: () => void
  stopRecording: () => void
  isRecording: () => boolean
  getCurrentFrame: () => number
  getBuffer: () => { getEvents: () => InputEvent[] }
}

export function useInputRecorder(manager: RecorderManager) {
  const [active, setActive] = useState(false)
  const [events, setEvents] = useState<InputEvent[]>([])
  const [currentFrame, setCurrentFrame] = useState(0)
  const rafRef = useRef<number>(0)

  const sync = useCallback(() => {
    setCurrentFrame(manager.getCurrentFrame())
    setEvents(manager.getBuffer().getEvents())
  }, [manager])

  const start = useCallback(() => {
    manager.startRecording()
    setActive(true)
    sync()
  }, [manager, sync])

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    manager.stopRecording()
    setActive(false)
  }, [manager])

  const clear = useCallback(() => {
    manager.startRecording()
    sync()
  }, [manager, sync])

  useEffect(() => {
    if (!active) return

    const tick = () => {
      sync()
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, sync])

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return { active, events, currentFrame, start, stop, clear }
}
