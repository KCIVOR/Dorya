import type { Direction } from '../types'

const BUTTON_FREQ: Record<number, number> = {
  1: 440, // LP
  2: 554, // RP
  3: 659, // LK
  4: 784, // RK
}

const DIRECTION_FREQ: Partial<Record<Direction, number>> = {
  n: 220,
  f: 280,
  b: 280,
  u: 330,
  d: 300,
  df: 350,
  db: 350,
  uf: 380,
  ub: 380,
}

class InputSoundPlayer {
  private ctx: AudioContext | null = null
  private enabled = true
  private volume = 0.35

  setEnabled(value: boolean): void {
    this.enabled = value
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value))
  }

  resume(): void {
    const ctx = this.getContext()
    if (ctx?.state === 'suspended') {
      void ctx.resume()
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      this.ctx = new AudioContext()
    }
    return this.ctx
  }

  private playTone(freq: number, duration = 0.04, type: OscillatorType = 'square'): void {
    if (!this.enabled || this.volume <= 0) return

    const ctx = this.getContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      void ctx.resume()
    }

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(this.volume, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.01)
  }

  playDirection(direction: Direction): void {
    const freq = DIRECTION_FREQ[direction] ?? 260
    const duration = direction === 'n' ? 0.025 : 0.035
    const type: OscillatorType = direction === 'n' ? 'sine' : 'triangle'
    this.playTone(freq, duration, type)
  }

  playButton(button: number): void {
    const freq = BUTTON_FREQ[button] ?? 500
    this.playTone(freq, 0.05, 'square')
  }
}

export const inputSound = new InputSoundPlayer()

export function playInputSounds(
  prev: { direction: Direction; buttons: number[] },
  next: { direction: Direction; buttons: number[] },
): void {
  if (prev.direction !== next.direction && next.direction !== 'n') {
    inputSound.playDirection(next.direction)
  }

  for (const btn of next.buttons) {
    if (!prev.buttons.includes(btn)) {
      inputSound.playButton(btn)
    }
  }
}
