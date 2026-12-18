import { createFloor, within } from './floor.js'
import { distance } from '../utils/route.js'
export const room = { width: 1672, height: 941 }
export const entrance = { x: 840, y: 706 }
export const machines = [
  ['snake', 'Snake Dungeon'],
  ['fetch', 'Georgy’s Fetch Run'],
  ['snack', 'Alex’s Snack Hunt'],
  ['runes', 'Rune Memory'],
].map(([id, name]) => ({ id, game: id, name, icon: 'game' }))
export const stations = [
  {
    id: 'bartender',
    name: 'Bartender',
    icon: 'mug',
    dialogue: true,
    sign: [831, 175],
    point: { x: 831, y: 488 },
    reach: [831, 490, 198, 76],
  },
  {
    id: 'games',
    name: 'Games table',
    icon: 'game',
    action: 'Choose a game',
    sign: [1362, 467],
    point: { x: 1354, y: 661 },
    reach: [1354, 659, 140, 40],
  },
  {
    id: 'scores',
    name: 'High scores & achievements',
    action: 'Check scores',
    icon: 'trophy',
    sign: [414, 380],
    point: { x: 406, y: 501 },
    reach: [395, 495, 130, 49],
  },
  {
    id: 'stool',
    name: 'Fireside stool',
    action: 'Sit by the fire',
    icon: 'sun',
    sign: [184, 608],
    point: { x: 241, y: 630 },
    reach: [240, 621, 34, 55],
  },
  {
    id: 'exit',
    name: 'Entrance',
    action: 'Exit tavern',
    icon: 'down',
    sign: [840, 838],
    point: { x: 840, y: 809 },
    reach: [840, 830, 108, 85],
  },
]
const boxes = [
  [438, 0, 1175, 457],
  [0, 0, 253, 557],
  [233, 0, 517, 475],
  [280, 390, 358, 495],
  [1191, 0, 1672, 364],
  [1281, 337, 1458, 438],
  [1447, 309, 1672, 452],
  [270, 534, 513, 647],
  [0, 653, 334, 800],
  [144, 586, 222, 649],
  [529, 551, 623, 698],
  [1201, 489, 1506, 642],
  [1278, 700, 1486, 800],
  [1501, 692, 1672, 832],
  [0, 719, 766, 941],
  [918, 719, 1255, 941],
  [907, 782, 1672, 941],
  [0, 782, 776, 941],
]
const round = [
  [1080, 631, 48, 45],
  [1224, 747, 52, 58],
]
const nodes = [
  [263, 516],
  [370, 513],
  [532, 498],
  [535, 472],
  [1149, 459],
  [1183, 386],
  [1264, 456],
  [1521, 472],
  [1533, 657],
  [1183, 652],
  [1190, 475],
  [1119, 585],
  [1137, 637],
  [1143, 679],
  [1080, 686],
  [1019, 670],
  [1017, 587],
  [258, 573],
  [240, 649],
  [347, 658],
  [349, 701],
  [520, 659],
  [645, 709],
  [645, 543],
  [803, 703],
  [875, 703],
  [840, 779],
  [1269, 678],
  [1493, 678],
  [1493, 743],
  [1268, 753],
]
export const { walkable, steerInside, indoorPath } = createFloor(
  boxes,
  round,
  nodes,
  (x, y) => x >= 117 && x <= 1570 && y >= 384 && y <= 875,
)
export function nearbyStation(p, visitors = [], approached) {
  if (approached?.visitor && distance(p, approached.point) < 87) return approached
  const fixed = stations
    .filter((s) => within(p, s.reach))
    .sort((a, b) => distance(p, a.point) - distance(p, b.point))[0]
  return (
    fixed ??
    visitors
      .filter((a) => distance(a.point, p) < 87)
      .sort((a, b) => distance(a.point, p) - distance(b.point, p))[0]
  )
}
