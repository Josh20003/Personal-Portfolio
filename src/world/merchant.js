// Eight frames per action, shared by the world painter and conversation portrait.
export const merchantClips = ['idle', 'look', 'wave', 'bread', 'produce', 'pay', 'count', 'rest']
const shifts = {
  morning: ['produce', 'idle', 'wave', 'look', 'bread', 'idle', 'look'],
  afternoon: ['look', 'idle', 'bread', 'idle', 'wave', 'produce', 'idle'],
  sunset: ['produce', 'count', 'idle', 'bread', 'look'],
  night: ['rest'],
}
export function merchantPose(actor, phase, dt, still) {
  if (actor.shift !== phase) {
    actor.shift = phase
    actor.rest = 0
  }
  if (!still) actor.rest += dt
  const sequence = shifts[phase]
  const slot = Math.floor(actor.rest / 3)
  const action = still
    ? phase === 'night'
      ? 'rest'
      : 'idle'
    : actor.hover && phase !== 'night'
      ? 'wave'
      : sequence[slot % sequence.length]
  actor.activity = action
  actor.frame = still ? 0 : Math.floor(((actor.rest % 3) * 8) / 3)
  if (action === 'idle' && actor.frame === 6 && actor.rest % 3 < 2.5) actor.frame = 5
}
