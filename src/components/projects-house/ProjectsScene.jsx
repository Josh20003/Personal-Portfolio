import { memo } from 'react'
import { projects } from '../../data/projects'
import { stations, team, stages } from '../../world/projectsHouse'
import { RoomSigns } from '../village/RoomSigns'
import Icon from '../Icon'
import CharacterSprite from '../village/CharacterSprite'
import IndoorActors from '../village/IndoorActors'
import './ProjectsScene.css'

const lamps = [
  [539, 165],
  [1132, 165],
  [558, 330],
  [282, 491],
  [596, 491],
  [1107, 490],
  [1482, 490],
  [518, 674],
  [199, 493],
  [1516, 688],
  [190, 343],
]
const leaves = [
  [76, 192],
  [268, 333],
  [352, 128],
  [597, 74],
  [656, 66],
  [1011, 78],
  [1041, 115],
  [1289, 140],
  [1558, 162],
  [1242, 328],
  [82, 487],
  [1101, 642],
  [1551, 524],
]
const symbols = [
  ['code', 40, 48],
  ['game', 290, 48],
  ['phone', 21, 129],
  ['database', 311, 129],
]
const pieces = [
  // Paint the actual front of each exhibit over visitors passing behind it.
  [268, 453, 340, 170, 496],
  [1094, 453, 404, 155, 493],
  [1158, 635, 309, 168, 658],
  [412, 676, 217, 82, 681],
  [734, 476, 205, 121, 493],
]
function slice(left, top, width, height, zIndex) {
  return { left, top, width, height, zIndex, backgroundPosition: -left + 'px ' + -top + 'px' }
}
function Decor() {
  return (
    <div className="academy-decor" aria-hidden="true">
      <span className="academy-flame" />
      {lamps.map(([left, top], i) => (
        <span
          className="lamp-light"
          key={left}
          style={{ left, top, animationDelay: -i * 0.31 + 's' }}
        />
      ))}
      {leaves.map(([left, top], i) => (
        <span
          key={left}
          className="academy-leaf"
          style={{ ...slice(left, top), animationDelay: -i * 0.7 + 's' }}
        />
      ))}
      {[
        [285, 142, 59, 100],
        [784, 68, 115, 159],
        [1443, 134, 53, 66],
      ].map((p) => (
        <span className="arc-flag" style={slice(...p)} key={p[0]} />
      ))}
      {pieces.map((p, i) => (
        <span
          data-exhibit={['featured', 'stack', 'log'][i]}
          className="workshop-front"
          style={slice(...p)}
          key={p[0]}
        />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <span
          className="arcane-spark"
          key={i}
          style={{
            left: i < 6 ? 165 + i * 10 : 128 + ((i * 319) % 1400),
            top: i < 6 ? 359 : 147 + ((i * 79) % 585),
            animationDelay: -i * 0.73 + 's',
          }}
        />
      ))}
      <span className="desk-host">
        <CharacterSprite id="guard" />
      </span>
      <span className="arc-bowl" />
    </div>
  )
}

function ProjectGallery() {
  return (
    <span className="projection" data-stop="gallery" aria-hidden="true">
      <span className="projection-light" />
      <span className="projection-rays" />
      <span className="projection-rings">
        <i />
        <i />
      </span>
      {Array.from({ length: 15 }, (_, i) => (
        <span
          className="arcane-spark"
          key={i}
          style={{
            left: 94 + ((i * 61) % 188),
            top: 97 + ((i * 37) % 140),
            animationDelay: -i * 0.52 + 's',
          }}
        />
      ))}
      {symbols.map(([icon, left, top], i) => (
        <span
          key={icon}
          className="project-symbol"
          style={{
            left,
            top,
            animationDelay: -i * 0.87 + 's',
            transform: 'skewY(' + (i % 2 ? -14 : 14) + 'deg)',
          }}
        >
          <Icon name={icon} size={44} />
        </span>
      ))}
      <span className="project-window">
        <i />
        <i />
        <i />
        <i />
        <i />
        <span className="projection-thumbs" style={{ '--cycle': projects.length * 4 + 's' }}>
          {projects.map((p, i) => (
            <img alt="" key={p.id} src={p.image} style={{ animationDelay: i * 4 + 's' }} />
          ))}
        </span>
      </span>
    </span>
  )
}

function Displays() {
  return (
    <>
      <span className="project-miniatures" data-exhibit="featured" aria-hidden="true">
        {projects.slice(0, 3).map((p) => (
          <b key={p.id}>
            <img src={p.image} alt="" />
            {p.title}
            <i />
          </b>
        ))}
      </span>
      <span
        data-exhibit="details"
        style={{ left: 1234, top: 238, width: 306, height: 120 }}
        aria-hidden="true"
      />
      <span className="project-editor" data-exhibit="details" aria-hidden="true">
        <span>
          {Array.from({ length: 16 }, (_, i) => (
            <i style={{ width: 38 + (i % 8) * 7 + '%' }} key={i} />
          ))}
        </span>
      </span>
      <span className="project-panel-tech" data-exhibit="stack" aria-hidden="true">
        <Icon name="atom" size={49} />
        <b>JS</b>
        <Icon name="database" size={44} />
        <b>TS</b>
        <Icon name="phone" size={43} />
        <i />
      </span>
      <span className="project-process" data-exhibit="log" aria-hidden="true">
        {stages.map((s, i) => (
          <b key={s} style={{ animationDelay: -i * 0.95 + 's' }}>
            {s}
          </b>
        ))}
      </span>
      <span className="research-desk" data-stop="library" aria-hidden="true" />
    </>
  )
}

export default memo(function ProjectsScene() {
  return (
    <div className="academy-scene projects-room">
      <img
        className="academy-room"
        alt="A workshop with a golden projection table, a fireside library and a programmer’s desk"
        draggable="false"
        src="/projects-room.webp"
      />
      <Decor />
      <RoomSigns stations={stations} />
      <ProjectGallery />
      <Displays />
      <IndoorActors people={team} />
    </div>
  )
})
