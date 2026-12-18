// The atlas keeps the landscape and post in the reference's pixel coordinates.
// Moving sprites occupy the unused space above the post. Time is in seconds.
const { sin, cos, PI } = Math
const streamColors = ['#91d4ff', '#4989ce', '#c7edff', '#2656a3']
const fraction = (n) => n - Math.floor(n)
const stars = [
  [930, 156],
  [973, 189],
  [1021, 158],
  [1056, 181],
  [1084, 237],
  [1147, 318],
  [1288, 187],
  [1322, 160],
  [1362, 137],
  [1100, 138],
  [1253, 234],
  [880, 274],
]
const windows = [
  [1286, 383],
  [1265, 425],
  [1288, 434],
  [1310, 425],
  [1347, 425],
  [1370, 425],
  [1215, 445],
  [1059, 517],
  [1215, 594],
  [1393, 600],
]
const falls = [
  { x: 1317, y: 523, width: 45, height: 62, drift: -9, lip: 7 },
  { x: 1285, y: 616, width: 37, height: 48, drift: -25, lip: 12 },
]
const pool = new Path2D(
  'M1221 594L1378 594L1320 615L1289 615L1277 606L1221 600Z M1126 668L1311 668L1401 696L1385 745L1312 787L1202 827L1145 840Z',
)

function glow(ctx, x, y, r, color, alpha) {
  ctx.globalAlpha = alpha
  const light = ctx.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  ctx.fillStyle = light
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  ctx.globalAlpha = 1
}

function breeze(t) {
  return sin(1.53 * t) * 0.63 + sin(2.07 * t + 0.6) * 0.23 + sin(0.73 * t) * 0.14
}

function flame(t) {
  return 0.8 + 0.09 * sin(4.3 * t) + 0.06 * sin(7.8 * t + 2) + 0.05 * cos(2.6 * t)
}

function sky(ctx, atlas, t) {
  // Separate banks of cloud glide behind the stars and smoke.
  ctx.drawImage(atlas, 30, 20, 228, 73, 730 + 22 * sin(t * 0.092), 194, 228, 73)
  ctx.drawImage(atlas, 30, 100, 224, 64, 892 + 29 * sin(t * 0.061 + 0.2), 252, 224, 64)
  ctx.drawImage(atlas, 30, 175, 141, 60, 1284 + 18 * sin(t * 0.073), 169, 141, 60)
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, 1181, 207, 97, '#ffc574', 0.12 + 0.045 * sin(t * 0.82))
  stars.forEach(([x, y], i) => {
    const light = 0.5 + 0.5 * sin(t * (1.1 + (i % 4) * 0.35) + i * 3.7)
    glow(ctx, x, y, 5 + 7 * light, '#ffce70', 0.48 * light)
    ctx.fillStyle = '#fff2b0'
    ctx.globalAlpha = light * 0.65
    ctx.fillRect(x - 1, y - 3, 2, 7)
    ctx.fillRect(x - 3, y - 1, 7, 2)
  })
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  // Carry small overlapping pieces of the original smoke up and then downwind.
  for (let i = 0; i < 13; i++) {
    const age = fraction(t / 5.9 + i / 13)
    const phase = i * 2.4
    const x =
      1342 + age * age * (60 + 12 * sin(t * 0.55)) + age * (9 * sin(phase + t) + 4 * sin(t * 2))
    const y = 332 - 102 * age
    const size = 10 + age * (35 + 7 * sin(phase))
    ctx.globalAlpha = (1 - age) ** 1.4 * (0.8 + 0.14 * cos(phase)) * Math.min(1, age * 20)
    ctx.drawImage(
      atlas,
      314 + (i % 3) * 5,
      57 + (i % 4) * 4,
      43,
      42,
      Math.round(x - size / 2),
      Math.round(y - size),
      size,
      size,
    )
  }
  ctx.globalAlpha = 1
}

