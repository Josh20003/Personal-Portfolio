const paths = {
  wheat:
    'M3 21 18 6M7 17Q1 14 4 9q5 2 3 8ZM7 17q5-2 8 3-5 3-8-3ZM12 12Q6 9 9 4q5 2 3 8ZM12 12q5-2 8 3-5 3-8-3ZM16 8q-1-6 6-6 0 7-6 6Z',
  bag: 'M4 10h16v11H4zM7 10V7a5 5 0 0 1 10 0v3M4 14h16M10 14v3h4v-3',
  sword: 'M3 21l5-5m-3-3 6 6m-3-6 9-10 4-1-1 5-9 9',
  mug: 'M4 7h13v13H4zM17 9h3q2 0 2 2v4q0 2-2 2h-3M8 11v5m5-5v5M4 7a2 2 0 0 1 1-4h3q2-3 5 0h3a2 2 0 0 1 1 4',
  star: 'm12 2 3 6.5 7 .9-5.2 5 1.4 7.1-6.2-3.4-6.2 3.4 1.4-7.1-5.2-5 7-.9Z',
  trophy: 'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-4 1h8',
  target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 9-9m-4 1v3h3',
  turn: 'm9 4 8 8-8 8-3-3 5-5-5-5z',
  search: 'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM14 15l6 6',
  down: 'm5 9 7 7 7-7',
  flip: 'M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 4h4a2 2 0 0 1 2 2v2m0 8v2a2 2 0 0 1-2 2h-4M12 2v4m0 12v4M7 12h12m-3-3 3 3-3 3',
  heart: 'M12 21 3 12C-3 5 7-1 12 6c5-7 15-1 9 6z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  database: 'M3 6a9 4 0 1 1 18 0 9 4 0 1 1-18 0ZM3 6v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  atom: 'M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0ZM23 12a11 4 0 1 1-22 0 11 4 0 1 1 22 0ZM17.5 21.5a11 4 60 1 1-11-19 11 4 60 1 1 11 19ZM6.5 21.5a11 4 120 1 1 11-19 11 4 120 1 1-11 19Z',
  branch: 'M7 3a2 2 0 1 0 .1 0M7 17a2 2 0 1 0 .1 0M17 5a2 2 0 1 0 .1 0M7 7v10M17 9q0 5-5 5H7',
  exchange: 'M3 7h18l-5-5m5 15H3l5 5',
  network: 'M9 2h6v6H9ZM2 16h6v6H2ZM16 16h6v6h-6zM12 8v4m-7 4v-4h14v4',
  layers: 'm2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7Z',
  brush: 'm9 12 9-10 4 4-10 9M3 16q6-7 9 0 1 6-10 6 3-3 1-6Z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 16l2-6 6-2-2 6Z',
  pause: 'M8 5v14M16 5v14',
  bench: 'M4 5h16v5H4zM2 13h20v3H2zM5 16v4M19 16v4M6 10v3M18 10v3',
  play: 'M6 4l13 8-13 8Z',
  zoom: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6M6 10h8M10 6v8',
  shrink: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6M6 10h8',
  minus: 'M5 12h14',
  reset: 'M4 11a8 8 0 1 1 3 8M4 4v7h7',
  terminal: 'M4 5l7 7-7 7m9-1h7',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  mail: 'M2 5h20v14H2zM2 6l10 8L22 6',
  pin: 'M12 22 5 12a8 8 0 1 1 14 0ZM15 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  send: 'M2 11 22 2l-6 20-5-8-9-3ZM11 14 22 2',
  message: 'M3 4H21V17H11L6 21V17H3ZM7 10h.1m4.9 0h.1m4.9 0h.1',
  linkedin: 'M2 2h20v20H2zM7 10v7m0-10h.1M11 17v-7m0 3a3 3 0 0 1 6 0v4',
  shield: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM12 6v11',
  cloud: 'M6 19a5 5 0 0 1-.8-9.94A7 7 0 0 1 18.8 10 4.5 4.5 0 0 1 18 19Z',
  paw: 'M6 13q3-5 6-5t6 5l2 4q1 5-4 4l-4-1-4 1q-5 1-4-4zM3 6a1.7 2.4 0 1 0 .1 0M9 2a1.7 2.4 0 1 0 .1 0M15 2a1.7 2.4 0 1 0 .1 0M21 6a1.7 2.4 0 1 0 .1 0',
  book: 'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15',
  game: 'M7 6h10q3 0 4 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 4-5ZM6 11h4m-2-2v4m7-1h.3m2-2h.3',
  case: 'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3',
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
  mouse: 'M5 3l15 10-7 1 4 6-3 2-4-7-5 5z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  up: 'M12 20V4m-7 7 7-7 7 7',
  copy: 'M8 8h12v13H8zM4 16V3h12',
  code: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
  window: 'M2 4h20v16H2zM2 9h20M6 6.5h.1m3 0h.1',
  phone: 'M6 2h12v20H6zM11 18h2',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM7 6h1m-1 11h1',
  check: 'M3 13l6 6L21 5',
  plus: 'M5 12h14M12 5v14',
  github:
    'M8 21v-3c-4 1-4-2-6-2m14 5v-4q0-1-1-2c4-.5 6-2 6-6q0-2-2-4l.2-3-4 1.5q-3-1-6 0L5 2l.2 3Q3 7 3 9q0 5 6 6-1 1-1 3',
  music: 'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  external: 'M14 3h7v7M21 3 10 14M9 5H3v16h16v-6',
}
export default function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
