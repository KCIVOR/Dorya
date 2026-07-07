export type Direction =
  | 'n'
  | 'f'
  | 'b'
  | 'u'
  | 'd'
  | 'df'
  | 'db'
  | 'uf'
  | 'ub'

export type PracticeMode = 'wavedash' | 'kbd' | 'pwegf'

export type PlayerSide = 'p1' | 'p2'

export type Grade = 'perfect' | 'regular' | 'wrong' | 'too_fast' | 'too_slow' | 'miss'

export interface InputEvent {
  frame: number
  direction: Direction
  buttons: number[]
}

export interface FrameGap {
  label: string
  frames: number
  ideal: string
}

export interface EvaluationResult {
  grade: Grade
  label: string
  message: string
  events: InputEvent[]
  frameGaps: FrameGap[]
}

export type DrillPhase = 'idle' | 'countdown' | 'ready' | 'go' | 'evaluate' | 'complete'

export type RhythmMode = 'fixed' | 'random'

export interface DrillSettings {
  reps: number
  rhythmMode: RhythmMode
  fixedIntervalMs: number
  inputWindowFrames: number
  deadzone: number
  playerSide: PlayerSide
  inputSounds: boolean
  inputVolume: number
}

export interface AttemptRecord {
  rep: number
  result: EvaluationResult
  timestamp: number
}

export function isFreePlayMode(mode: PracticeMode): boolean {
  return mode === 'wavedash' || mode === 'kbd'
}

export const DEFAULT_SETTINGS: DrillSettings = {
  reps: 20,
  rhythmMode: 'random',
  fixedIntervalMs: 2000,
  inputWindowFrames: 30,
  deadzone: 0.08,
  playerSide: 'p1',
  inputSounds: true,
  inputVolume: 50,
}

export const MODE_LABELS: Record<PracticeMode, string> = {
  wavedash: 'Wavedash (Free Play)',
  kbd: 'KBD (Free Play)',
  pwegf: 'PWEGF',
}

export const MODE_INPUTS: Record<PracticeMode, string> = {
  wavedash: '→ ↘ → ★',
  kbd: '← ↙ ↓ ★',
  pwegf: '→ (any f) → 1f ★ or ↓ → ↘+RP only',
}

export const MODE_DETAILS: Partial<Record<PracticeMode, string[]>> = {
  pwegf: [
    'Only: → (any f) → exactly 1f ★ OR 1f ↓ → ↘+RP',
    'Not both ★ and ↓ — two middles = 14f, not valid PWEGF',
  ],
}
