import type { Direction, PlayerSide } from '../types'
import { getDirectionSymbol } from '../engine/inputNotation'

interface ButtonClusterProps {
  buttons: number[]
  size?: 'sm' | 'md'
  className?: string
}

const BTN_POSITIONS: { id: number; className: string }[] = [
  { id: 1, className: 'col-start-1 row-start-1' },
  { id: 2, className: 'col-start-2 row-start-1' },
  { id: 3, className: 'col-start-1 row-start-2' },
  { id: 4, className: 'col-start-2 row-start-2' },
]

/** Tekken-style 1/2/3/4 face button cluster; pressed buttons highlight white. */
export function ButtonCluster({ buttons, size = 'md', className = '' }: ButtonClusterProps) {
  const active = new Set(buttons)
  const dot = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'
  const pad = size === 'sm' ? 'p-0.5' : 'p-1'
  const gap = size === 'sm' ? 'gap-0.5' : 'gap-1'

  return (
    <div
      className={`inline-grid grid-cols-2 grid-rows-2 place-items-center rounded-full border-2 border-black/80 bg-zinc-900/90 shadow-inner ${pad} ${gap} ${className}`}
      aria-label={buttons.length > 0 ? `Buttons ${buttons.join(', ')}` : 'Buttons'}
    >
      {BTN_POSITIONS.map(({ id, className: pos }) => {
        const pressed = active.has(id)
        return (
          <span
            key={id}
            className={`${dot} ${pos} rounded-full border-[1.5px] transition-colors ${
              pressed
                ? 'border-white bg-white shadow-[0_0_5px_rgba(255,255,255,0.75)]'
                : 'border-zinc-600 bg-zinc-700/60'
            }`}
          />
        )
      })}
    </div>
  )
}

interface DirectionIconProps {
  direction: Direction
  playerSide: PlayerSide
  size?: 'sm' | 'md'
  active?: boolean
  className?: string
}

/** Direction arrow in a Tekken-style bordered box. */
export function DirectionIcon({
  direction,
  playerSide,
  size = 'md',
  active = true,
  className = '',
}: DirectionIconProps) {
  const symbol = getDirectionSymbol(direction, playerSide)
  const box = size === 'sm' ? 'h-6 w-6 text-base' : 'h-7 w-7 text-lg'

  return (
    <span
      className={`inline-flex items-center justify-center rounded-sm border-2 font-bold leading-none ${box} ${
        active
          ? 'border-zinc-400/80 bg-zinc-800/90 text-white'
          : 'border-zinc-700 bg-zinc-900/60 text-zinc-500'
      } ${className}`}
      aria-hidden
    >
      {symbol}
    </span>
  )
}

interface InputFrameCellProps {
  direction: Direction
  buttons: number[]
  duration: number
  playerSide: PlayerSide
  isLive?: boolean
  size?: 'sm' | 'md'
  startFrame?: number
  showDuration?: boolean
}

/**
 * Single input history cell: buttons stacked above direction when both present
 * (Tekken-style), frame count below.
 */
export function InputFrameCell({
  direction,
  buttons,
  duration,
  playerSide,
  isLive = false,
  size = 'md',
  startFrame,
  showDuration = true,
}: InputFrameCellProps) {
  const hasButtons = buttons.length > 0
  const isNeutral = direction === 'n'
  const showDirection = !isNeutral || !hasButtons
  const durationClass = size === 'sm' ? 'text-[10px]' : 'text-sm'

  return (
    <div
      className={`flex shrink-0 flex-col items-center gap-0.5 ${isLive ? 'opacity-100' : ''}`}
      title={startFrame !== undefined ? `started f${startFrame}` : undefined}
    >
      <div
        className={`flex flex-col items-center gap-0.5 ${isLive ? 'rounded-md ring-1 ring-yellow-400/40' : ''}`}
      >
        {hasButtons && <ButtonCluster buttons={buttons} size={size} />}
        {showDirection && (
          <DirectionIcon
            direction={direction}
            playerSide={playerSide}
            size={size}
            active={!isNeutral || isLive}
          />
        )}
      </div>
      {showDuration && (
        <span
          className={`font-mono font-bold leading-none tabular-nums ${durationClass} ${
            isLive ? 'text-yellow-400' : 'text-zinc-400'
          }`}
        >
          {duration}
        </span>
      )}
    </div>
  )
}
