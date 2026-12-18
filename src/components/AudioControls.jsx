import { useEffect, useRef, useState } from 'react'
import {
  preferences,
  setEffects,
  setVolume,
  setMix,
  releaseAudio,
  startAmbience,
  stopAmbience,
} from '../utils/SoundManager'
import { createPortal } from 'react-dom'
import { read } from '../utils/storage'
import Icon from './Icon'
import './AudioControls.css'

export default function AudioControls({ house, viewport, open, setOpen }) {
  const audio = useRef(null)
  const button = useRef(null)
  const panel = useRef(null)
  const request = useRef(0)
  const [prefs, refresh] = useState(preferences)
  const sheet = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [nature, setNature] = useState(false)
  const natureRequest = useRef(0)
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = audio.current
    player.volume = preferences().volume
    player.muted = preferences().muted
    function stop() {
      request.current++
      player.pause()
      setWaiting(false)
      setPlaying(false)
      natureRequest.current++
      setNature(false)
      releaseAudio()
    }
    function visibility() {
      if (document.hidden) stop()
    }
    function outside(event) {
      if (!panel.current?.contains(event.target) && !sheet.current?.contains(event.target))
        setOpen(false)
    }
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('pointerdown', outside)
      stop()
    }
  }, [setOpen])
  useEffect(() => {
    if (open && viewport) {
      document.dispatchEvent(new Event('village:pause'))
      const r = viewport.getBoundingClientRect()
      if (r.top < 0 || r.bottom > innerHeight) viewport.scrollIntoView({ block: 'center' })
      sheet.current?.querySelector('button')?.focus({ preventScroll: true })
    }
  }, [open, viewport])

  useEffect(() => {
    if (!nature) return
    const update = () => startAmbience(house, read('village.weather', 'sunny'))
    update()
    window.addEventListener('village:weather', update)
    return () => window.removeEventListener('village:weather', update)
  }, [house, nature])

  async function toggleNature() {
    const ticket = ++natureRequest.current
    setError('')
    if (nature) {
      stopAmbience()
      setNature(false)
      return
    }
    const started = await startAmbience(house, read('village.weather', 'sunny'))
    if (ticket !== natureRequest.current) return
    setNature(started)
    if (!started) setError('Nature sounds unavailable. Check audio permissions.')
  }

  async function toggleMusic() {
    const player = audio.current
    const ticket = ++request.current
    setError('')
    if (!player.paused || waiting) {
      player.pause()
      setPlaying(false)
      setWaiting(false)
      return
    }
    setWaiting(true)
    try {
      await player.play()
      if (ticket === request.current) setPlaying(!player.paused)
    } catch {
      if (ticket === request.current)
        setError('Music could not start. Check audio permissions or try again.')
    } finally {
      if (ticket === request.current) setWaiting(false)
    }
  }

  const settings = (
    <div ref={sheet} className="audio-panel panel" id="audio-options" hidden={!open}>
      <button onClick={toggleMusic} aria-pressed={playing} aria-label="Village music">
        <Icon name="music" /> Village music <span className="switch" aria-hidden="true" />
      </button>
      <button
        aria-label="Sound effects"
        aria-pressed={prefs.enabled}
        onClick={() => {
          setEffects(!prefs.enabled)
          refresh(preferences())
        }}
      >
        <Icon name={prefs.enabled ? 'sound' : 'mute'} /> Sound effects{' '}
        <span className="switch" aria-hidden="true" />
      </button>
      <button onClick={toggleNature} aria-pressed={nature}>
        <Icon name="sun" />
        {house === 'dungeon' ? 'Dungeon ambience' : house ? 'Hearth & magic' : 'Nature sounds'}
        <span className="switch" aria-hidden="true" />
      </button>
      <label>
        Master
        <input
          aria-label="Master volume"
          type="range"
          min="0"
          max="100"
          value={Math.round(prefs.volume * 100)}
          onChange={(e) => {
            audio.current.volume = e.target.valueAsNumber / 100
            setVolume(audio.current.volume)
            refresh(preferences())
          }}
        />
      </label>
      {[
        ['ambience', 'Ambient', prefs.ambientLevel],
        ['effects', 'Effects', prefs.effectsLevel],
      ].map(([key, name, value]) => (
        <label key={key}>
          {name}
          <input
            type="range"
            aria-label={name + ' volume'}
            min="0"
            max="100"
            value={Math.round(value * 100)}
            onChange={(e) => {
              setMix(key, e.target.valueAsNumber / 100)
              refresh(preferences())
            }}
          />
        </label>
      ))}
      <button
        aria-pressed={prefs.muted}
        onClick={() => {
          audio.current.muted = !prefs.muted
          setMix('muted', !prefs.muted)
          refresh(preferences())
        }}
      >
        <Icon name="mute" />
        Mute all
        <span className="switch" aria-hidden="true" />
      </button>
      <p role="status">{waiting ? 'Starting music… Press again to cancel.' : error}</p>

      {viewport && (
        <button
          onClick={() => {
            setOpen(false)
            button.current.focus({ preventScroll: true })
          }}
        >
          Done
        </button>
      )}
    </div>
  )
  const controls = (
    <div
      className="audio"
      ref={panel}
      onBlur={(e) => {
        if (
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget) &&
          !sheet.current?.contains(e.relatedTarget)
        )
          setOpen(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          setOpen(false)
          button.current.focus({ preventScroll: true })
        }
      }}
    >
      <button
        ref={button}
        className="control"
        aria-label="Audio settings"
        aria-expanded={open}
        aria-controls="audio-options"
        onClick={() => setOpen(!open)}
        title="Audio settings"
      >
        <Icon
          name={
            !prefs.muted && prefs.volume && (playing || nature || prefs.enabled) ? 'sound' : 'mute'
          }
        />
      </button>
      {viewport
        ? open && createPortal(<div className="frame-shade">{settings}</div>, viewport)
        : settings}
    </div>
  )
  return (
    <>
      <audio
        ref={audio}
        loop
        preload="none"
        src="/village-theme.wav"
        onPause={(e) => setPlaying(!e.currentTarget.paused)}
        onError={() => {
          setPlaying(false)
          setWaiting(false)
          setError('Music unavailable. Check your connection.')
        }}
      />
      {controls}
    </>
  )
}
