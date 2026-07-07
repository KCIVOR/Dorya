import type { InputEvent, PlayerSide } from '../types'
import { HorizontalInputHistory } from './InputSequenceDisplay'

interface RealtimeInputHistoryProps {
  events: InputEvent[]
  currentFrame: number
  active: boolean
  onClear: () => void
  playerSide: PlayerSide
}

export function RealtimeInputHistory({
  events,
  currentFrame,
  active,
  onClear,
  playerSide,
}: RealtimeInputHistoryProps) {
  const lastGap =
    events.length >= 2
      ? currentFrame - events[events.length - 1].frame
      : events.length === 1
        ? currentFrame - events[0].frame
        : 0

  const prevGap =
    events.length >= 2
      ? events[events.length - 1].frame - events[events.length - 2].frame
      : null

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 lg:col-span-2">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Input History
          </h3>
          <p className="text-xs text-zinc-600">
            ★ = neutral · Numbers tick live · {playerSide === 'p1' ? 'P1' : 'P2'} arrows (toward opponent = forward)
          </p>
        </div>
        <div className="flex items-center gap-3">
          {active && (
            <>
              <div className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-right">
                <div className="text-[10px] uppercase tracking-wide text-zinc-500">Frame</div>
                <div className="font-mono text-xl font-bold tabular-nums text-white">
                  {currentFrame}
                </div>
              </div>
              <button
                type="button"
                onClick={onClear}
                className="rounded border border-zinc-600 px-3 py-1.5 text-xs text-zinc-400 hover:border-zinc-400 hover:text-white"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {!active ? (
        <p className="text-sm text-zinc-600">Start a session to begin frame counting</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-4 text-xs">
            <div className="rounded bg-zinc-950/80 px-3 py-2">
              <span className="text-zinc-500">Current hold: </span>
              <span className="font-mono font-bold tabular-nums text-yellow-400">{lastGap}f</span>
            </div>
            {prevGap !== null && (
              <div className="rounded bg-zinc-950/80 px-3 py-2">
                <span className="text-zinc-500">Last input gap: </span>
                <span className="font-mono font-bold tabular-nums text-cyan-400">{prevGap}f</span>
              </div>
            )}
          </div>

          <HorizontalInputHistory
            events={events}
            currentFrame={currentFrame}
            playerSide={playerSide}
          />
        </>
      )}
    </div>
  )
}
