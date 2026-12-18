import CharacterSprite from '../village/CharacterSprite'
import { regulars } from '../../world/arcadeLife'
import IndoorActors from '../village/IndoorActors'
import { RoomSigns } from '../village/RoomSigns'
import { stations } from '../../world/arcade'
import './ArcadeScene.css'

const lamps = [
  [178, 166],
  [322, 349],
  [522, 152],
  [1157, 154],
  [1445, 260],
  [1359, 365],
  [396, 546],
  [221, 651],
  [657, 728],
  [1015, 726],
  [149, 475],
]
const foliage = [
  [78, 156],
  [475, 292],
  [1228, 130],
  [1485, 103],
  [1186, 233],
  [1570, 390],
  [551, 619],
  [1192, 686],
  [1557, 679],
]
export default function ArcadeScene() {
  return (
    <div className="academy-scene arcade-room">
      <img
        className="academy-room"
        alt="A timber tavern with a long bar counter, a hearth, a pool table and two red sofas"
        src="/tavern.webp"
        draggable="false"
      />
      <div className="academy-decor" aria-hidden="true">
        <span className="academy-flame" />
        {lamps.map(([left, top], i) => (
          <span
            className="lamp-light"
            key={left}
            style={{ left, top, animationDelay: -i * 0.31 + 's' }}
          />
        ))}
        {foliage.map(([left, top], i) => (
          <span
            className="academy-leaf"
            key={left}
            style={{
              left,
              top,
              backgroundPosition: -left + 'px ' + -top + 'px',
              animationDelay: -i * 0.57 + 's',
            }}
          />
        ))}
        {[576, 1030].map((left) => (
          <span
            key={left}
            className="arc-flag"
            style={{ left, backgroundPosition: -left + 'px -78px' }}
          />
        ))}
        {[692, 986, 1310].map((left) => (
          <span
            key={left}
            className="moon-glow"
            style={{ left, animationDelay: -left * 0.03 + 's' }}
          />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <span
            className="arcane-spark"
            key={i}
            style={{
              left: i < 6 ? 111 + i * 13 : 156 + ((i * 319) % 1360),
              top: i < 6 ? 481 : 160 + ((i * 73) % 532),
              animationDelay: -0.74 * i + 's',
            }}
          />
        ))}
        <span className="desk-host" data-stop="bartender" style={{ left: 798, top: 244 }}>
          <CharacterSprite id="scout" />
        </span>
        <span data-stop="bartender" style={{ left: 488, top: 325, width: 650, height: 119 }} />
        <span className="pool-cue" />
        {['#f14d48', '#fce236', '#b43cef', '#fc7629', '#4fdcff', '#fff9dd'].map((background, i) => (
          <span
            className={'pool-ball ball-' + i}
            key={i}
            style={{
              background,
              left: [1259, 1283, 1333, 1412, 1341, 1380][i],
              top: [514, 531, 523, 531, 552, 553][i],
            }}
          />
        ))}
        <span className="arc-bowl" />
        <span
          className="arc-front"
          data-stop="games"
          style={{
            left: 1221,
            top: 493,
            width: 265,
            height: 130,
            zIndex: 496,
            backgroundPosition: '-1221px -493px',
          }}
        />
      </div>
      <RoomSigns stations={stations} />
      <IndoorActors people={regulars} />
    </div>
  )
}
