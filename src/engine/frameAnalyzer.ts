import type { EvaluationResult, InputEvent, PlayerSide, PracticeMode } from '../types'
import { TIMING } from './constants'
import { directionMatches } from './directionResolver'
import { formatInput, getDirectionSymbol } from './inputNotation'

function dir(side: PlayerSide) {
  return {
    f: getDirectionSymbol('f', side),
    b: getDirectionSymbol('b', side),
    n: getDirectionSymbol('n', side),
    d: getDirectionSymbol('d', side),
    df: getDirectionSymbol('df', side),
    db: getDirectionSymbol('db', side),
    df2: formatInput('df', side, 2),
  }
}

function findFirst(events: InputEvent[], pred: (e: InputEvent) => boolean): InputEvent | undefined {
  return events.find(pred)
}

function findAfter(
  events: InputEvent[],
  afterFrame: number,
  pred: (e: InputEvent) => boolean,
): InputEvent | undefined {
  return events.find((e) => e.frame > afterFrame && pred(e))
}

function hasButton(event: InputEvent, button: number): boolean {
  return event.buttons.includes(button)
}

function isForward(e: InputEvent): boolean {
  return e.direction === 'f'
}

function isBack(e: InputEvent): boolean {
  return e.direction === 'b'
}

function isCrouchBack(e: InputEvent): boolean {
  return e.direction === 'db'
}

function isNeutral(e: InputEvent): boolean {
  return e.direction === 'n'
}

function isCrouchForward(e: InputEvent): boolean {
  return directionMatches(e.direction, 'df')
}

/** PWEGF finish: RP on down-forward only (df/db — not pure ↓). */
function isPwegfFinish(e: InputEvent): boolean {
  if (!hasButton(e, 2)) return false
  return isCrouchForward(e) || e.direction === 'db'
}

function gapBetween(a: InputEvent, b: InputEvent): number {
  return b.frame - a.frame
}

function baseResult(
  grade: EvaluationResult['grade'],
  label: string,
  message: string,
  events: InputEvent[],
  frameGaps: EvaluationResult['frameGaps'] = [],
): EvaluationResult {
  return { grade, label, message, events, frameGaps }
}

function isExactFourStepLoop(
  events: InputEvent[],
  steps: [InputEvent, InputEvent, InputEvent, InputEvent],
): boolean {
  return events.length === 4 && events.every((event, index) => event === steps[index])
}

function loopExtraInputsMessage(side: PlayerSide, mode: 'wavedash' | 'kbd'): string {
  const d = dir(side)
  if (mode === 'kbd') {
    return `Extra inputs — only ${d.b} → ${d.db} → ${d.d} → ${d.n} allowed`
  }
  return `Extra inputs — only ${d.f} → ${d.df} → ${d.f} → ${d.n} allowed`
}

/** Motion that returned to neutral without forming a valid loop. */
export function detectFailedFreePlayAttempt(
  events: InputEvent[],
  afterFrame: number,
): { attemptEvents: InputEvent[]; endFrame: number } | null {
  for (const event of events) {
    if (event.frame <= afterFrame || !isNeutral(event)) continue

    const motion = events.filter(
      (entry) => entry.frame > afterFrame && entry.frame <= event.frame && !isNeutral(entry),
    )
    if (motion.length === 0) continue

    const attemptEvents = events.filter(
      (entry) => entry.frame >= motion[0].frame && entry.frame <= event.frame,
    )
    return { attemptEvents, endFrame: event.frame }
  }
  return null
}
function findWavedashDf(events: InputEvent[], afterFrame: number): InputEvent | undefined {
  return (
    findAfter(events, afterFrame, (e) => isCrouchForward(e) && !hasButton(e, 2)) ??
    findAfter(events, afterFrame, isCrouchForward)
  )
}

function findWavedashNeutralEnd(events: InputEvent[], afterFrame: number): InputEvent | undefined {
  const neutral = findAfter(events, afterFrame, isNeutral)
  if (neutral) return neutral

  return findAfter(
    events,
    afterFrame,
    (e) => !isForward(e) && !isCrouchForward(e) && e.direction !== 'd',
  )
}

