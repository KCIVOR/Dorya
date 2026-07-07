import { getDirectionSymbol, getButtonLabel } from '../engine/inputNotation'
import type { GamepadSnapshot } from '../engine/gamepadManager'

interface GamepadStatusProps {
  snapshot: GamepadSnapshot
  needsActivation: boolean
  onActivate: () => void
  playerSide: 'p1' | 'p2'
}

const SOURCE_LABELS: Record<string, string> = {
  stick: 'Left stick',
  dpad: 'D-pad / lever',
  'alt-stick': 'Alt stick',
  hat: 'Hat axis',
  none: 'Neutral',
}

export function GamepadStatus({
  snapshot,
  needsActivation,
  onActivate,
  playerSide,
}: GamepadStatusProps) {
  const symbol = getDirectionSymbol(snapshot.direction, playerSide)
  const buttons = snapshot.buttons.map(getButtonLabel).join('+')
  const liveDisplay = buttons ? `${symbol}+${buttons}` : symbol

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`h-2.5 w-2.5 rounded-full ${snapshot.connected ? 'bg-emerald-400 shadow-lg shadow-emerald-400/50' : 'bg-red-400'}`}
          />
          <div>
            <div className="text-sm font-medium text-white">
              {snapshot.connected ? 'Fight Stick Connected' : 'No Controller Detected'}
            </div>
            {snapshot.connected && (
              <div className="text-xs text-zinc-500 truncate max-w-xs">{snapshot.id}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-500">
            {playerSide === 'p1' ? 'P1 Side' : 'P2 Side'}
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-500">Live Input</div>
            <div className="text-2xl text-cyan-400">{liveDisplay}</div>
          </div>

          {needsActivation && (
            <button
              type="button"
              onClick={onActivate}
              className="rounded-md bg-cyan-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-cyan-500"
            >
              Press any button
            </button>
          )}
        </div>
      </div>

      {snapshot.connected && snapshot.debug && (
        <div className="mt-3 border-t border-zinc-800 pt-3">
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-zinc-500">
              Direction source:{' '}
              <span className="font-medium text-zinc-300">
                {SOURCE_LABELS[snapshot.directionSource] ?? snapshot.directionSource}
              </span>
            </span>
            <span className="text-zinc-600">|</span>
            <span className="font-mono text-zinc-500">
              X {snapshot.debug.rawX.toFixed(2)} Y {snapshot.debug.rawY.toFixed(2)}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 text-xs font-mono">
            <div className="rounded bg-zinc-950/80 px-2 py-1.5 text-zinc-400">
              Axes:{' '}
              {snapshot.debug.axes.length > 0
                ? snapshot.debug.axes.map((v, i) => `[${i}]=${v.toFixed(2)}`).join(' ')
                : 'none'}
            </div>
            <div className="rounded bg-zinc-950/80 px-2 py-1.5 text-zinc-400">
              D-pad:{' '}
              {[
                snapshot.debug.dpad.up && '↑',
                snapshot.debug.dpad.down && '↓',
                snapshot.debug.dpad.left && '←',
                snapshot.debug.dpad.right && '→',
              ]
                .filter(Boolean)
                .join(' ') || 'none'}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
