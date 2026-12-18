import { createFloor, within } from './floor.js'
import { distance } from '../utils/route.js'
import { villagers } from '../data/npcs.js'
import { indoorLife, spot } from './indoorLife.js'

export const stages = ['Design', 'Develop', 'Test', 'Deploy']
export const room = { width: 1672, height: 941 }
export const entrance = { x: 837, y: 715 }
// Signs use the artwork's coordinates. Interactions and collisions use foot positions.
export const stations = [
  {
    id: 'gallery',
    section: 'projects',
    name: 'Project Gallery',
    action: 'Open project gallery',
    icon: 'window',
    sign: [837, 274],
    point: entrance,
    reach: [837, 561, 211, 184],
  },
  {
    id: 'featured',
    name: 'Featured Projects',
    action: 'View featured projects',
    icon: 'star',
    sign: [440, 443],
    point: { x: 452, y: 657 },
    reach: [438, 592, 224, 91],
  },
  {
    id: 'details',
    name: 'Project Details',
    action: 'Inspect project',
    icon: 'book',
    sign: [1386, 225],
    point: { x: 1354, y: 455 },
    reach: [1417, 423, 158, 65],
  },
  {
    id: 'stack',
    name: 'Tech Stack',
    action: 'Explore technologies',
    icon: 'layers',
    sign: [1251, 445],
    point: { x: 1230, y: 630 },
    reach: [1290, 568, 242, 81],
  },
  {
    id: 'log',
    name: 'Build Log',
    action: 'View build log',
    icon: 'terminal',
    sign: [1312, 631],
    point: { x: 989, y: 731 },
    reach: [1102, 732, 158, 85],
  },
  {
    id: 'library',
    name: 'Development Library',
    action: 'Open development library',
    icon: 'book',
    sign: [493, 247],
    point: { x: 485, y: 443 },
    reach: [495, 414, 145, 62],
  },
  {
    id: 'exit',
    name: 'Entrance',
    action: 'Exit Projects House',
    icon: 'down',
    sign: [837, 777],
    point: { x: 837, y: 835 },
    reach: [837, 858, 101, 100],
  },
]
const boxes = [
  [0, 0, 287, 408],
  [280, 0, 385, 384],
  [377, 314, 608, 420],
  [1074, 0, 1208, 394],
  [1320, 315, 1568, 442],
  [1535, 0, 1672, 650],
  [0, 396, 244, 642],
  [255, 497, 617, 633],
  [1080, 494, 1505, 616],
  [401, 682, 641, 770],
  [1017, 680, 1166, 802],
  [1147, 659, 1475, 804],
  [1465, 681, 1650, 835],
  [0, 750, 401, 817],
  [0, 804, 782, 941],
  [893, 804, 1672, 941],
  [666, 787, 721, 822],
  [949, 786, 1009, 835],
]
const round = [
  [837, 563, 149, 90],
  [837, 520, 122, 57],
  [680, 566, 36, 39],
  [995, 565, 36, 40],
  [1255, 376, 40, 29],
  [114, 768, 35, 49],
  [1123, 680, 46, 28],
]
const nodes = [
  [304, 434],
  [367, 442],
  [623, 442],
  [623, 358],
  [645, 485],
  [640, 548],
  [642, 615],
  [647, 655],
  [702, 642],
  [758, 665],
  [835, 670],
  [932, 660],
  [1000, 640],
  [1046, 598],
  [1044, 533],
  [1062, 474],
  [1060, 404],
  [1057, 350],
  [756, 431],
  [923, 431],
  [738, 455],
  [952, 455],
  [1320, 458],
  [1285, 417],
  [1222, 419],
  [1277, 463],
  [1516, 464],
  [1520, 635],
  [1410, 633],
  [1174, 633],
  [1048, 643],
  [1038, 662],
  [982, 671],
  [975, 775],
  [921, 791],
  [839, 781],
  [749, 786],
  [656, 780],
  [386, 779],
  [384, 665],
  [254, 661],
  [179, 680],
  [270, 722],
  [401, 653],
  [1008, 697],
  [870, 798],
  [797, 797],
]
export const { walkable, steerInside, indoorPath } = createFloor(
  boxes,
  round,
  nodes,
  (x, y) => x >= 127 && x <= 1562 && y >= 346 && y <= 880,
)
export function nearbyStation(p, visitors = [], approached) {
  const candidates = [
    ...stations.filter((s) => within(p, s.reach)),
    ...visitors.filter((a) => distance(a.point, p) < 79),
  ]
  // A tapped visitor can be standing immediately beside an exhibit.
  if (candidates.includes(approached)) return approached
  return candidates.sort((a, b) => distance(a.point, p) - distance(b.point, p))[0]
}

// Seated atlas rows follow village order, even when only part of the cast is here.
export const team = ['farmer', 'scout', 'trader'].map((id) => ({
  ...villagers.find((v) => v.id === id),
  ...(id === 'trader' ? { name: 'Developer', pace: 47 } : {}),
  seatIndex: villagers.findIndex((v) => v.id === id) + 1,
}))
const places = [
  spot(382, 713, 'sitting', 'right', [444, 747]),
  spot(658, 720, 'sitting', 'left', [596, 746]),
  spot(1435, 458, 'typing', 'up', [1436, 423]),
  spot(1014, 481, 'watching', 'left'),
  spot(558, 659, 'watching', 'up'),
  spot(1015, 635, 'idle', 'right'),
  spot(746, 699, 'watching', 'up'),
  spot(502, 444, 'idle', 'up'),
  spot(652, 470, 'talking', 'right'),
  spot(741, 461, 'talking', 'left'),
  spot(1314, 634, 'watching', 'up'),
  spot(274, 663, 'idle', 'up'),
]
const lounge = [
  spot(211, 723, 'sleep', 'right', [210, 785]),
  spot(347, 724, 'sleep', 'left', [353, 789]),
]
const snack = spot(297, 665, 'eat', 'down')
const walk = [
  spot(365, 672, 'look', 'right'),
  spot(699, 743, 'sit', 'up'),
  spot(926, 688, 'idle', 'up'),
  spot(645, 542, 'rest', 'down'),
  snack,
]
export const developerDialogue = [
  'Welcome to the workshop. The glowing gallery holds the Quest Journal. Flip a card to read how the project works.',
  'Pick a project on the featured board. My workstation and the build log will remember your choice.',
  'At the Tech Stack display you can trace a tool back to the projects that use it. The librarian has reading links, too.',
]
export function workshopLife() {
  return indoorLife({
    people: team,
    places,
    lounge,
    walk,
    snack,
    indoorPath,
    walkable,
    start: [0, 1, 2],
    wait: [18, 13, 8, 6, 23],
    chatter: [
      'I keep a seat by the fire. The featured board is just behind us.',
      'Try the blue gallery. The little cards turn over when you tap them.',
      developerDialogue[0],
    ],
    chase: [places[6], places[10]],
    developer: 'trader',
    tour: [places[3], places[6], places[4], places[7], places[2]],
  })
}
