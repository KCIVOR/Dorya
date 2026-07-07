import type { Direction, InputEvent } from '../types'

export class InputBuffer {
  private events: InputEvent[] = []
  private startFrame = 0

  reset(startFrame = 0): void {
    this.events = []
    this.startFrame = startFrame
  }

  add(frame: number, direction: Direction, buttons: number[]): void {
    const relativeFrame = frame - this.startFrame
    const last = this.events[this.events.length - 1]

    const sameDirection = last?.direction === direction
    const sameButtons =
      last &&
      last.buttons.length === buttons.length &&
      last.buttons.every((b, i) => b === buttons[i])

    if (sameDirection && sameButtons) return

    this.events.push({ frame: relativeFrame, direction, buttons: [...buttons] })
  }

  getEvents(): InputEvent[] {
    return [...this.events]
  }

  getEventsSince(startFrame: number): InputEvent[] {
    return this.events.filter((e) => e.frame >= startFrame)
  }
}

export function toFrame(timestamp: number, origin: number): number {
  return Math.floor((timestamp - origin) / (1000 / 60))
}
