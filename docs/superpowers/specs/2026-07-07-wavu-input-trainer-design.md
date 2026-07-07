# wavu — Tekken 8 Input Trainer Design

**Date:** 2026-07-07  
**Status:** Approved

## Summary

Web-based Mishima input trainer for practicing wavedash, EWGF, PWEGF, and df→PWEGF with fight stick support, drill mode, command history, and frame-level feedback calibrated to Tekken 8 (60fps).

## Requirements

- Web app using Gamepad API for traditional fight sticks
- Practice modes: Wavedash, EWGF, PWEGF, df→PWEGF
- Drill mode with fixed rhythm and random interval toggle
- Command history and frame timeline per attempt
- Feedback: correct (electric), regular WGF, wrong input, too fast, too slow, miss

## Architecture

```
UI Layer → Input Engine (GamepadManager, DirectionResolver, InputBuffer, FrameAnalyzer, DrillController)
```

## Frame Windows (Tekken 8 @ 60fps)

| Mode | Key Timing |
|------|------------|
| Wavedash | f→d/f total gap 2–8f ideal |
| EWGF/PWEGF/df→PWEGF | d/f→d/f+2 ≤1f = electric, 2–7f = regular, 8+f = too slow |

## Tech Stack

React 18, Vite, TypeScript, Tailwind CSS, Gamepad API, localStorage for settings.
