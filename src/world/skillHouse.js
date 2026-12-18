import { createFloor, within } from './floor.js'
import { distance } from '../utils/route.js'

// Coordinates in the 1672 × 941 scene are foot pivots, like the village roads.
// The margins account for the player's feet, not the full height of the sprite.
export const room = { width: 1672, height: 941 }
export const entrance = { x: 853, y: 797 }
export const stations = [
  {
    id: 'tree',
    section: 'skills',
    name: 'Skill Tree',
    action: 'Open skill tree',
    icon: 'network',
    sign: [854, 291],
    reach: [854, 529, 235, 165],
    point: { x: 854, y: 655 },
  },
  {
    id: 'learned',
    name: 'Learned Skills',
    action: 'View learned skills',
    icon: 'book',
    sign: [462, 458],
    reach: [463, 589, 247, 132],
    point: { x: 460, y: 690 },
  },
  {
    id: 'practice',
    name: 'Skill Practice',
    action: 'Enter training',
    icon: 'target',
    sign: [1298, 252],
    reach: [1324, 383, 235, 108],
    point: { x: 1325, y: 432 },
  },
  {
    id: 'badges',
    name: 'Badges & Titles',
    action: 'View achievements',
    icon: 'trophy',
    sign: [1276, 465],
    reach: [1275, 592, 245, 127],
    point: { x: 1250, y: 686 },
  },
  {
    id: 'mentor',
    name: 'Mentor',
    dialogue: true,
    icon: 'user',
    sign: [495, 219],
    reach: [494, 378, 189, 97],
    point: { x: 498, y: 444 },
  },
  {
    id: 'research',
    name: 'Research Journal',
    action: 'Open research journal',
    icon: 'search',
    sign: [1476, 614],
    reach: [1392, 747, 210, 95],
    point: { x: 1227, y: 760 },
  },
  {
    id: 'exit',
    name: 'Entrance',
    action: 'Exit skill house',
    icon: 'down',
    sign: [853, 879],
    reach: [853, 869, 99, 101],
    point: entrance,
  },
]
const walls = [
  [0, 0, 608, 330],
  [1060, 0, 1672, 332], // recessed north shelves
  [0, 0, 306, 427],
  [285, 310, 410, 351], // hearth, pot and small shelf
  [0, 517, 133, 673],
  [0, 794, 171, 941],
  [470, 807, 804, 941],
  [905, 807, 1220, 941], // bottom alcoves and doorway
  [1540, 0, 1672, 471],
  [1449, 608, 1672, 674],
  [1486, 468, 1672, 674],
  [1510, 660, 1672, 941],
  [1275, 811, 1540, 941],
]
const furniture = [
  [365, 327, 621, 422], // mentor's counter
  [56, 453, 247, 532],
  [54, 549, 247, 642], // lounge
  [298, 536, 630, 669], // learned skills desk
  [1060, 333, 1185, 409],
  [1444, 327, 1548, 397], // weapon rack and target
  [1099, 547, 1449, 674], // trophy case
  [70, 701, 165, 812],
  [190, 713, 426, 811], // table and occupied chairs
  [513, 735, 739, 816],
  [961, 745, 1200, 818], // south shelves
  [1250, 715, 1535, 814], // research desk
]
const boxes = [...walls, ...furniture]
const round = [
  [853, 535, 137, 88],
  [854, 467, 151, 52], // pedestal and rear supports
  [718, 539, 44, 50],
  [991, 539, 44, 50],
  [1242, 375, 51, 31],
  [1398, 375, 51, 31], // individual dummy bases
  [1283, 801, 48, 39],
  [1496, 649, 49, 46], // potted vine and barrels
]
export function nearbyStation(point) {
  return stations
    .filter((s) => within(point, s.reach))
    .sort((a, b) => distance(point, a.point) - distance(point, b.point))[0]
}

const corners = [
  [347, 361],
  [348, 440],
  [263, 448],
  [266, 656],
  [280, 685],
  [445, 692],
  [488, 792],
  [248, 820],
  [176, 690],
  [176, 825],
  [449, 825],
  [449, 798],
  [643, 690],
  [641, 511],
  [642, 392],
  [640, 311],
  [685, 441],
  [713, 398],
  [1004, 398],
  [1042, 310],
  [665, 591],
  [735, 618],
  [802, 640],
  [907, 640],
  [972, 618],
  [1042, 592],
  [1047, 446],
  [1081, 690],
  [1090, 504],
  [1192, 423],
  [1330, 425],
  [1457, 423],
  [1463, 510],
  [1220, 689],
  [1190, 337],
  [1316, 337],
  [1439, 337],
  [1221, 790],
  [1230, 831],
  [760, 788],
  [944, 787],
  [853, 789],
]
export const { walkable, steerInside, indoorPath } = createFloor(
  boxes,
  round,
  corners,
  (x, y) => x >= 105 && x <= 1587 && y >= 294 && y <= (x > 804 && x < 905 ? 888 : 838),
)
