import { useCallback, useEffect, useRef, useState } from 'react'
import { gamepadManager, type GamepadSnapshot } from '../engine/gamepadManager'
import { inputSound, playInputSounds } from '../engine/inputSound'
import type { Direction, PlayerSide } from '../types'

interface UseGamepadOptions {
  deadzone: number
  playerSide: PlayerSide
  inputSounds: boolean
  inputVolume: number
}

export function useGamepad({
  deadzone,
  playerSide,
  inputSounds,
  inputVolume,
}: UseGamepadOptions) {
  const [snapshot, setSnapshot] = useState<GamepadSnapshot>({
    direction: 'n',
    buttons: [],
    connected: false,
    id: '',
    directionSource: 'none',
    debug: null,
  })
  const [needsActivation, setNeedsActivation] = useState(true)
  const rafRef = useRef<number>(0)
  const prevInputRef = useRef<{ direction: Direction; buttons: number[] }>({
    direction: 'n',
    buttons: [],
  })

  useEffect(() => {
    gamepadManager.setDeadzone(deadzone)
  }, [deadzone])

  useEffect(() => {
    gamepadManager.setPlayerSide(playerSide)
  }, [playerSide])

  useEffect(() => {
    inputSound.setEnabled(inputSounds)
    inputSound.setVolume(inputVolume / 100)
  }, [inputSounds, inputVolume])

  const poll = useCallback(() => {
    const result = gamepadManager.poll()

    if (result.connected && inputSounds) {
      playInputSounds(prevInputRef.current, {
        direction: result.direction,
        buttons: result.buttons,
      })
    }

    prevInputRef.current = {
      direction: result.direction,
      buttons: result.buttons,
    }

    setSnapshot(result)
    if (result.connected) setNeedsActivation(false)
    rafRef.current = requestAnimationFrame(poll)
  }, [inputSounds])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(poll)

    const onConnect = () => setNeedsActivation(false)
    window.addEventListener('gamepadconnected', onConnect)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('gamepadconnected', onConnect)
    }
  }, [poll])

  const activate = useCallback(() => {
    inputSound.resume()
    const pads = navigator.getGamepads()
    for (const pad of pads) {
      if (pad) pad.buttons.forEach((b) => b.pressed)
    }
    setNeedsActivation(false)
  }, [])

  return { snapshot, needsActivation, activate, gamepadManager }
}
