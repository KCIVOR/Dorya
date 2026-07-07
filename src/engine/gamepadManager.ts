import { InputBuffer, toFrame } from './inputBuffer'
import { readDirection, getGamepadDebugInfo, type DirectionSource } from './directionReader'
import { TEKKEN_BUTTON_MAP } from './constants'
import type { Direction, PlayerSide } from '../types'

export interface GamepadSnapshot {
  direction: Direction
  buttons: number[]
  connected: boolean
  id: string
  directionSource: DirectionSource
  debug: {
    axes: number[]
    dpad: { up: boolean; down: boolean; left: boolean; right: boolean }
    rawX: number
    rawY: number
  } | null
}

export class GamepadManager {
  private buffer = new InputBuffer()
  private recordOrigin = performance.now()
  private lastDirection: Direction = 'n'
  private lastButtons: number[] = []
  private deadzone = 0.08
  private playerSide: PlayerSide = 'p1'
  private recording = false

  setDeadzone(value: number): void {
    this.deadzone = value
  }

  setPlayerSide(side: PlayerSide): void {
    this.playerSide = side
  }

  getBuffer(): InputBuffer {
    return this.buffer
  }

  getCurrentFrame(): number {
    if (!this.recording) return 0
    return toFrame(performance.now(), this.recordOrigin)
  }

  isRecording(): boolean {
    return this.recording
  }

  getConnectedGamepad(): Gamepad | null {
    const pads = navigator.getGamepads()
    for (const pad of pads) {
      if (pad?.connected) return pad
    }
    return null
  }

  readButtons(gamepad: Gamepad): number[] {
    const pressed: number[] = []
    for (const [indexStr, tekkenButton] of Object.entries(TEKKEN_BUTTON_MAP)) {
      const index = Number(indexStr)
      const btn = gamepad.buttons[index]
      if (btn?.pressed || (btn?.value ?? 0) > 0.5) {
        pressed.push(tekkenButton)
      }
    }
    return pressed.sort((a, b) => a - b)
  }

  poll(): GamepadSnapshot {
    const gamepad = this.getConnectedGamepad()
    if (!gamepad) {
      return {
        direction: 'n',
        buttons: [],
        connected: false,
        id: '',
        directionSource: 'none',
        debug: null,
      }
    }

    const { direction, source } = readDirection(
      gamepad,
      this.deadzone,
      this.playerSide,
    )
    const buttons = this.readButtons(gamepad)
    const frame = this.getCurrentFrame()
    const debugInfo = getGamepadDebugInfo(gamepad, this.deadzone, this.playerSide)

    if (this.recording) {
      const dirChanged = direction !== this.lastDirection
      const btnChanged =
        buttons.length !== this.lastButtons.length ||
        buttons.some((b, i) => b !== this.lastButtons[i])

      if (dirChanged || btnChanged) {
        this.buffer.add(frame, direction, buttons)
        this.lastDirection = direction
        this.lastButtons = buttons
      }
    }

    return {
      direction,
      buttons,
      connected: true,
      id: gamepad.id,
      directionSource: source,
      debug: {
        axes: debugInfo.axes,
        dpad: debugInfo.dpad,
        rawX: debugInfo.rawX,
        rawY: debugInfo.rawY,
      },
    }
  }

  startRecording(): void {
    this.recording = true
    this.recordOrigin = performance.now()
    this.buffer.reset(0)
    this.lastDirection = 'n'
    this.lastButtons = []
    this.buffer.add(0, 'n', [])
  }

  stopRecording(): void {
    this.recording = false
  }
}

export const gamepadManager = new GamepadManager()
