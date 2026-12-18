import { villagers } from '../data/npcs.js'
import { indoorPath, walkable } from './arcade.js'
import { indoorLife, spot } from './indoorLife.js'
const places = [
  spot(255, 604, 'sitting', 'right', [316, 599]),
  spot(521, 601, 'sitting', 'left', [465, 599]),
  spot(1176, 586, 'pool', 'right'),
  spot(1532, 585, 'pool', 'left'),
  spot(1374, 673, 'watching', 'up'),
  spot(1270, 697, 'sitting', 'right', [1326, 757]),
  spot(1494, 693, 'sitting', 'left', [1447, 757]),
  spot(347, 710, 'sitting', 'left', [298, 729]),
  spot(1232, 397, 'resting', 'right'),
  spot(717, 573, 'talking', 'right'),
  spot(807, 573, 'talking', 'left'),
  spot(985, 582, 'watching', 'up'),
  spot(593, 521, 'idle', 'down'),
  spot(1389, 670, 'playing', 'up'),
  spot(690, 487, 'talking', 'up'),
  spot(951, 484, 'talking', 'up'),
]
const lounge = [
  spot(1261, 394, 'sleep', 'right', [1334, 333]),
  spot(1530, 466, 'sleep', 'left', [1538, 371]),
]
const snack = spot(1155, 474, 'eat', 'up')
const walk = [
  spot(1132, 536, 'look', 'left'),
  spot(964, 668, 'sit', 'up'),
  spot(633, 609, 'idle', 'right'),
  spot(430, 512, 'rest', 'down'),
  snack,
]
const start = [0, 2, 3, 1, 5]
// A tavern regular uses the same outfit, while Nico stays at the market.
export const regulars = villagers.map((v) =>
  v.station ? { id: v.id, name: 'Tavern regular', pace: 47 } : v,
)
const chatter = [
  'One more round before I head back to the garden. Try the games table for Snake.',
  'Watch the far pocket! Georgy loves chasing the cue ball.',
  'A tip for Snack Hunt — the hedges have gaps along both edges.',
  'I’ve been training my memory on the games table. Start with four pairs.',
  'Alex sometimes wakes up just to race us across the room.',
]
export function arcadeLife() {
  return indoorLife({
    people: regulars,
    places,
    lounge,
    walk,
    snack,
    indoorPath,
    walkable,
    start,
    wait: [11, 4, 7, 15, 1.5, 6, 22],
    chatter,
    chase: [places[9], places[2]],
  })
}