function pine(ctx, atlas, t, sx, x, y, w, h) {
  ctx.save()
  ctx.translate(x + w / 2, y + h)
  ctx.rotate(breeze(t + x * 0.002) * 0.026)
  ctx.drawImage(atlas, sx, 20, w, h, -w / 2, -h, w, h)
  ctx.restore()
}

function cascade(ctx, t, { x, y, width, height, drift, lip }) {
  // Separate lanes accelerate over the lip, then bend into the impact pool.
  for (let i = 0; i < 26; i++) {
    const lane = fraction(i * 0.618)
    const age = fraction(t * (1.22 + lane * 0.55) + i * 0.37)
    const fall = age * (0.35 + 0.65 * age)
    const left = x + width * lane + drift * fall - lip * 4 * fall * (1 - fall)
    const top = y + height * fall
    const len = Math.min(height * (1 - fall), 3 + age * (6 + (i % 9)))
    ctx.globalAlpha = (0.24 + 0.44 * lane) * sin(PI * age)
    ctx.fillStyle = streamColors[i % streamColors.length]
    for (let step = 0; step < len; step += 3) {
      const slant = ((drift - lip * 4 * (1 - 2 * fall)) * step) / height
      ctx.fillRect(Math.round(left + slant), Math.floor(top + step), 2 + (i % 3), 3)
    }
  }
  const impact = x + drift + width * 0.4
  const surface = y + height
  glow(ctx, impact, surface - 4, 26, '#a4dbff', 0.22 + 0.04 * sin(t * 4))
  for (let i = 0; i < 5; i++) {
    const age = fraction(t * 0.64 + i / 5)
    glow(
      ctx,
      impact + sin(i * 4) * (9 + 22 * age),
      surface - 12 * age,
      7 + 13 * age,
      '#bdeaff',
      0.16 * sin(PI * age),
    )
  }
  for (let i = 0; i < 22; i++) {
    const age = fraction(t * (1.2 + (i % 3) * 0.18) + i * 0.421)
    const spread = (i % 2 ? 1 : -1) * (6 + (i % 11) * 2)
    const px = impact + spread * (0.35 + age)
    const py = surface - 4 * age * (1 - age) * (3 + (i % 9)) + sin(i) * 2
    ctx.fillStyle = i % 3 ? '#95d5fa' : '#e8f8ff'
    ctx.globalAlpha = 0.72 * (1 - age)
    ctx.fillRect(Math.round(px), Math.round(py), (i % 3) + 2, 2)
  }
  ctx.globalAlpha = 1
}

function river(ctx, atlas, t) {
  ctx.save()
  ctx.clip(pool)
  // Offset only narrow water scanlines. The banks, rocks and cabin stay fixed.
  for (let y = 594; y < 837; y += 3) {
    if (y > 615 && y < 668) continue
    const dx = Math.round(3 * sin(y * 0.44 - t * 2.7) + 2 * sin(y * 0.18 + t * 2.1))
    ctx.drawImage(atlas, 1116, y, 300, 3, 1116 + dx, y, 300, 3)
  }
  for (let i = 0; i < 63; i++) {
    const age = fraction(i * 0.713 + t * (0.13 + (i % 7) * 0.014))
    const upper = i < 12
    const x = upper ? 1350 - 58 * age : 1295 - 99 * age + sin(i * 17) * 85
    const y = upper ? 592 + 23 * age : 666 + 159 * age
    ctx.fillStyle = i % 3 ? '#70b5ee' : '#beeaff'
    ctx.globalAlpha = (upper ? 0.56 : 0.32) * sin(PI * age) ** 2
    ctx.fillRect(Math.round(x), Math.floor(y), 3 + (i % 11), (i % 2) + 1)
  }
  for (let i = 0; i < 19; i++) {
    const age = fraction(t * 0.29 + i / 19)
    const x = 1232 + sin(i * 4.2 + t * 1.4) * 14
    ctx.globalAlpha = 0.4 * sin(PI * age) ** 2
    ctx.fillStyle = i % 3 ? '#ffd384' : '#ff9560'
    ctx.fillRect(Math.round(x) - 5, Math.round(692 + age * 98), 5 + (i % 13), 2)
  }
  ctx.restore()
}

