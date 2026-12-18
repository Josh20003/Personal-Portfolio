import { clips } from '../../data/dogs'
import { stations } from '../../world/skillHouse'
import CharacterSprite from '../village/CharacterSprite'
import { RoomSigns } from '../village/RoomSigns'

// Foreground silhouettes use the room atlas and share the actor's depth axis.
// Only the parts above the solid footprint need to occlude a passing sprite.
const props = [
  ['tree', 744, 324, 221, 231, 513, 'ellipse(49% 46% at 50% 46%)'],
  ['tree', 741, 490, 226, 123, 508, 'ellipse(50% 50% at 50% 50%)'],
  ...[696, 971].map((x) => [
    'tree',
    x,
    453,
    43,
    116,
    566,
    'polygon(50% 0,88% 24%,85% 42%,100% 47%,100% 100%,0 100%,0 47%,15% 42%,12% 24%)',
  ]),
  [
    'learned',
    316,
    475,
    296,
    182,
    650,
    'polygon(11% 0,89% 0,89% 18%,93% 13%,97% 13%,100% 35%,100% 100%,0 100%,0 35%,4% 13%,8% 13%,11% 18%)',
  ],
  [
    'badges',
    1119,
    498,
    311,
    165,
    655,
    'polygon(11% 0,89% 0,89% 19%,95% 9%,100% 23%,100% 100%,0 100%,0 23%,5% 8%,11% 18%)',
  ],
  ...[1208, 1364].map((x) => [
    'practice',
    x,
    294,
    68,
    97,
    390,
    'polygon(21% 11%,31% 2%,70% 2%,80% 11%,80% 42%,100% 42%,100% 56%,71% 56%,65% 78%,90% 100%,10% 100%,35% 77%,27% 56%,0 56%,0 42%,21% 42%)',
  ]),
  [
    'practice',
    1080,
    258,
    84,
    139,
    393,
    'polygon(2% 22%,30% 22%,30% 14%,51% 14%,55% 0,67% 0,72% 23%,99% 23%,99% 100%,1% 100%)',
  ],
  [
    'research',
    1271,
    687,
    243,
    116,
    803,
    'polygon(0 12%,6% 12%,6% 0,20% 0,20% 12%,100% 12%,100% 100%,0 100%)',
  ],
  ['research', 1452, 656, 47, 60, 795, 'ellipse(48% 44% at 50% 45%)'],
  [
    null,
    532,
    690,
    200,
    108,
    795,
    'polygon(0 32%,10% 10%,25% 24%,45% 18%,55% 26%,73% 0,95% 12%,100% 50%,92% 100%,0 100%)',
  ],
  [null, 984, 694, 197, 106, 796, 'polygon(0 43%,20% 43%,27% 0,86% 6%,100% 32%,100% 100%,0 100%)'],
  [null, 207, 703, 199, 98, 788, 'inset(6% 0 0 0)'],
]
const lights = [
  [517, 131],
  [1176, 132],
  [558, 333],
  [335, 522],
  [592, 522],
  [1136, 535],
  [1413, 535],
  [308, 707],
  [1571, 366],
]
const leaves = [
  [728, 68],
  [965, 65],
  [1560, 156],
  [84, 143],
  [683, 722],
  [1580, 429],
  [98, 565],
  [1138, 725],
]
const glints = [
  [718, 478],
  [991, 478],
  [746, 381],
  [960, 381],
  [748, 333],
  [959, 333],
  [1476, 681],
]

function Scholars() {
  return (
    <>
      <span className="scholar writing">
        <CharacterSprite id="guard" />
        <span className="quill" />
      </span>
      <span className="scholar reading">
        <CharacterSprite id="farmer" />
      </span>
      <span className="scholar scribe">
        <CharacterSprite id="trader" />
      </span>
    </>
  )
}

export default function AcademyScene({ dogs, mentor }) {
  return (
    <div className="academy-scene">
      <img
        className="academy-room"
        alt="A firelit academy with oak bookshelves, study desks and a blue crystal at its center."
        src="/skill-house.webp"
        draggable="false"
        width="1672"
        height="941"
      />
      <div aria-hidden="true" className="academy-decor">
        <span data-exhibit="practice" style={{ left: 1164, top: 284, width: 315, height: 135 }} />
        <span data-exhibit="research" style={{ left: 1433, top: 640, width: 85, height: 97 }} />
        {props.map(([id, left, top, width, height, zIndex, clipPath]) => (
          <span
            key={left}
            data-stop={id === 'tree' ? id : undefined}
            data-exhibit={id !== 'tree' ? id : undefined}
            className="academy-prop"
            style={{
              left,
              top,
              width,
              height,
              zIndex,
              clipPath,
              backgroundPosition: -left + 'px ' + -top + 'px',
            }}
          />
        ))}
        <span className="altar-stone" data-stop="tree" />
        <span className="academy-flame" />
        <span className={'elder ' + (mentor ? 'talking' : '')} data-stop="mentor" />
        <Scholars />
        {dogs && (
          <span
            className="couch-pet"
            style={{
              '--row': ((clips.indexOf('sleep') * 4 + 3) * 100) / (clips.length * 4 - 1) + '%',
            }}
          >
            <CharacterSprite id="alex" />
          </span>
        )}
        {lights.map(([left, top], i) => (
          <span
            key={left}
            className="lamp-light"
            style={{ left, top, animationDelay: -i * 0.35 + 's' }}
          />
        ))}
        {leaves.map(([left, top], i) => (
          <span
            key={left}
            className="academy-leaf"
            style={{
              left,
              top,
              backgroundPosition: 18 - left + 'px ' + (14 - top) + 'px',
              animationDelay: -i * 0.67 + 's',
            }}
          />
        ))}
        {glints.map(([left, top], i) => (
          <span
            key={left}
            className="crystal-glint"
            style={{ left, top, animationDelay: -i * 0.55 + 's' }}
          />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <span
            key={i}
            className="arcane-spark"
            style={{
              left: 746 + ((i * 83) % 215),
              top: 457 + ((i * 73) % 103),
              animationDelay: -i * 0.36 + 's',
            }}
          />
        ))}
      </div>
      <RoomSigns stations={stations} />
      <span className="waymark" hidden />
      <div className="actor student-player">
        <CharacterSprite id="josh" />
      </div>
    </div>
  )
}
