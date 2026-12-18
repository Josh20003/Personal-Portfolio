// Native cursor images follow the pointer even if the next game frame is late.
function compass(name, gem, fallback, shape = 'M16 12l4 4-4 4-4-4Z') {
  const gold = name === 'disabled' ? '#96a0ae' : name === 'default' ? '#ffd474' : '#fff4ac'
  const ink = '#0a1630'
  const points = [0, 90, 180, 270]
    .map(
      (angle) =>
        '<path transform="rotate(' +
        angle +
        ' 16 16)" d="M16 1l3 6-3 4-3-4Z" fill="' +
        gold +
        '" stroke="' +
        ink +
        '" stroke-width="1.6"/>',
    )
    .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
    '<circle cx="16" cy="16" r="9" fill="none" stroke="' +
    ink +
    '" stroke-width="3.5"/>' +
    '<circle cx="16" cy="16" r="9" fill="none" stroke="' +
    gold +
    '" stroke-width="1.4"/>' +
    points +
    '<path d="' +
    shape +
    '" fill="' +
    gem +
    '" stroke="' +
    ink +
    '" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  return [
    '--aim-' + name,
    'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 16 16, ' + fallback,
  ]
}
export const pointers = Object.fromEntries([
  compass('default', '#6ad7ff', 'crosshair'),
  compass('link', '#fff8ba', 'pointer', 'M16 10l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z'),
  compass('house', '#ffce58', 'pointer', 'M10 16l6-6 6 6h-2v5h-3v-4h-2v4h-3v-5Z'),
  compass('speech', '#92eaff', 'pointer', 'M10 11h12v9h-6l-4 3v-3h-2Z'),
  compass('friend', '#ff91a2', 'pointer', 'M10 15v-2l2-2h2l2 2 2-2h2l2 2v2l-6 6Z'),
  compass('disabled', '#a4adc0', 'not-allowed', 'M11 19l8-8 2 2-8 8Z'),
  compass('drag', '#99efff', 'grabbing', 'M12 12h8v8h-8Z'),
])