export function paintValley(ctx, atlas, t) {
  ctx.setTransform(1, 0, 0, 1, -665, -116)
  ctx.clearRect(665, 116, 760, 894)
  ctx.drawImage(atlas, 665, 116, 760, 894, 665, 116, 760, 894)
  sky(ctx, atlas, t)
  pine(ctx, atlas, t, 430, 1183, 321, 46, 57)
  pine(ctx, atlas, t, 490, 1138, 369, 34, 42)
  ctx.globalCompositeOperation = 'lighter'
  windows.forEach(([x, y], i) => {
    const intensity = flame(t + i * 11)
    glow(ctx, x, y, i === 2 ? 40 : 22, '#ff9628', intensity * (0.23 + 0.11 * sin(t * 1.6 + i)))
  })
  ctx.globalCompositeOperation = 'source-over'
  river(ctx, atlas, t)
  for (const fall of falls) cascade(ctx, t, fall)
  pine(ctx, atlas, t, 540, 1276, 793, 39, 48)
}

function chain(ctx, x, y, endX, endY, bend) {
  const links = Math.ceil((endY - y) / 5)
  for (let i = 0; i <= links; i++) {
    const f = i / links
    const px = Math.round(x + (endX - x) * f + sin(PI * f) * bend)
    const py = Math.round(y + (endY - y) * f)
    ctx.fillStyle = '#231924'
    ctx.fillRect(px - 3, py - 3, 6, 7)
    ctx.fillStyle = i % 2 ? '#925534' : '#5f4339'
    ctx.fillRect(px - 2, py - 2, i % 2 ? 2 : 4, 4)
  }
}

export function paintPost(ctx, atlas, t) {
  ctx.setTransform(1, 0, 0, 1, -38, -562)
  ctx.clearRect(38, 562, 294, 445)
  ctx.drawImage(atlas, 38, 562, 294, 445, 38, 562, 294, 445)
  const swing = breeze(t)
  const dx = 4 * swing,
    rise = (dx * dx) / 62
  // Two fixed suspension points keep the crossbar level as the chains swing.
  chain(ctx, 173, 661, 176 + dx, 689 - rise, 0.75 * sin(3 * t))
  chain(ctx, 232, 649, 235 + dx, 677 - rise, 0.7 * sin(3 * t - 0.3))
  ctx.save()
  ctx.translate(205 + dx, 680 - rise)
  ctx.rotate(0.012 * breeze(t - 0.25))
  ctx.drawImage(atlas, 32, 260, 109, 159, -53, -12, 109, 159)
  const angle = 0.073 * breeze(t - 0.52) + 0.02 * sin(t * 3.1)
  const lx = 72 + 51 * sin(angle)
  const ly = -4 + 51 * cos(angle)
  chain(ctx, 52, 0, lx, ly, 3 + sin(t * 2.1))
  ctx.translate(lx, ly)
  ctx.rotate(-angle)
  const light = flame(t)
  glow(ctx, 0, 45, 59, '#ffa327', light * 0.46)
  ctx.drawImage(atlas, 156, 260, 49, 85, -25, -4, 49, 85)
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, 0, 45, 27, '#ffac38', light * 0.57)
  ctx.restore()
  glow(ctx, 226, 907, 67, '#ffac39', 0.14 * light)
  for (let i = 0; i < 10; i++) {
    const x = 230 + i * 5
    const y = 909 + sin(i) * 5
    ctx.fillStyle = i % 2 ? '#b9bd55' : '#839642'
    for (let j = 0; j < 4; j++)
      ctx.fillRect(Math.round(x + j * (sin(i) + swing)), Math.round(y - 3 * j), 3, 4)
  }
}
