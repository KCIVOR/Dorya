export const FPS = 60
export const FRAME_MS = 1000 / FPS

export const TIMING = {
  wavedash: { minGap: 2, idealMax: 8 },
  kbd: { minGap: 2, idealMax: 8 },
  pwegf: { maxTotalFrames: 13 },
  tooSlow: 8,
} as const

export const TEKKEN_BUTTON_MAP: Record<number, number> = {
  2: 1, // X
  3: 2, // Y
  0: 3, // A
  1: 4, // B
}

export const GRADE_COLORS: Record<string, string> = {
  perfect: 'text-emerald-400',
  regular: 'text-yellow-400',
  wrong: 'text-red-400',
  too_fast: 'text-orange-400',
  too_slow: 'text-orange-400',
  miss: 'text-zinc-500',
}

export const GRADE_BG: Record<string, string> = {
  perfect: 'bg-emerald-500/20 border-emerald-500/50',
  regular: 'bg-yellow-500/20 border-yellow-500/50',
  wrong: 'bg-red-500/20 border-red-500/50',
  too_fast: 'bg-orange-500/20 border-orange-500/50',
  too_slow: 'bg-orange-500/20 border-orange-500/50',
  miss: 'bg-zinc-500/20 border-zinc-500/50',
}