export function detectWavedashCycle(
  events: InputEvent[],
  afterFrame: number,
): { cycle: InputEvent[]; endFrame: number } | null {
  for (let fi = 0; fi < events.length; fi++) {
    const f1 = events[fi]
    if (f1.frame <= afterFrame || !isForward(f1)) continue

    const df = findWavedashDf(events, f1.frame)
    if (!df || df.frame <= afterFrame) continue

    const f2 = findAfter(events, df.frame, isForward)
    if (!f2 || f2.frame <= afterFrame) continue

    const n = findWavedashNeutralEnd(events, f2.frame)
    if (!n || n.frame <= afterFrame) continue

    const endIdx = events.indexOf(n)
    return { cycle: events.slice(fi, endIdx + 1), endFrame: n.frame }
  }
  return null
}

export function evaluateWavedash(events: InputEvent[], side: PlayerSide = 'p1'): EvaluationResult {
  const d = dir(side)
  if (events.length === 0) {
    return baseResult('miss', 'MISS', 'No input detected', events)
  }

  const f1 = findFirst(events, isForward)
  if (!f1) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.f}`, events)
  }

  const df = findWavedashDf(events, f1.frame)
  if (!df) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.df} after ${d.f}`, events)
  }

  const f2 = findAfter(events, df.frame, isForward)
  if (!f2) {
    return baseResult('wrong', 'WRONG INPUT', `Missing second ${d.f} after ${d.df}`, events)
  }

  const n = findWavedashNeutralEnd(events, f2.frame)
  if (!n) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.n} after ${d.f}`, events)
  }

  if (!isExactFourStepLoop(events, [f1, df, f2, n])) {
    return baseResult('wrong', 'WRONG INPUT', loopExtraInputsMessage(side, 'wavedash'), events)
  }

  const f1ToDfGap = gapBetween(f1, df)
  const dfToF2Gap = gapBetween(df, f2)
  const f2ToNGap = gapBetween(f2, n)
  const totalGap = gapBetween(f1, n)

  const frameGaps = [
    { label: `${d.f} → ${d.df}`, frames: f1ToDfGap, ideal: '2–8f' },
    { label: `${d.df} → ${d.f}`, frames: dfToF2Gap, ideal: '1–4f' },
    { label: `${d.f} → ${d.n}`, frames: f2ToNGap, ideal: '1–4f' },
    { label: `${d.f} → ${d.n} (loop)`, frames: totalGap, ideal: 'motion' },
  ]

  if (f1ToDfGap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${d.f} released too fast — hold briefly before ${d.df}`,
      events,
      frameGaps,
    )
  }

  if (dfToF2Gap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${d.df} to second ${d.f} too fast — separate the inputs`,
      events,
      frameGaps,
    )
  }

  if (f2ToNGap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `Second ${d.f} released too fast — hold briefly before ${d.n}`,
      events,
      frameGaps,
    )
  }

  if (f1ToDfGap > TIMING.wavedash.idealMax) {
    return baseResult(
      'too_slow',
      'TOO SLOW',
      `${f1ToDfGap}f ${d.f}→${d.df} — wavedash gap too wide (ideal 2–8f)`,
      events,
      frameGaps,
    )
  }

  if (f1ToDfGap < TIMING.wavedash.minGap) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${f1ToDfGap}f ${d.f}→${d.df} — inputs mashed together (ideal 2–8f)`,
      events,
      frameGaps,
    )
  }

  return baseResult(
    'perfect',
    'CLEAN WAVEDASH',
    `${f1ToDfGap}f loop — ${d.f}(${f1ToDfGap}f) → ${d.df}(${dfToF2Gap}f) → ${d.f}(${f2ToNGap}f) → ${d.n}`,
    events,
    frameGaps,
  )
}

/** KBD loop: b → db → d → n (repeats). */
function findKbdDb(events: InputEvent[], afterFrame: number): InputEvent | undefined {
  return findAfter(events, afterFrame, isCrouchBack)
}

function findKbdNeutralEnd(events: InputEvent[], afterFrame: number): InputEvent | undefined {
  const neutral = findAfter(events, afterFrame, isNeutral)
  if (neutral) return neutral

  return findAfter(
    events,
    afterFrame,
    (e) => !isBack(e) && !isCrouchBack(e) && e.direction !== 'd',
  )
}

export function detectKbdCycle(
  events: InputEvent[],
  afterFrame: number,
): { cycle: InputEvent[]; endFrame: number } | null {
  for (let bi = 0; bi < events.length; bi++) {
    const b1 = events[bi]
    if (b1.frame <= afterFrame || !isBack(b1)) continue

    const db = findKbdDb(events, b1.frame)
    if (!db || db.frame <= afterFrame) continue

    const down = findAfter(events, db.frame, isDown)
    if (!down || down.frame <= afterFrame) continue

    const n = findKbdNeutralEnd(events, down.frame)
    if (!n || n.frame <= afterFrame) continue

    const endIdx = events.indexOf(n)
    return { cycle: events.slice(bi, endIdx + 1), endFrame: n.frame }
  }
  return null
}

