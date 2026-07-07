import { useEffect, useRef } from 'react'
import type { InputEvent, PlayerSide } from '../types'
import { computeDurations } from '../engine/inputNotation'
import { InputFrameCell } from './InputIcons'

interface InputSequenceDisplayProps {
  events: InputEvent[]
  currentFrame?: number
  endFrame?: number
  compact?: boolean
  playerSide?: PlayerSide
  horizontal?: boolean
}

export function InputSequenceDisplay({
  events,
  currentFrame,
  endFrame,
  compact = false,
  playerSide = 'p1',
  horizontal = false,
}: InputSequenceDisplayProps) {
  if (events.length === 0) {
    return <span className="text-zinc-600">—</span>
  }

  const liveEnd = currentFrame ?? endFrame
  const durations = computeDurations(events, liveEnd, playerSide)
  const size = compact ? 'sm' : 'md'

  return (
    <div
      className={`inline-flex items-end ${horizontal ? 'flex-nowrap gap-4' : `flex-wrap ${compact ? 'gap-2' : 'gap-3'}`}`}
    >
      {durations.map((d, i) => {
        const isLive = currentFrame !== undefined && i === durations.length - 1
        return (
          <InputFrameCell
            key={`${d.startFrame}-${d.direction}-${d.buttons.join('-')}-${i}`}
            direction={d.direction}
            buttons={d.buttons}
            duration={d.duration}
            playerSide={playerSide}
            isLive={isLive}
            size={size}
            startFrame={d.startFrame}
          />
        )
      })}
    </div>
  )
}

interface HorizontalInputHistoryProps {
  events: InputEvent[]
  currentFrame: number
  playerSide: PlayerSide
}

/** Single-row input strip with auto-scroll to latest input. */
export function HorizontalInputHistory({
  events,
  currentFrame,
  playerSide,
}: HorizontalInputHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) {
      el.scrollLeft = el.scrollWidth
    }
  }, [events.length, currentFrame])

  return (
    <div
      ref={scrollRef}
      className="overflow-x-auto overflow-y-hidden scroll-smooth rounded border border-zinc-800 bg-zinc-950/60 px-4 py-5"
      style={{ scrollbarWidth: 'thin' }}
    >
      <InputSequenceDisplay
        events={events}
        currentFrame={currentFrame}
        playerSide={playerSide}
        horizontal
      />
    </div>
  )
}
