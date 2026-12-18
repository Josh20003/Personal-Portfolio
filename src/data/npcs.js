export const villagers = [
  {
    id: 'farmer',
    name: 'Pip',
    role: 'Farmer',
    pace: 43,
    stops: ['farm'],
    lines: [
      'Morning! The wheat is looking good today.',
      'Could you help me gather some hay? Follow the stone bridge east to the windmill.',
    ],
  },
  {
    id: 'guard',
    name: 'Bryn',
    role: 'Bridge guard',
    pace: 54,
    stops: ['grove', 'stoneEast', 'eastGate', 'northEast', 'eastGate', 'contactBench'],
    lines: [
      'The stone bridge leads to the windmill. I keep watch while the grain carts cross.',
      'Want to see how this place works? Visit the blue house for the skill tree.',
    ],
  },
  {
    id: 'trader',
    name: 'Nico',
    role: 'Merchant',
    pace: 0,
    station: { x: 1013, y: 412, approach: 'market', radius: 72 },
    lines: [
      'Welcome! Fresh bread, river mint, and a notebook full of recipes.',
      'Looking for something delicious today?',
      'I count my stock at sundown. You can find an inventory tracker in the red house.',
    ],
  },
  {
    id: 'scout',
    name: 'Rin',
    role: 'Adventurer',
    pace: 62,
    stops: ['westGate', 'ridge', 'bench', 'junction', 'fountainWest', 'westBench'],
    nightStops: ['camp', 'arcade', 'lane'],
    lines: [
      'I’ve been trying to beat my Snake score all afternoon.',
      'Head for the games table inside the tavern. You can steer with the arrow keys.',
    ],
  },
  {
    id: 'local',
    name: 'Ada',
    role: 'Village resident',
    pace: 39,
    stops: [
      'eastBench',
      'square',
      'northEast',
      'projects',
      'bench',
      'contactBench',
      'fountainEast',
    ],
    nightStops: ['fountainEast', 'contact', 'westBench'],
    lines: [
      'Welcome to the village! The red roof marks the quest journal.',
      'Looking for Josh? Try the purple house. You can copy his email there.',
    ],
  },
]
