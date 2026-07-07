import type { InputEvent, PlayerSide } from '../types'
import { InputSequenceDisplay } from './InputSequenceDisplay'
import { InputFrameCell } from './InputIcons'

interface FrameTimelineProps {
  events: InputEvent[]
  frameGaps: { label: string; frames: number; ideal: string }[]
  currentFrame?: number
  playerSide?: PlayerSide
}

export function FrameTimeline({ events, frameGaps, currentFrame, playerSide = 'p1' }: FrameTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Frame Timeline
        </h3>
        <p className="text-sm text-zinc-600">Frame data will appear after your first attempt</p>
      </div>
    )
  }

  const endFrame = currentFrame ?? events[events.length - 1].frame + 1

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
        Frame Timeline
      </h3>

      <div className="mb-4 overflow-x-auto rounded border border-zinc-800 bg-zinc-950/50 px-4 py-4">
        <InputSequenceDisplay
          events={events}
          currentFrame={currentFrame}
          endFrame={endFrame}
          playerSide={playerSide}
        />
      </div>

      <div className="mb-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-zinc-500">
              <th className="pb-2 pr-4">Input</th>
              <th className="pb-2 pr-4">Start Frame</th>
              <th className="pb-2 pr-4">Held</th>
              <th className="pb-2">Gap</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, i) => {
              const prev = events[i - 1]
              const next = events[i + 1]
              const gap = prev ? event.frame - prev.frame : null
              const held = next ? next.frame - event.frame : endFrame - event.frame
              return (
                <tr key={`${event.frame}-${i}`} className="border-t border-zinc-800">
                  <td className="py-2 pr-4">
                    <InputFrameCell
                      direction={event.direction}
                      buttons={event.buttons}
                      duration={held}
                      playerSide={playerSide}
                      size="sm"
                      startFrame={event.frame}
                      showDuration={false}
                    />
                  </td>
                  <td className="py-2 pr-4 font-mono text-zinc-300">f{event.frame}</td>
                  <td className="py-2 pr-4 font-mono text-zinc-400">{held}f</td>
                  <td className="py-2 font-mono text-zinc-500">
                    {gap !== null ? `+${gap}f` : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {frameGaps.length > 0 && (
        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <div className="text-xs font-semibold uppercase text-zinc-500">Key Frame Gaps</div>
          {frameGaps.map((gap) => (
            <div
              key={gap.label}
              className="flex items-center justify-between rounded bg-zinc-950/50 px-3 py-2 text-sm"
            >
              <span className="text-zinc-400">{gap.label}</span>
              <span className="font-mono text-white">{gap.frames}f</span>
              <span className="text-xs text-zinc-500">ideal: {gap.ideal}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
