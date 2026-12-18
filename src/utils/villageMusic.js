import { read, save } from './storage'

const soundtrack = '/village-theme.mp3'

// One music clock for the lifetime of the header. Suspending it preserves the
// exact sample position without pausing the separate effects/ambience mixer.
export function createVillageMusic(initialMix, publish) {
  let mix = initialMix
  let enabled = read('village.music', 'on') !== 'off'
  let context, gain, buffer, source, pauseTimer, media, fadeFrame
  let attempt = 0
  let state = 'off'
  let loading = false
  let disposed = false
  const request = new AbortController()
  const wanted = () => !disposed && enabled && !mix.muted && !document.hidden
  const level = () => mix.volume * mix.musicLevel

  function report(next) {
    if (disposed || state === next) return
    state = next
    publish(next)
  }

  function fade(target, seconds) {
    if (media) {
      cancelAnimationFrame(fadeFrame)
      const from = media.volume
      const start = performance.now()
      function step() {
        const progress = Math.min(1, (performance.now() - start) / (seconds * 1000))
        media.volume = from + (target - from) * progress
        if (progress < 1) fadeFrame = requestAnimationFrame(step)
      }
      step()
      return
    }
    const now = context.currentTime
    const parameter = gain.gain
    const current = parameter.value
    parameter.cancelScheduledValues(now)
    parameter.setValueAtTime(current, now)
    parameter.linearRampToValueAtTime(target, now + seconds)
  }

  function stopListening() {
    document.removeEventListener('pointerdown', unlock, true)
    document.removeEventListener('click', unlock, true)
    document.removeEventListener('keydown', unlock, true)
    document.removeEventListener('touchend', unlock, true)
  }

  function waitForGesture() {
    report('blocked')
    document.addEventListener('pointerdown', unlock, true)
    document.addEventListener('click', unlock, true)
    document.addEventListener('keydown', unlock, true)
    document.addEventListener('touchend', unlock, { capture: true, passive: true })
  }

  function unlock(event) {
    // A mouse press activates audio immediately. Touch needs the end of a tap.
    if (event.type === 'pointerdown' && (event.pointerType !== 'mouse' || event.button !== 0))
      return
    if (!event.isTrusted || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (['Shift', 'Alt', 'Meta', 'Control', 'Escape'].includes(event.key)) return
    if (event.target.closest?.('[data-music-control]') || !wanted()) return
    stopListening()
    if (state === 'blocked') start(false)
  }

  // Decoding is allowed while the audio clock is suspended. Whichever finishes
  // last, loading or browser permission, starts the same loop exactly once.
  async function prepare() {
    if (loading || buffer) return
    loading = true
    try {
      const response = await fetch(soundtrack, { signal: request.signal })
      if (!response.ok) throw new Error('Soundtrack unavailable')
      buffer = await context.decodeAudioData(await response.arrayBuffer())
      play()
    } catch {
      if (wanted()) {
        stopListening()
        report('unavailable')
        context.suspend().catch(() => {})
      }
    } finally {
      loading = false
    }
  }

  function play() {
    if (!wanted() || context.state !== 'running' || state === 'playing') return
    stopListening()
    if (!buffer) {
      report('loading')
      prepare()
      return
    }
    if (!source) {
      source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.connect(gain)
      source.start()
    }
    fade(level(), 0.35)
    report('playing')
  }

  function stateChanged() {
    if (disposed) return
    if (context.state === 'running') {
      if (wanted()) play()
      else if (!pauseTimer) context.suspend().catch(() => {})
    } else if (state === 'playing' || state === 'loading') {
      report('interrupted')
    }
  }

  // Native fallback for browsers that can play MP3s but lack Web Audio.
  async function startMedia(automatic) {
    const id = ++attempt
    try {
      if (!media) {
        media = new Audio(soundtrack)
        media.loop = true
        media.volume = 0
        media.onplaying = () => {
          if (wanted() && state === 'interrupted') report('playing')
        }
        media.onpause = () => {
          if (wanted() && media.paused && state === 'playing') report('interrupted')
        }
        media.onerror = () => {
          if (wanted()) report('unavailable')
        }
      } else if (media.error) media.load()
      report('loading')
      await media.play()
      if (id !== attempt || !wanted()) return
      if (media.paused) return report('interrupted')
      fade(level(), 0.35)
      report('playing')
    } catch (error) {
      if (id !== attempt || !wanted()) return
      if (error.name !== 'NotAllowedError') report('unavailable')
      else if (automatic) waitForGesture()
      else report('interrupted')
    }
  }

  function start(automatic) {
    clearTimeout(pauseTimer)
    pauseTimer = null
    if (!wanted()) return
    try {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) return startMedia(automatic)
      if (!context) {
        context = new Context()
        gain = context.createGain()
        gain.gain.value = 0
        gain.connect(context.destination)
        context.onstatechange = stateChanged
        // Construction already asks the browser to start. A suspended clock
        // here must wait for a gesture before we request another start.
        if (automatic && context.state === 'suspended') {
          waitForGesture()
          prepare()
          return
        }
      }
      if (context.state === 'running') {
        play()
        return
      }
      if (automatic) waitForGesture()
      else report('starting')
      context.resume().then(stateChanged, () => {
        if (wanted() && state === 'starting' && context.state !== 'running') report('interrupted')
      })
    } catch {
      report('unavailable')
    }
  }

  function pause() {
    stopListening()
    const audible = state === 'playing'
    report('off')
    attempt++
    if ((!media && context?.state !== 'running') || pauseTimer) return
    if (audible) fade(0, 0.26)
    pauseTimer = setTimeout(
      () => {
        pauseTimer = null
        if (wanted()) return
        if (media) {
          cancelAnimationFrame(fadeFrame)
          media.volume = 0
          media.pause()
        } else context.suspend().catch(() => {})
      },
      audible ? 280 : 0,
    )
  }

  function visibility() {
    if (document.hidden) {
      if (state === 'playing' || state === 'loading' || state === 'starting') pause()
    } else if (enabled && state === 'off') start(true)
  }

  document.addEventListener('visibilitychange', visibility)
  // React Strict Mode tears down the first mount before this microtask.
  queueMicrotask(() => {
    if (wanted()) start(true)
  })

  return {
    toggle() {
      if (mix.muted) return
      enabled = state !== 'playing' && state !== 'loading'
      save('village.music', enabled ? 'on' : 'off')
      if (enabled) start(false)
      else pause()
    },
    setMix(next) {
      const previous = mix
      mix = next
      if (next.muted !== previous.muted) {
        if (next.muted) pause()
        else if (enabled) start(false)
      } else if (
        state === 'playing' &&
        (mix.volume !== previous.volume || mix.musicLevel !== previous.musicLevel)
      ) {
        fade(level(), 0.09)
      }
    },
    dispose() {
      disposed = true
      clearTimeout(pauseTimer)
      stopListening()
      document.removeEventListener('visibilitychange', visibility)
      request.abort()
      if (media) {
        cancelAnimationFrame(fadeFrame)
        media.onplaying = media.onpause = media.onerror = null
        media.pause()
        media.removeAttribute('src')
        media.load()
      }
      if (!context) return
      context.onstatechange = null
      source?.stop()
      source?.disconnect()
      gain?.disconnect()
      context.close().catch(() => {})
    },
  }
}
