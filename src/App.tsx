import { useEffect, useState } from 'react'
import { DrillHUD } from './components/DrillHUD'
import { FrameTimeline } from './components/FrameTimeline'
import { FreePlayHUD } from './components/FreePlayHUD'
import { GamepadStatus } from './components/GamepadStatus'
import { ModeDetails, ModeSelector } from './components/ModeSelector'
import { PlayerSideSelector } from './components/PlayerSideSelector'
import { RealtimeInputHistory } from './components/RealtimeInputHistory'
import { SettingsPanel } from './components/SettingsPanel'
import { useDrill } from './hooks/useDrill'
import { useFreePlay } from './hooks/useFreePlay'
import { useGamepad } from './hooks/useGamepad'
import { useInputRecorder } from './hooks/useInputRecorder'
import { inputSound } from './engine/inputSound'
import { getModeInputDisplay } from './engine/inputNotation'
import {
  DEFAULT_SETTINGS,
  isFreePlayMode,
  MODE_LABELS,
  type DrillSettings,
  type PracticeMode,
} from './types'

function loadSettings(): DrillSettings {
  try {
    const saved = localStorage.getItem('wavu-settings')
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
  } catch {
    /* ignore */
  }
  return DEFAULT_SETTINGS
}

export default function App() {
  const [mode, setMode] = useState<PracticeMode>('wavedash')
  const [settings, setSettings] = useState<DrillSettings>(loadSettings)
  const { snapshot, needsActivation, activate, gamepadManager } = useGamepad({
    deadzone: settings.deadzone,
    playerSide: settings.playerSide,
    inputSounds: settings.inputSounds,
    inputVolume: settings.inputVolume,
  })

  const recorder = useInputRecorder(gamepadManager)
  const isFreePlay = isFreePlayMode(mode)

  const drill = useDrill({
    mode,
    settings,
    getCurrentFrame: () => gamepadManager.getCurrentFrame(),
    getEvents: () => gamepadManager.getBuffer().getEvents(),
    enabled: snapshot.connected && !isFreePlay,
  })

  const freePlay = useFreePlay({
    mode,
    getEvents: () => gamepadManager.getBuffer().getEvents(),
    active: recorder.active && isFreePlay,
    playerSide: settings.playerSide,
  })

  const sessionActive = recorder.active
  const lastResult = isFreePlay ? freePlay.lastResult : drill.lastResult

  useEffect(() => {
    if (sessionActive) return
    if (drill.phase !== 'idle') drill.stopDrill()
  }, [isFreePlay]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSettingsChange = (next: DrillSettings) => {
    setSettings(next)
    localStorage.setItem('wavu-settings', JSON.stringify(next))
  }

  const handleModeChange = (next: PracticeMode) => {
    handleStop()
    setMode(next)
  }

  const handleStart = () => {
    if (!snapshot.connected) return
    inputSound.resume()
    recorder.start()
    if (!isFreePlay) drill.startDrill()
  }

  const handleStop = () => {
    recorder.stop()
    drill.stopDrill()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-black tracking-tight text-white">
            wav<span className="text-cyan-400">u</span>
          </h1>
          <p className="mt-2 text-zinc-400">Tekken 8 Mishima Input Trainer</p>
        </header>

        <div className="mb-6 space-y-4">
          <GamepadStatus
            snapshot={snapshot}
            needsActivation={needsActivation}
            onActivate={activate}
            playerSide={settings.playerSide}
          />
          <PlayerSideSelector
            side={settings.playerSide}
            onChange={(playerSide) => handleSettingsChange({ ...settings, playerSide })}
            disabled={sessionActive}
          />
          <SettingsPanel
            settings={settings}
            onChange={handleSettingsChange}
            disabled={sessionActive}
            hideDrillOptions={isFreePlay}
          />
        </div>

        <section className="mb-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Practice Mode
          </h2>
          <ModeSelector
            selected={mode}
            onSelect={handleModeChange}
            playerSide={settings.playerSide}
            disabled={sessionActive}
          />
          <p className="mt-2 text-center font-mono text-sm text-zinc-500">
            {MODE_LABELS[mode]}: {getModeInputDisplay(mode, settings.playerSide)}
          </p>
          <ModeDetails mode={mode} />
        </section>

        <div className="mb-6 flex justify-center gap-3">
          {!sessionActive ? (
            <button
              type="button"
              disabled={!snapshot.connected}
              onClick={handleStart}
              className="rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isFreePlay ? 'Start Free Play' : 'Start Drill'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStop}
              className="rounded-lg bg-red-600/80 px-8 py-3 font-bold text-white hover:bg-red-500"
            >
              Stop
            </button>
          )}
        </div>

        <RealtimeInputHistory
          events={recorder.events}
          currentFrame={recorder.currentFrame}
          active={recorder.active}
          onClear={recorder.clear}
          playerSide={settings.playerSide}
        />

        <div className="mt-6">
          {isFreePlay ? (
            <FreePlayHUD
              mode={mode}
              playerSide={settings.playerSide}
              active={sessionActive}
              streak={freePlay.streak}
              bestStreak={freePlay.bestStreak}
              totalAttempts={freePlay.totalAttempts}
              totalClean={freePlay.totalClean}
              lastResult={freePlay.lastResult}
            />
          ) : (
            <DrillHUD
              phase={drill.phase}
              promptText={drill.promptText}
              currentRep={drill.currentRep}
              totalReps={drill.totalReps}
              streak={drill.streak}
              lastResult={drill.lastResult}
              mode={mode}
              playerSide={settings.playerSide}
            />
          )}
        </div>

        {lastResult && (
          <div className="mt-4">
            <FrameTimeline
              events={lastResult.events}
              frameGaps={lastResult.frameGaps}
              currentFrame={recorder.currentFrame}
              playerSide={settings.playerSide}
            />
          </div>
        )}

        <footer className="mt-8 text-center text-xs text-zinc-600">
          Tekken 8 @ 60fps · ★ counts up while idle · Yellow = live ticking input
        </footer>
      </div>
    </div>
  )
}
