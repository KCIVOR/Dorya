import type { Direction, PlayerSide } from '../types'
import { getDirectionSymbol, getButtonLabel } from './inputNotation'

export function resolveDirection(
  x: number,
  y: number,
  deadzone: number,
  side: import('../types').PlayerSide = 'p1',
): Direction {
  const mx = side === 'p2' ? -x : x
  const magnitude = Math.hypot(mx, y)
  if (magnitude < deadzone) return 'n'

  const angle = Math.atan2(y, mx) * (180 / Math.PI)
  const normalized = (angle + 360) % 360

  if (normalized >= 337.5 || normalized < 22.5) return 'f'
  if (normalized >= 22.5 && normalized < 67.5) return 'df'
  if (normalized >= 67.5 && normalized < 112.5) return 'd'
  if (normalized >= 112.5 && normalized < 157.5) return 'db'
  if (normalized >= 157.5 && normalized < 202.5) return 'b'
  if (normalized >= 202.5 && normalized < 247.5) return 'ub'
  if (normalized >= 247.5 && normalized < 292.5) return 'u'
  return 'uf'
}

export function formatDirection(
  direction: Direction,
  buttons: number[],
  side: PlayerSide = 'p1',
): string {
  if (direction === 'n' && buttons.length === 0) return getDirectionSymbol('n', side)
  if (buttons.length === 0) return getDirectionSymbol(direction, side)
  return `${getDirectionSymbol(direction, side)}+${buttons.map(getButtonLabel).join('+')}`
}

/** Lenient match for crouch-forward (does NOT include forward). */
export function directionMatches(actual: Direction, expected: Direction): boolean {
  if (expected === 'df') return actual === 'df' || actual === 'd'
  return actual === expected
}
