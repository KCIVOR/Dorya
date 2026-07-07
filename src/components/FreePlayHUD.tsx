import type { EvaluationResult, PlayerSide, PracticeMode } from '../types'
import { GRADE_BG, GRADE_COLORS } from '../engine/constants'
import { getModeInputDisplay } from '../engine/inputNotation'

interface FreePlayHUDProps {
  mode: PracticeMode
  playerSide: PlayerSide
  active: boolean
  streak: number
  bestStreak: number
  totalAttempts: number
  totalClean: number
  lastResult: EvaluationResult | null
}

export function FreePlayHUD({
  mode,
  playerSide,
  active,
  streak,
  bestStreak,
  totalAttempts,
  totalClean,
  lastResult,
}: FreePlayHUDProps) {
  const lastWasWrong = lastResult && lastResult.grade !== 'perfect'
  const inputHint = getModeInputDisplay(mode, playerSide)

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-8">
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-4 py-3 text-center">
          <div className="text-xs uppercase tracking-wide text-zinc-500">Streak</div>
          <div
            className={`font-mono text-3xl font-black tabular-nums ${
              streak > 0 ? 'text-emerald-400' : 'text-zinc-400'
            }`}
          >
            {streak}
          </div>
          <div className="mt-1 text-[10px] text-zinc-600">clean until wrong</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-4 py-3 text-center">
          <div className="text-xs uppercase tracking-wide text-zinc-500">Best</div>
          <div className="font-mono text-3xl font-black tabular-nums text-cyan-400">{bestStreak}</div>
          <div className="mt-1 text-[10px] text-zinc-600">best streak</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-4 py-3 text-center">
          <div className="text-xs uppercase tracking-wide text-zinc-500">Clean</div>
          <div className="font-mono text-3xl font-black tabular-nums text-white">{totalClean}</div>
          <div className="mt-1 text-[10px] text-zinc-600">total clean</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-950/60 px-4 py-3 text-center">
          <div className="text-xs uppercase tracking-wide text-zinc-500">Attempts</div>
          <div className="font-mono text-3xl font-black tabular-nums text-zinc-300">
            {totalAttempts}
          </div>
          <div className="mt-1 text-[10px] text-zinc-600">total tries</div>
        </div>
      </div>

      <div className="flex min-h-[100px] flex-col items-center justify-center">
        {!active ? (
          <p className="text-zinc-500">Start free play — input {inputHint}</p>
        ) : lastResult ? (
          <>
            <div className={`text-4xl font-black ${GRADE_COLORS[lastResult.grade]}`}>
              {lastResult.label}
            </div>
            <p className="mt-3 text-center text-sm text-zinc-400">{lastResult.message}</p>
            {lastWasWrong && streak === 0 && totalAttempts > 0 && (
              <p className="mt-2 text-sm text-orange-400/90">Streak reset — try again!</p>
            )}
          </>
        ) : (
          <p className="text-cyan-400/80 animate-pulse">Input {inputHint} whenever ready...</p>
        )}
      </div>

      {lastResult && (
        <div className={`mt-4 rounded-lg border px-4 py-3 text-center ${GRADE_BG[lastResult.grade]}`}>
          <span className={`font-bold ${GRADE_COLORS[lastResult.grade]}`}>{lastResult.label}</span>
        </div>
      )}
    </div>
  )
}
