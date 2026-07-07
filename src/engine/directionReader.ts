import type { Direction, PlayerSide } from '../types'
import { resolveDirection } from './directionResolver'

export type DirectionSource = 'stick' | 'dpad' | 'alt-stick' | 'hat' | 'none'

interface DirectionReadResult {
  direction: Direction
  source: DirectionSource
  rawX: number
  rawY: number
}

/** Standard W3C gamepad d-pad button indices (XInput layout). */
const DPAD_UP = 12
const DPAD_DOWN = 13
const DPAD_LEFT = 14
const DPAD_RIGHT = 15

function readDpadButtons(gamepad: Gamepad): { x: number; y: number; active: boolean } {
  let x = 0
  let y = 0
  if (gamepad.buttons[DPAD_LEFT]?.pressed || gamepad.buttons[DPAD_LEFT]?.value > 0.5) x -= 1
  if (gamepad.buttons[DPAD_RIGHT]?.pressed || gamepad.buttons[DPAD_RIGHT]?.value > 0.5) x += 1
  if (gamepad.buttons[DPAD_UP]?.pressed || gamepad.buttons[DPAD_UP]?.value > 0.5) y -= 1
  if (gamepad.buttons[DPAD_DOWN]?.pressed || gamepad.buttons[DPAD_DOWN]?.value > 0.5) y += 1
  return { x, y, active: x !== 0 || y !== 0 }
}

/** Some drivers expose POV/hat as a single axis (-1 = neutral, or 0–7). */
function readHatAxis(value: number): { x: number; y: number; active: boolean } {
  if (Math.abs(value) < 0.01 || value === -1) {
    return { x: 0, y: 0, active: false }
  }

  // Continuous hat (-1..1 on diagonals)
  if (value > -0.9 && value < 0.9 && !Number.isInteger(value * 10)) {
    const angle = value * Math.PI
    return { x: Math.sin(angle), y: -Math.cos(angle), active: true }
  }

  // Discrete 8-way hat (0=up clockwise)
  const sector = Math.round(value) % 8
  const hatMap: Record<number, { x: number; y: number }> = {
    0: { x: 0, y: -1 },
    1: { x: 1, y: -1 },
    2: { x: 1, y: 0 },
    3: { x: 1, y: 1 },
    4: { x: 0, y: 1 },
    5: { x: -1, y: 1 },
    6: { x: -1, y: 0 },
    7: { x: -1, y: -1 },
  }
  const hat = hatMap[sector]
  if (!hat) return { x: 0, y: 0, active: false }
  return { x: hat.x, y: hat.y, active: true }
}

function axisPairMagnitude(x: number, y: number): number {
  return Math.hypot(x, y)
}

function readDpadAxes(gamepad: Gamepad): { x: number; y: number; active: boolean } {
  // Browsers often map d-pad/lever to these axis pairs instead of buttons 12–15
  const pairs: [number, number][] = [
    [6, 7],
    [4, 5],
    [8, 9],
  ]

  for (const [xi, yi] of pairs) {
    const x = gamepad.axes[xi] ?? 0
    const y = gamepad.axes[yi] ?? 0
    if (Math.hypot(x, y) > 0.1) {
      return { x, y, active: true }
    }
  }

  return { x: 0, y: 0, active: false }
}

export function readDirection(
  gamepad: Gamepad,
  deadzone: number,
  side: PlayerSide,
): DirectionReadResult {
  const dpad = readDpadButtons(gamepad)
  if (dpad.active) {
    return {
      direction: resolveDirection(dpad.x, dpad.y, 0.01, side),
      source: 'dpad',
      rawX: dpad.x,
      rawY: dpad.y,
    }
  }

  const dpadAxes = readDpadAxes(gamepad)
  if (dpadAxes.active) {
    return {
      direction: resolveDirection(dpadAxes.x, dpadAxes.y, 0.1, side),
      source: 'dpad',
      rawX: dpadAxes.x,
      rawY: dpadAxes.y,
    }
  }

  const stickX = gamepad.axes[0] ?? 0
  const stickY = gamepad.axes[1] ?? 0
  const stickMag = axisPairMagnitude(stickX, stickY)

  const altX = gamepad.axes[2] ?? 0
  const altY = gamepad.axes[3] ?? 0
  const altMag = axisPairMagnitude(altX, altY)

  if (altMag > stickMag && altMag > deadzone) {
    return {
      direction: resolveDirection(altX, altY, deadzone, side),
      source: 'alt-stick',
      rawX: altX,
      rawY: altY,
    }
  }

  if (stickMag > deadzone) {
    return {
      direction: resolveDirection(stickX, stickY, deadzone, side),
      source: 'stick',
      rawX: stickX,
      rawY: stickY,
    }
  }

  // Scan remaining axes for hat switches (common on some PC fight sticks)
  for (let i = 4; i < gamepad.axes.length; i++) {
    const hat = readHatAxis(gamepad.axes[i] ?? 0)
    if (hat.active) {
      return {
        direction: resolveDirection(hat.x, hat.y, 0.01, side),
        source: 'hat',
        rawX: hat.x,
        rawY: hat.y,
      }
    }
  }

  return {
    direction: 'n',
    source: 'none',
    rawX: stickX,
    rawY: stickY,
  }
}

export interface GamepadDebugInfo {
  axes: number[]
  dpad: { up: boolean; down: boolean; left: boolean; right: boolean }
  directionSource: DirectionSource
  rawX: number
  rawY: number
}

export function getGamepadDebugInfo(
  gamepad: Gamepad,
  deadzone: number,
  side: PlayerSide,
): GamepadDebugInfo {
  const read = readDirection(gamepad, deadzone, side)
  return {
    axes: [...gamepad.axes],
    dpad: {
      up: !!(gamepad.buttons[DPAD_UP]?.pressed || (gamepad.buttons[DPAD_UP]?.value ?? 0) > 0.5),
      down: !!(gamepad.buttons[DPAD_DOWN]?.pressed || (gamepad.buttons[DPAD_DOWN]?.value ?? 0) > 0.5),
      left: !!(gamepad.buttons[DPAD_LEFT]?.pressed || (gamepad.buttons[DPAD_LEFT]?.value ?? 0) > 0.5),
      right: !!(gamepad.buttons[DPAD_RIGHT]?.pressed || (gamepad.buttons[DPAD_RIGHT]?.value ?? 0) > 0.5),
    },
    directionSource: read.source,
    rawX: read.rawX,
    rawY: read.rawY,
  }
}
