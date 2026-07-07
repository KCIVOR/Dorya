import { useCallback, useEffect, useRef, useState } from 'react'
import { evaluateInput } from '../engine/frameAnalyzer'
import type {
  AttemptRecord,
  DrillPhase,
  DrillSettings,
  EvaluationResult,
  InputEvent,
  PracticeMode,
} from '../types'

interface UseDrillOptions {
  mode: PracticeMode
  settings: DrillSettings
  getCurrentFrame: () => number
  getEvents: () => InputEvent[]
  enabled: boolean
}

function randomDelay(minMs: number, maxMs: number): number {
  return minMs + Math.random() * (maxMs - minMs)
}

function missResult(): EvaluationResult {
  return {
    grade: 'miss',
    label: 'MISS',
    message: 'No input within window — too slow to start',
    events: [],
    frameGaps: [],
  }
}

export function useDrill({ mode, settings, getCurrentFrame, getEvents, enabled }: UseDrillOptions) {
  const [phase, setPhase] = useState<DrillPhase>('idle')
  const [currentRep, setCurrentRep] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lastResult, setLastResult] = useState<EvaluationResult | null>(null)
  const [history, setHistory] = useState<AttemptRecord[]>([])
  const [promptText, setPromptText] = useState('')
  const timersRef = useRef<number[]>([])
  const settingsRef = useRef(settings)
  const modeRef = useRef(mode)
  const goFrameRef = useRef(0)

  settingsRef.current = settings
  modeRef.current = mode

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }, [])

  const scheduleNext = useCallback((rep: number, startRepFn: (rep: number) => void) => {
    const s = settingsRef.current
    const pauseMs = s.rhythmMode === 'fixed' ? s.fixedIntervalMs : randomDelay(1000, 3000)

    const timer = window.setTimeout(() => {
      if (rep >= s.reps) {
        setPhase('complete')
        setPromptText('Complete!')
        return
      }
      startRepFn(rep + 1)
    }, pauseMs)
    timersRef.current.push(timer)
  }, [])

  const recordResult = useCallback(
    (rep: number, result: EvaluationResult, startRepFn: (rep: number) => void) => {
      setLastResult(result)
      setStreak((prev) => (result.grade === 'perfect' ? prev + 1 : 0))
      setHistory((h) => [{ rep, result, timestamp: Date.now() }, ...h.slice(0, 49)])
      setPhase('evaluate')
      setPromptText(result.label)
      scheduleNext(rep, startRepFn)
    },
    [scheduleNext],
  )

  const startRepRef = useRef<(rep: number) => void>(() => {})

  startRepRef.current = (rep: number) => {
    setCurrentRep(rep)
    setPhase('countdown')
    setPromptText('Ready...')

    const countdownTimer = window.setTimeout(() => {
      setPhase('go')
      setPromptText('GO!')
      goFrameRef.current = getCurrentFrame()

      const windowMs = settingsRef.current.inputWindowFrames * (1000 / 60)
      const windowTimer = window.setTimeout(() => {
        const events = getEvents().filter((e) => e.frame >= goFrameRef.current)
        if (events.length === 0) {
          recordResult(rep, missResult(), startRepRef.current)
          return
        }
        const result = evaluateInput(modeRef.current, events, settingsRef.current.playerSide)
        recordResult(rep, result, startRepRef.current)
      }, windowMs)

      timersRef.current.push(windowTimer)
    }, 1000)

    timersRef.current.push(countdownTimer)
  }

  const startDrill = useCallback(() => {
    if (!enabled) return
    clearTimers()
    setHistory([])
    setLastResult(null)
    setStreak(0)
    startRepRef.current(1)
  }, [clearTimers, enabled])

  const stopDrill = useCallback(() => {
    clearTimers()
    setPhase('idle')
    setPromptText('')
    setCurrentRep(0)
    setStreak(0)
  }, [clearTimers])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  return {
    phase,
    currentRep,
    streak,
    lastResult,
    history,
    promptText,
    startDrill,
    stopDrill,
    totalReps: settings.reps,
  }
}
