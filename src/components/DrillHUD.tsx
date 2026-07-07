import type { DrillPhase, EvaluationResult, PlayerSide, PracticeMode } from '../types'
import { GRADE_BG, GRADE_COLORS } from '../engine/constants'
import { InputSequenceDisplay } from './InputSequenceDisplay'

interface DrillHUDProps {
  phase: DrillPhase
  promptText: string
  currentRep: number
  totalReps: number
  streak: number
  lastResult: EvaluationResult | null
  mode: PracticeMode
  playerSide: PlayerSide
}

const INPUT_FEEDBACK_MODES: PracticeMode[] = ['pwegf']

function shouldShowAttemptInput(mode: PracticeMode, result: EvaluationResult | null): boolean {
  if (!result) return false
  return INPUT_FEEDBACK_MODES.includes(mode)
}

export function DrillHUD({
  phase,
  promptText,
  currentRep,
  totalReps,
  streak,
  lastResult,
  mode,
  playerSide,
}: DrillHUDProps) {
  const isActive = phase !== 'idle' && phase !== 'complete'
  const showGo = phase === 'go'
  const showAttemptInput =
    phase === 'evaluate' && shouldShowAttemptInput(mode, lastResult)

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-8">
      <div className="mb-6 flex items-center justify-between text-sm text-zinc-400">
        <span>
          Rep {currentRep}/{totalReps}
        </span>
        <span>Streak: {streak}</span>
        <span className="capitalize">{phase === 'idle' ? 'Standby' : phase}</span>
      </div>

      <div className="flex min-h-[140px] flex-col items-center justify-center">
        {isActive || phase === 'complete' ? (
          <>
            <div
              className={`text-5xl font-black tracking-wider transition-all ${
                showGo
                  ? 'scale-110 text-emerald-400 animate-pulse'
                  : phase === 'evaluate' && lastResult
                    ? GRADE_COLORS[lastResult.grade]
                    : 'text-zinc-300'
              }`}
            >
              {promptText}
            </div>
            {phase === 'evaluate' && lastResult && (
              <p className="mt-4 text-center text-sm text-zinc-400">{lastResult.message}</p>
            )}
            {showAttemptInput && lastResult && (
              <div className="mt-5 w-full max-w-lg">
                <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Your input
                </p>
                <div className="flex justify-center overflow-x-auto rounded border border-zinc-800 bg-zinc-950/60 px-4 py-4">
                  {lastResult.events.length > 0 ? (
                    <InputSequenceDisplay
                      events={lastResult.events}
                      endFrame={
                        lastResult.events[lastResult.events.length - 1].frame + 1
                      }
                      playerSide={playerSide}
                      horizontal
                      compact
                    />
                  ) : (
                    <span className="text-sm text-zinc-500">No input detected</span>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-zinc-500">Select a mode and start drill to begin</p>
        )}
      </div>

      {lastResult && phase !== 'go' && phase !== 'countdown' && phase !== 'ready' && (
        <div
          className={`mt-4 rounded-lg border px-4 py-3 text-center ${GRADE_BG[lastResult.grade]}`}
        >
          <span className={`font-bold ${GRADE_COLORS[lastResult.grade]}`}>{lastResult.label}</span>
        </div>
      )}
    </div>
  )
}
