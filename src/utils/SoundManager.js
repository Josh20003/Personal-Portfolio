import { read, save } from './storage'

import { villageSounds, hearthSounds, dungeonSounds } from './ambience'

let context
let ambience
let ambienceRequest = 0

export function stopAmbience() {
  ambienceRequest++
  if (!ambience) return
  ambience.source.stop()
  ambience.source.disconnect()
  ambience.gain.disconnect()
  ambience = undefined
}
export async function startAmbience(house, weather = 'sunny') {
  const indoors = house || weather
  if (ambience?.indoors === indoors) return true
  stopAmbience()
  const request = ambienceRequest
  try {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio || document.hidden) return false
    context ??= new Audio()
    if (context.state === 'suspended') await context.resume()
    if (request !== ambienceRequest || context?.state !== 'running' || document.hidden) return false
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer =
      house === 'dungeon'
        ? dungeonSounds(context)
        : house
          ? hearthSounds(context, house === 'arcade')
          : villageSounds(context, weather)
    source.loop = true
    gain.gain.value = muted ? 0 : volume * ambientLevel
    source.connect(gain).connect(context.destination)
    source.start()
    ambience = { source, gain, indoors }
    return true
  } catch {
    return false
  }
}
let generation = 0
let enabled = read('village.sfx', 'on') === 'on'
function level(key, fallback) {
  const stored = read('village.' + key).trim()
  const value = Number(stored)
  return stored && value >= 0 && value <= 1 ? value : fallback
}
// New mixes start at unity master, with the same 40% ambience/effects output
// as the original mixer. Preserve the submix of existing master settings.
const defaultChannel = read('village.volume') ? 1 : 0.4
let volume = level('volume', 1),
  musicLevel = level('musicVolume', 0.5),
  ambientLevel = level('ambience', defaultChannel),
  effectsLevel = level('effects', defaultChannel),
  muted = read('village.muted', 'false') === 'true'
const tones = {
  shelf: [196, 294, 392],
  bookClose: [158, 98],
  slash: [290, 110],
  spell: [440, 700, 1050],
  arrow: [950, 410],
  dodge: [310, 200],
  impact: [148, 92],
  xp: [570, 720],
  loot: [660, 988],
  quest: [532, 675, 808, 1024],
  level: [392, 523, 659, 784, 1047],
  boss: [98, 73, 59],
  victory: [392, 523, 659, 784, 659, 784, 1047],
  select: [600, 900],
  step: [125],
  wood: [165],
  book: [290, 365],
  crystal: [523, 659, 784, 1047],
  pet: [410, 550],
  confirm: [880, 1175],
  eat: [523, 659, 784],
  over: [400, 350, 280, 200],
}
const voices = new Set()

export const preferences = () => ({
  enabled,
  volume,
  muted,
  musicLevel,
  ambientLevel,
  effectsLevel,
})

function silence() {
  generation++
  for (const voice of voices) voice.stop()
  voices.clear()
}

export function setEffects(value) {
  enabled = value
  save('village.sfx', enabled ? 'on' : 'off')
  if (enabled) play('confirm')
  else silence()
}

function syncLevels() {
  if (ambience)
    ambience.gain.gain.setTargetAtTime(muted ? 0 : volume * ambientLevel, context.currentTime, 0.02)
  if (muted || !volume || !effectsLevel) silence()
}
export function setMix(key, value) {
  if (key === 'muted') muted = value
  else if (key === 'musicVolume') musicLevel = value
  else if (key === 'ambience') ambientLevel = value
  else effectsLevel = value
  save('village.' + key, String(value))
  syncLevels()
}

export function setVolume(value) {
  volume = value
  syncLevels()
  save('village.ambience', ambientLevel)
  save('village.effects', effectsLevel)
  save('village.volume', value)
}

let nextStep = 0
export async function play(effect) {
  if (effect === 'step') {
    if (performance.now() < nextStep) return
    nextStep = performance.now() + 135
  }
  const Audio = window.AudioContext || window.webkitAudioContext
  if (muted || !effectsLevel || !enabled || !Audio || !volume || document.hidden) return
  try {
    const step = effect === 'step' || effect === 'wood'
    if (step && voices.size) return
    silence()
    const request = generation
    context ??= new Audio()
    if (context.state === 'suspended') await context.resume()
    if (request !== generation || context.state !== 'running') return
    const start = context.currentTime
    if (effect === 'page' || effect === 'bookOpen') {
      // A short, filtered rustle with a second, softer peak as the leaf settles.
      const duration = effect === 'page' ? 0.32 : 0.48
      const buffer = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * duration),
        context.sampleRate,
      )
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      const source = context.createBufferSource()
      const filter = context.createBiquadFilter()
      const gain = context.createGain()
      const amount = effectsLevel * volume * 0.095
      source.buffer = buffer
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(2400, start)
      filter.frequency.exponentialRampToValueAtTime(580, start + duration)
      gain.gain.setValueCurveAtTime(
        new Float32Array([0, amount, amount * 0.28, amount * 0.55, 0]),
        start,
        duration,
      )
      source.connect(filter).connect(gain).connect(context.destination)
      voices.add(source)
      source.onended = () => {
        voices.delete(source)
        source.disconnect()
        filter.disconnect()
        gain.disconnect()
      }
      source.start(start)
      return
    }
    tones[effect].forEach((frequency, index) => {
      const at = start + index * 0.075
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type =
        step || ['shelf', 'book', 'bookClose', 'pet', 'crystal'].includes(effect)
          ? 'triangle'
          : 'square'
      oscillator.frequency.value = frequency
      if (effect === 'wood') {
        oscillator.frequency.setValueAtTime(frequency, at)
        oscillator.frequency.exponentialRampToValueAtTime(68, at + 0.045)
      }
      if (effect === 'pet') {
        oscillator.frequency.setValueAtTime(frequency, at)
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, at + 0.033)
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.7, at + 0.092)
      }
      gain.gain.setValueAtTime(effectsLevel * volume * (step ? 0.055 : 0.085), at)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.09)
      oscillator.connect(gain).connect(context.destination)
      voices.add(oscillator)
      oscillator.onended = () => {
        voices.delete(oscillator)
        oscillator.disconnect()
        gain.disconnect()
      }
      oscillator.start(at)
      oscillator.stop(at + 0.1)
    })
  } catch {
    /* Effects are optional on browsers with restricted audio. */
  }
}

export function releaseAudio() {
  stopAmbience()
  silence()
  context?.close().catch(() => {})
  context = undefined
}
