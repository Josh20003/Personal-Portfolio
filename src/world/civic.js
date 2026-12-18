import { createFloor, within } from './floor.js'
import { distance } from '../utils/route.js'
import { villagers } from '../data/npcs.js'
import { indoorLife, spot } from './indoorLife.js'

const floor = createFloor(
  [
    [0, 0, 330, 627],
    [0, 652, 471, 820],
    [1200, 650, 1672, 820],
    [1380, 390, 1672, 590],
    [0, 810, 780, 941],
    [896, 810, 1672, 941],
  ],
  [],
  [
    [350, 640],
    [480, 640],
    [480, 785],
    [1190, 640],
    [1190, 790],
    [1363, 605],
    [802, 795],
    [870, 795],
  ],
  (x, y) => x >= 120 && x <= 1550 && y >= 463 && y <= 865,
)
export const people = [villagers[1], villagers[3]]
const places = [
  spot(485, 730, 'sitting', 'left', [398, 760]),
  spot(1185, 730, 'sitting', 'right', [1276, 759]),
  spot(477, 505, 'watching', 'up'),
  spot(1023, 534, 'idle', 'up'),
  spot(876, 654, 'talking', 'right'),
  spot(974, 654, 'talking', 'left'),
]
const snack = spot(364, 545, 'eat', 'left')
export function civicLife(house) {
  return indoorLife({
    people,
    places,
    walk: [spot(565, 682, 'sit', 'up'), spot(1220, 571, 'idle', 'right'), snack],
    snack,
    lounge: [spot(350, 493, 'sleep', 'left', [180, 469]), spot(383, 609, 'sleep', 'left')],
    ...floor,
    start: [0, 1],
    wait: [7, 11, 9, 23],
    chase: [places[3], places[2]],
    chatter:
      house === 'contact'
        ? [
            'The guild keeps Josh’s email, LinkedIn and GitHub at the message board.',
            'You can draft a letter at the desk and send it from your own email app.',
          ]
        : [
            'The great book holds Josh’s developer profile.',
            'I like tracing a project back to its tools. Look for the Quest Journal under the red roof.',
          ],
  })
}
function roomLayout(contact) {
  const stations = [
    {
      id: contact ? 'mail' : 'biography',
      section: contact ? 'contact' : 'about',
      name: contact ? 'Write a letter' : 'Character profile',
      icon: contact ? 'mail' : 'book',
      action: contact ? 'Write a letter' : 'Read profile',
      sign: [879, 236],
      point: { x: 836, y: 495 },
      reach: [836, 495, 125, 73],
    },
    {
      id: 'reception',
      name: contact ? 'Guild clerk' : 'Librarian',
      icon: 'user',
      dialogue: true,
      sign: [538, 194],
      point: { x: 592, y: 491 },
      reach: [592, 491, 97, 73],
    },
    ...(contact
      ? [
          {
            id: 'notice',
            name: 'Message board',
            icon: 'mail',
            action: 'Read messages',
            sign: [1370, 268],
            point: { x: 1311, y: 510 },
            reach: [1311, 510, 102, 95],
          },
        ]
      : [
          {
            id: 'memories',
            name: 'Browse memory books',
            icon: 'book',
            approach: true,
            sign: [1213, 301],
            point: { x: 1213, y: 465 },
            reach: [1213, 465, 85, 62],
          },
        ]),
    {
      id: 'exit',
      name: 'Entrance',
      icon: 'down',
      action: 'Return to village',
      sign: [838, 846],
      point: { x: 838, y: 821 },
      reach: [838, 840, 78, 75],
    },
  ]
  return {
    ...floor,
    room: { width: 1672, height: 941 },
    entrance: { x: 837, y: 729 },
    stations,
    nearbyStation(point, visitors = [], target) {
      const candidates = [
        ...stations.filter((s) => within(point, s.reach)),
        ...visitors.filter((v) => distance(v.point, point) < 87),
      ]
      return candidates.includes(target)
        ? target
        : candidates.sort((a, b) => distance(a.point, point) - distance(b.point, point))[0]
    },
  }
}
export const civic = { about: roomLayout(false), contact: roomLayout(true) }
