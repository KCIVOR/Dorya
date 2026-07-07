import type { PlayerSide } from '../types'

interface PlayerSideSelectorProps {
  side: PlayerSide
  onChange: (side: PlayerSide) => void
  disabled?: boolean
}

export function PlayerSideSelector({ side, onChange, disabled }: PlayerSideSelectorProps) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
        Player Side
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('p1')}
          className={`relative rounded-lg border px-4 py-4 text-left transition-all ${
            side === 'p1'
              ? 'border-cyan-400 bg-cyan-500/10'
              : 'border-zinc-700 bg-zinc-950/50 hover:border-zinc-500'
          } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-400 bg-cyan-500/20 text-sm font-bold text-cyan-300">
              P1
            </div>
            <div>
              <div className="font-semibold text-white">Player 1</div>
              <div className="text-xs text-zinc-500">Left side · → = forward</div>
            </div>
          </div>
          {side === 'p1' && (
            <div className="absolute bottom-2 right-3 text-xs text-cyan-400">● Active</div>
          )}
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('p2')}
          className={`relative rounded-lg border px-4 py-4 text-right transition-all ${
            side === 'p2'
              ? 'border-orange-400 bg-orange-500/10'
              : 'border-zinc-700 bg-zinc-950/50 hover:border-zinc-500'
          } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <div className="flex items-center justify-end gap-3">
            <div>
              <div className="font-semibold text-white">Player 2</div>
              <div className="text-xs text-zinc-500">Right side · ← = forward</div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-orange-400 bg-orange-500/20 text-sm font-bold text-orange-300">
              P2
            </div>
          </div>
          {side === 'p2' && (
            <div className="absolute bottom-2 left-3 text-xs text-orange-400">● Active</div>
          )}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between rounded bg-zinc-950/80 px-3 py-2 text-xs text-zinc-500">
        <span className={side === 'p1' ? 'text-cyan-400 font-medium' : ''}>P1 ← stage →</span>
        <span className="text-zinc-600">|</span>
        <span className={side === 'p2' ? 'text-orange-400 font-medium' : ''}>← stage → P2</span>
      </div>
    </div>
  )
}
