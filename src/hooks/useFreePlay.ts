import { useEffect, useRef, useState } from 'react'
import {
  detectFailedFreePlayAttempt,
  detectKbdCycle,
  detectWavedashCycle,
  evaluateKbd,
  evaluateWavedash,
} from '../engine/frameAnalyzer'
import { getModeInputDisplay } from '../engine/inputNotation'
import type { EvaluationResult, InputEvent, PlayerSide, PracticeMode } from '../types'

interface UseFreePlayOptions {
  mode: PracticeMode
  getEvents: () => InputEvent[]
  active: boolean
  playerSide: PlayerSide
}

function isCleanResult(grade: EvaluationResult['grade']): boolean {
  return grade === 'perfect'
}

function wrongLoopResult(
  events: InputEvent[],
  mode: PracticeMode,
  playerSide: PlayerSide,
): EvaluationResult {
  const expected = getModeInputDisplay(mode, playerSide)
  return {
    grade: 'wrong',
    label: 'WRONG INPUT',
    message: `Invalid loop — expected ${expected}`,
    events,
    frameGaps: [],
  }
}

export function useFreePlay({ mode, getEvents, active, playerSide }: UseFreePlayOptions) {
  const [lastResult, setLastResult] = useState<EvaluationResult | null>(null)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [totalAttempts, setTotalAttempts] = useState(0)
  const [totalClean, setTotalClean] = useState(0)
  const lastEvaluatedFrameRef = useRef(-1)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      lastEvaluatedFrameRef.current = -1
      setStreak(0)
      setBestStreak(0)
      setTotalAttempts(0)
      setTotalClean(0)
      setLastResult(null)
      return
    }

    const recordAttempt = (result: EvaluationResult, endFrame: number) => {
      lastEvaluatedFrameRef.current = endFrame
      setLastResult(result)
      setTotalAttempts((n) => n + 1)

      if (isCleanResult(result.grade)) {
        setStreak((s) => {
          const next = s + 1
          setBestStreak((best) => Math.max(best, next))
          return next
        })
        setTotalClean((n) => n + 1)
      } else {
        setStreak(0)
      }
    }

    const tick = () => {
      const events = getEvents()
      const detected =
        mode === 'kbd'
          ? detectKbdCycle(events, lastEvaluatedFrameRef.current)
          : detectWavedashCycle(events, lastEvaluatedFrameRef.current)

      if (detected) {
        const result =
          mode === 'kbd'
            ? evaluateKbd(detected.cycle, playerSide)
            : evaluateWavedash(detected.cycle, playerSide)

        recordAttempt(result, detected.endFrame)
      } else {
        const failed = detectFailedFreePlayAttempt(events, lastEvaluatedFrameRef.current)
        if (failed) {
          recordAttempt(wrongLoopResult(failed.attemptEvents, mode, playerSide), failed.endFrame)
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, getEvents, mode, playerSide])

  return { lastResult, streak, bestStreak, totalAttempts, totalClean }
}