export function evaluateKbd(events: InputEvent[], side: PlayerSide = 'p1'): EvaluationResult {
  const d = dir(side)
  if (events.length === 0) {
    return baseResult('miss', 'MISS', 'No input detected', events)
  }

  const b1 = findFirst(events, isBack)
  if (!b1) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.b}`, events)
  }

  const db = findKbdDb(events, b1.frame)
  if (!db) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.db} after ${d.b}`, events)
  }

  const down = findAfter(events, db.frame, isDown)
  if (!down) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.d} after ${d.db}`, events)
  }

  const n = findKbdNeutralEnd(events, down.frame)
  if (!n) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.n} after ${d.d}`, events)
  }

  if (!isExactFourStepLoop(events, [b1, db, down, n])) {
    return baseResult('wrong', 'WRONG INPUT', loopExtraInputsMessage(side, 'kbd'), events)
  }

  const bToDbGap = gapBetween(b1, db)
  const dbToDGap = gapBetween(db, down)
  const dToNGap = gapBetween(down, n)
  const totalGap = gapBetween(b1, n)

  const frameGaps = [
    { label: `${d.b} → ${d.db}`, frames: bToDbGap, ideal: '2–8f' },
    { label: `${d.db} → ${d.d}`, frames: dbToDGap, ideal: '1–4f' },
    { label: `${d.d} → ${d.n}`, frames: dToNGap, ideal: '1–4f' },
    { label: `${d.b} → ${d.n} (loop)`, frames: totalGap, ideal: 'motion' },
  ]

  if (bToDbGap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${d.b} released too fast — hold briefly before ${d.db}`,
      events,
      frameGaps,
    )
  }

  if (dbToDGap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${d.db} to ${d.d} too fast — separate the inputs`,
      events,
      frameGaps,
    )
  }

  if (dToNGap < 1) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${d.d} released too fast — hold briefly before ${d.n}`,
      events,
      frameGaps,
    )
  }

  if (bToDbGap > TIMING.kbd.idealMax) {
    return baseResult(
      'too_slow',
      'TOO SLOW',
      `${bToDbGap}f ${d.b}→${d.db} — KBD gap too wide (ideal 2–8f)`,
      events,
      frameGaps,
    )
  }

  if (bToDbGap < TIMING.kbd.minGap) {
    return baseResult(
      'too_fast',
      'TOO FAST',
      `${bToDbGap}f ${d.b}→${d.db} — inputs mashed together (ideal 2–8f)`,
      events,
      frameGaps,
    )
  }

  return baseResult(
    'perfect',
    'CLEAN KBD',
    `${bToDbGap}f loop — ${d.b}(${bToDbGap}f) → ${d.db}(${dbToDGap}f) → ${d.d}(${dToNGap}f) → ${d.n}`,
    events,
    frameGaps,
  )
}

function isDown(e: InputEvent): boolean {
  return e.direction === 'd'
}

type PwegfRoute = 'neutral' | 'cd'

function detectPwegfRouteLabel(middle: InputEvent): PwegfRoute {
  return isNeutral(middle) ? 'neutral' : 'cd'
}

/** PWEGF: forward (any f) → exactly 1f ★ OR 1f ↓ → ↘+RP — one middle only, no extra steps. */
function tryParsePwegf(
  events: InputEvent[],
  f: InputEvent,
): { middle: InputEvent; finish: InputEvent } | null {
  const middle = findAfter(events, f.frame, (e) => isNeutral(e) || isDown(e))
  if (!middle) return null

  const finish = findAfter(events, middle.frame, isPwegfFinish)
  if (!finish) return null

  // Exactly one middle (★ or ↓), never both — extra middle adds a frame (14f not 13f)
  const middleSteps = events.filter(
    (e) =>
      e.frame > f.frame &&
      e.frame < finish.frame &&
      (isNeutral(e) || isDown(e)),
  )
  if (middleSteps.length !== 1 || middleSteps[0] !== middle) return null

  // Nothing between middle and finish except the ↘+RP input itself
  if (events.some((e) => e.frame > middle.frame && e.frame < finish.frame)) return null

  const core = events.filter((e) => e.frame >= f.frame && e.frame <= finish.frame)
  if (core.length !== 3) return null
  if (core[0] !== f || core[1] !== middle || core[2] !== finish) return null

  if (gapBetween(middle, finish) !== 1) return null

  return { middle, finish }
}

function pwegfFailureReason(
  events: InputEvent[],
  f: InputEvent,
  side: PlayerSide,
): string {
  const d = dir(side)
  const middle = findAfter(events, f.frame, (e) => isNeutral(e) || isDown(e))
  const finish = middle ? findAfter(events, middle.frame, isPwegfFinish) : undefined

  if (!middle) {
    return `Need ${d.f} → 1f (${d.n} or ${d.d}) → ${d.df2} — no other steps between`
  }
  if (!finish) {
    return `Missing ${d.df2}`
  }

  const middleSteps = events.filter(
    (e) =>
      e.frame > f.frame &&
      e.frame < finish.frame &&
      (isNeutral(e) || isDown(e)),
  )
  if (middleSteps.length > 1) {
    return `Two middle steps (${d.n} and ${d.d}) — use only 1f ${d.n} OR 1f ${d.d}, not both (14f not 13f)`
  }

  if (events.some((e) => e.frame > f.frame && e.frame < middle.frame)) {
    return `Extra input between ${d.f} and ${d.n}/${d.d} — only one middle step allowed`
  }
  if (events.some((e) => e.frame > middle.frame && e.frame < finish.frame)) {
    return `Extra input between ${d.n}/${d.d} and ${d.df2} — go straight to ${d.df2}`
  }
  if (gapBetween(middle, finish) !== 1) {
    return `Need exactly 1f ${d.n} or ${d.d} before ${d.df2} (got ${gapBetween(middle, finish)}f)`
  }

  const core = events.filter((e) => e.frame >= f.frame && e.frame <= finish.frame)
  if (core.length !== 3) {
    return `Extra inputs in motion — only ${d.f} → 1f (${d.n} or ${d.d}) → ${d.df2} allowed`
  }

  return `Not a valid PWEGF`
}

function evaluatePwegfCore(events: InputEvent[], f: InputEvent, side: PlayerSide): EvaluationResult {
  const d = dir(side)
  const parsed = tryParsePwegf(events, f)

  if (!parsed) {
    const rp = findAfter(events, f.frame, (e) => hasButton(e, 2))
    if (rp && !isPwegfFinish(rp)) {
      return baseResult('wrong', 'WRONG INPUT', `RP must be on ${d.df}, not ${d.d}`, events)
    }
    return baseResult('wrong', 'WRONG INPUT', pwegfFailureReason(events, f, side), events)
  }

  const { middle, finish } = parsed
  const route = detectPwegfRouteLabel(middle)
  const routeTag = route === 'neutral' ? 'Neutral' : 'CD'
  const middleLabel = route === 'neutral' ? d.n : d.d
  const forwardGap = gapBetween(f, middle)

  const frameGaps = [
    { label: `${d.f} → ${middleLabel}`, frames: forwardGap, ideal: 'any' },
    { label: `${middleLabel} → ${d.df2}`, frames: 1, ideal: '1f' },
    { label: `${d.f} → ${d.df2}`, frames: gapBetween(f, finish), ideal: 'motion' },
  ]

  return baseResult(
    'perfect',
    'PERFECT ELECTRIC',
    `[${routeTag}] ${d.f}(${forwardGap}f) → 1f ${middleLabel} → ${d.df2}`,
    events,
    frameGaps,
  )
}

export function evaluatePwegf(events: InputEvent[], side: PlayerSide = 'p1'): EvaluationResult {
  const d = dir(side)
  if (events.length === 0) {
    return baseResult('miss', 'MISS', 'No input detected', events)
  }

  const f = findFirst(events, isForward)
  if (!f) {
    return baseResult('wrong', 'WRONG INPUT', `Missing ${d.f}`, events)
  }

  return evaluatePwegfCore(events, f, side)
}

export function evaluateInput(
  mode: PracticeMode,
  events: InputEvent[],
  side: PlayerSide = 'p1',
): EvaluationResult {
  switch (mode) {
    case 'wavedash':
      return evaluateWavedash(events, side)
    case 'kbd':
      return evaluateKbd(events, side)
    case 'pwegf':
      return evaluatePwegf(events, side)
  }
}
