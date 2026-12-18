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
import { createVillageMusic } from '../utils/villageMusic'
import { read } from '../utils/storage'
import Icon from './Icon'
import './AudioControls.css'

export default function AudioControls({ house, viewport, open, setOpen }) {
  const music = useRef(null)
  const button = useRef(null)
  const panel = useRef(null)
  const [prefs, refresh] = useState(preferences)
  const sheet = useRef(null)
  const [musicState, setMusicState] = useState('off')
  const playing = musicState === 'playing'
  const [nature, setNature] = useState(false)
  const natureRequest = useRef(0)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = createVillageMusic(preferences(), setMusicState)
    music.current = player
    function stop() {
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
      player.dispose()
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

  function updateMix(key, value) {
    if (key === 'master') setVolume(value)
    else setMix(key, value)
    const next = preferences()
    music.current.setMix(next)
    refresh(next)
  }

  const musicMessage = {
    loading: 'Starting music… Press again to cancel.',
    starting: 'Waiting for audio permission. Press Village music to retry.',
    blocked: 'Tap or press a key to start music.',
    interrupted: 'Music could not start. Press Village music to retry.',
    unavailable: 'Music unavailable. Check your connection or audio support, then try again.',
  }[musicState]

  const settings = (
    <div ref={sheet} className="audio-panel panel" id="audio-options" hidden={!open}>
      <button
        data-music-control
        onClick={() => {
          setError(prefs.muted ? 'Unmute all to hear village music.' : '')
          music.current.toggle()
        }}
        aria-pressed={playing}
        aria-label="Village music"
      >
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
      {[
        ['master', 'Master', prefs.volume],
        ['musicVolume', 'Music', prefs.musicLevel],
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
            onChange={(e) => updateMix(key, e.target.valueAsNumber / 100)}
          />
        </label>
      ))}
      <button
        data-music-control
        aria-pressed={prefs.muted}
        onClick={() => {
          setError('')
          updateMix('muted', !prefs.muted)
        }}
      >
        <Icon name="mute" />
        Mute all
        <span className="switch" aria-hidden="true" />
      </button>
      <p role="status">{error || musicMessage}</p>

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
  return (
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
}
