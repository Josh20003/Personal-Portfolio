// Render one short, seamless mono loop on demand. The audio thread then
// plays it independently of the village frame rate, without timers.
function conversation(samples, rate, amount) {
  // Short pitch contours over a filtered room tone suggest distant voices.
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const envelope = Math.max(0, Math.sin(1.7 * t)) * Math.sin(13 * t) ** 2
    samples[i] +=
      amount *
      envelope *
      (Math.sin(t * 780 + 3 * Math.sin(t * 14)) + 0.47 * Math.sin(t * 1150 + 5 * Math.sin(t * 10)))
  }
}
export function villageSounds(context, weather = 'sunny') {
  const rate = 16000,
    seconds = 22
  const loop = context.createBuffer(1, rate * seconds, rate)
  const samples = loop.getChannelData(0)
  const tau = 2 * Math.PI
  const rain = weather === 'heavy-rain' ? 0.11 : weather === 'light-rain' ? 0.045 : 0
  let low = 0
  let breeze = 0,
    water = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    breeze = 0.965 * breeze + 0.035 * (Math.random() * 2 - 1)
    water = 0.57 * water + 0.43 * (Math.random() * 2 - 1)
    const wind = 0.11 + 0.052 * Math.cos((tau * t) / 11)
    const stream = 0.039 + 0.007 * Math.sin((tau * t) / 2.2)
    const fade = Math.min(1, t * 10, (seconds - t) * 10)
    low = 0.993 * low + 0.007 * (Math.random() * 2 - 1)
    const thunder =
      weather === 'heavy-rain' && t > 8 && t < 12
        ? 2.5 * low * Math.sin((Math.PI * (t - 8)) / 4) ** 2
        : 0
    samples[i] =
      ((wind + rain) * breeze + stream * water + rain * (Math.random() - 0.5) + thunder) * fade
  }
  conversation(samples, rate, 0.006)
  if (rain || weather === 'mist') return loop
  // Short descending and rising calls, spaced far enough apart to leave quiet stretches.
  for (const [onset, hz, bend] of [
    [1.6, 2280, -610],
    [1.83, 1980, 590],
    [2.1, 2200, -490],
    [13.7, 1740, 790],
    [13.94, 2030, -660],
  ]) {
    const length = 0.145
    for (let i = 0; i < rate * length; i++) {
      const t = i / rate
      const envelope = Math.sin((Math.PI * t) / length) ** 2
      samples[Math.round(onset * rate) + i] +=
        0.038 * envelope * Math.sin(tau * t * (hz + (bend * t) / (length * 2)))
    }
  }
  return loop
}

export function hearthSounds(context, tavern = false) {
  const rate = 16000,
    seconds = 14
  const loop = context.createBuffer(1, rate * seconds, rate)
  const samples = loop.getChannelData(0)
  let rumble = 0,
    crackle = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const noise = Math.random() * 2 - 1
    rumble = rumble * 0.966 + noise * 0.034
    crackle = Math.random() < 0.00038 ? 0.13 : crackle * 0.985
    const shimmer = Math.sin(t * 2 * Math.PI * 330) + Math.sin(t * 2 * Math.PI * 494)
    const fade = Math.min(1, t * 6, (seconds - t) * 6)
    samples[i] =
      fade * (rumble * 0.16 + noise * crackle + shimmer * (0.006 + 0.005 * Math.sin(t * 1.8)))
  }
  if (tavern) conversation(samples, rate, 0.026)
  return loop
}
export function dungeonSounds(context) {
  const rate = 16000,
    buffer = context.createBuffer(1, rate * 16, rate)
  const data = buffer.getChannelData(0)
  let wind = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    wind = 0.983 * wind + 0.017 * (Math.random() * 2 - 1)
    data[i] =
      (0.18 * wind +
        0.014 * Math.sin(t * 2 * Math.PI * 55) +
        0.008 * Math.sin(t * 2 * Math.PI * 82.5) +
        (Math.random() < 0.002 ? 0.038 : 0)) *
      Math.min(1, t * 4, (16 - t) * 4)
  }
  for (const when of [1, 3.3, 3.49, 7, 11.6, 14])
    for (let echo = 0; echo < 3; echo++) {
      for (let i = 0; i < rate * 0.36; i++) {
        const t = i / rate
        data[Math.round((when + echo * 0.19) * rate) + i] +=
          (0.055 * Math.exp(-t * 24) * Math.sin(2 * Math.PI * t * (570 + t * 730))) / (1 + echo * 2)
      }
    }
  return buffer
}
