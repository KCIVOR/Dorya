import type { PlayerSide, PracticeMode } from '../types'
import { MODE_DETAILS, MODE_LABELS } from '../types'
import { getModeInputDisplay } from '../engine/inputNotation'

interface ModeSelectorProps {
  selected: PracticeMode
  onSelect: (mode: PracticeMode) => void
  playerSide: PlayerSide
  disabled?: boolean
}

const MODES: PracticeMode[] = ['wavedash', 'kbd', 'pwegf']

export function ModeSelector({ selected, onSelect, playerSide, disabled }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(mode)}
          className={`rounded-lg border px-4 py-3 text-left transition-all ${
            selected === mode
              ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
              : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
          } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <div className="font-semibold text-white">{MODE_LABELS[mode]}</div>
          <div className="mt-1 font-mono text-xs text-zinc-400">
            {getModeInputDisplay(mode, playerSide)}
          </div>
        </button>
      ))}
    </div>
  )
}

export function ModeDetails({ mode }: { mode: PracticeMode }) {
  const details = MODE_DETAILS[mode]
  if (!details) return null

  return (
    <ul className="mt-2 space-y-1 text-center font-mono text-xs text-zinc-500">
      {details.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  )
}
