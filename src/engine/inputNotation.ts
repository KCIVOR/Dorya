import type { Direction, PlayerSide, PracticeMode } from '../types'
import { MODE_INPUTS } from '../types'

const DIRECTION_SYMBOLS: Record<Direction, string> = {
  n: '★',
  f: '→',
  b: '←',
  u: '↑',
  d: '↓',
  df: '↘',
  db: '↙',
  uf: '↗',
  ub: '↖',
}

const P2_SYMBOL_MAP: Record<Direction, Direction> = {
  n: 'n',
  f: 'b',
  b: 'f',
  u: 'u',
  d: 'd',
  df: 'db',
  db: 'df',
  uf: 'ub',
  ub: 'uf',
}

/** Player-relative directions; P2 mirrors horizontal arrows for screen perspective. */
export function getDirectionSymbol(direction: Direction, side: PlayerSide = 'p1'): string {
  const key = side === 'p2' ? P2_SYMBOL_MAP[direction] : direction
  return DIRECTION_SYMBOLS[key]
}

/** Format direction + optional Tekken button, e.g. ↘+RP */
export function formatInput(
  direction: Direction,
  side: PlayerSide = 'p1',
  button?: number,
): string {
  const base = getDirectionSymbol(direction, side)
  return button ? `${base}+${getButtonLabel(button)}` : base
}

/** Join inputs with arrows, e.g. seq(['f','df','f','n'], side) → → ↘ → ★ */
export function inputSeq(directions: Direction[], side: PlayerSide = 'p1'): string {
  return directions.map((d) => getDirectionSymbol(d, side)).join(' → ')
}

/** Side-aware input hint for each practice mode. */
export function getModeInputDisplay(mode: PracticeMode, side: PlayerSide = 'p1'): string {
  if (mode === 'wavedash') {
    return inputSeq(['f', 'df', 'f', 'n'], side)
  }
  if (mode === 'kbd') {
    return inputSeq(['b', 'db', 'd', 'n'], side)
  }
  return MODE_INPUTS[mode]
}

export function getButtonLabel(button: number): string {
  const labels: Record<number, string> = { 1: 'LP', 2: 'RP', 3: 'LK', 4: 'RK' }
  return labels[button] ?? String(button)
}

export interface InputDuration {
  direction: Direction
  buttons: number[]
  startFrame: number
  duration: number
  symbol: string
}

export function computeDurations(
  events: import('../types').InputEvent[],
  endFrame?: number,
  side: PlayerSide = 'p1',
): InputDuration[] {
  if (events.length === 0) return []

  return events.map((event, i) => {
    const next = events[i + 1]
    const duration = next ? next.frame - event.frame : (endFrame ?? event.frame + 1) - event.frame
    const symbol = getDirectionSymbol(event.direction, side)
    const btnSuffix = event.buttons.length > 0 ? event.buttons.map(getButtonLabel).join('+') : ''
    return {
      direction: event.direction,
      buttons: event.buttons,
      startFrame: event.frame,
      duration: Math.max(1, duration),
      symbol: btnSuffix ? `${symbol}+${btnSuffix}` : symbol,
    }
  })
}

export function formatNotationLine(
  events: import('../types').InputEvent[],
  endFrame?: number,
  side: PlayerSide = 'p1',
): string {
  const durations = computeDurations(events, endFrame, side)
  return durations.map((d) => `${d.symbol}${d.duration}`).join(' ')
}
