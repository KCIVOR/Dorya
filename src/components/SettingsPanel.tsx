import type { DrillSettings, RhythmMode } from '../types'

interface SettingsPanelProps {
  settings: DrillSettings
  onChange: (settings: DrillSettings) => void
  disabled?: boolean
  hideDrillOptions?: boolean
}

export function SettingsPanel({ settings, onChange, disabled, hideDrillOptions }: SettingsPanelProps) {
  const update = <K extends keyof DrillSettings>(key: K, value: DrillSettings[K]) => {
    onChange({ ...settings, [key]: value })
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
        {hideDrillOptions ? 'Settings' : 'Drill Settings'}
      </h3>
      <div className={`grid gap-4 ${hideDrillOptions ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        {!hideDrillOptions && (
          <>
            <label className="block text-sm">
              <span className="text-zinc-400">Reps</span>
              <input
                type="number"
                min={1}
                max={100}
                disabled={disabled}
                value={settings.reps}
                onChange={(e) => update('reps', Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-white disabled:opacity-50"
              />
            </label>

            <label className="block text-sm">
              <span className="text-zinc-400">Rhythm</span>
              <select
                disabled={disabled}
                value={settings.rhythmMode}
                onChange={(e) => update('rhythmMode', e.target.value as RhythmMode)}
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-white disabled:opacity-50"
              >
                <option value="fixed">Fixed</option>
                <option value="random">Random (1–3s)</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="text-zinc-400">Fixed Interval (ms)</span>
              <input
                type="number"
                min={500}
                max={5000}
                step={100}
                disabled={disabled || settings.rhythmMode !== 'fixed'}
                value={settings.fixedIntervalMs}
                onChange={(e) => update('fixedIntervalMs', Number(e.target.value))}
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-white disabled:opacity-50"
              />
            </label>
          </>
        )}

        <label className="block text-sm">
          <span className="text-zinc-400">Deadzone ({Math.round(settings.deadzone * 100)}%)</span>
          <input
            type="range"
            min={5}
            max={40}
            disabled={disabled}
            value={settings.deadzone * 100}
            onChange={(e) => update('deadzone', Number(e.target.value) / 100)}
            className="mt-2 w-full disabled:opacity-50"
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            disabled={disabled}
            checked={settings.inputSounds}
            onChange={(e) => update('inputSounds', e.target.checked)}
            className="rounded border-zinc-600 disabled:opacity-50"
          />
          <span className="text-zinc-400">Input sounds</span>
        </label>

        <label className="block text-sm">
          <span className="text-zinc-400">Volume ({settings.inputVolume}%)</span>
          <input
            type="range"
            min={0}
            max={100}
            disabled={disabled || !settings.inputSounds}
            value={settings.inputVolume}
            onChange={(e) => update('inputVolume', Number(e.target.value))}
            className="mt-2 w-full disabled:opacity-50"
          />
        </label>
      </div>
    </div>
  )
}