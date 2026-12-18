import { memo } from 'react'
import './Environment.css'

// Each current runs downstream inside its own stretch of open water. Gaps
// preserve the bridge decks, rocks, banks and lily pads in the terrain.
const currents = [
  'M192 173 Q167 209 201 261 L222 303 Q229 335 322 377 L385 410',
  'M1394 9 Q1329 52 1306 106 T1342 178',
  'M1354 258 Q1281 299 1253 356 T1325 482 L1334 529',
  'M1332 651 Q1373 742 1286 812 T1095 936',
  'M701 607 Q742 629 785 606',
]
const pools = [
  [168, 221],
  [249, 201],
  [196, 247],
  [236, 319],
  [309, 426],
  [390, 403],
  [1335, 154],
  [1350, 270],
  [1245, 369],
  [1287, 462],
  [1334, 681],
  [1314, 756],
  [1281, 835],
  [1178, 885],
  [748, 610],
  [715, 613],
  [776, 612],
]
const waterfalls = [
  [190, 1, 69, 80],
  [174, 92, 104, 80],
  [1324, 194, 54, 58],
  [1346, 32, 34, 39],
  [708, 577, 5, 33],
  [737, 535, 12, 12],
  [774, 578, 5, 32],
  [741, 583, 6, 29],
]
const foliage = [
  [338, 299],
  [538, 445],
  [52, 347],
  [382, 834],
  [540, 839],
  [445, 797],
  [1166, 399],
  [1205, 231],
  [1430, 134],
  [1641, 489],
  [1078, 840],
  [1384, 757],
  [944, 554],
  [623, 241],
  [313, 85],
  [768, 87],
  [826, 211],
  [594, 50],
  [321, 207],
  [1138, 810],
]
const flowers = [
  [307, 322],
  [520, 588],
  [454, 817],
  [835, 866],
  [683, 649],
  [874, 543],
  [629, 485],
  [1461, 290],
  [1158, 726],
  [1228, 431],
]
const lamps = [
  [411, 301],
  [606, 110],
  [723, 111],
  [1110, 298],
  [835, 474],
  [1234, 552],
  [1449, 554],
  [893, 664],
  [687, 766],
  [814, 766],
  [685, 850],
  [825, 850],
  [189, 468],
  [301, 644],
  [407, 641],
  [479, 240],
  [1074, 245],
  [750, 398],
  [1103, 657],
  [357, 661],
]
function Water() {
  return (
    <>
      {currents.map((d, i) => (
        <g key={i}>
          {[-6, 0, 6].map((x, j) => (
            <path
              key={x}
              className={'current flow-' + j}
              transform={'translate(' + x + ' 0)'}
              d={d}
              style={{ animationDelay: -i - j * 0.73 + 's' }}
            />
          ))}
        </g>
      ))}
      {pools.map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <path
            className="pool"
            style={{ animationDelay: -i * 0.51 + 's' }}
            d="M-8 0h9m1 3h6m-11 2h7"
          />
        </g>
      ))}
      {waterfalls.map(([x, y, width, h]) => (
        <g key={y} transform={'translate(' + x + ' ' + y + ')'}>
          {Array.from({ length: Math.floor(width / 4) }, (_, i) => (
            <path
              key={i}
              className={'cascade flow-' + (i % 3)}
              d={'M' + (i * 4 + 1) + ' 0v' + h}
              style={{ animationDelay: -i * 0.27 + 's' }}
            />
          ))}
          {Array.from({ length: Math.ceil(width / 5) }, (_, i) => (
            <g key={'foam' + i} transform={'translate(' + i * 5 + ' ' + h + ')'}>
              <path
                className="foam"
                d="M-4 1h2v-3h2v-2h3v3h3v4H-4Z"
                style={{ animationDelay: -i * 0.31 + 's' }}
              />
              <rect
                className="spray"
                width="2"
                height="3"
                style={{ animationDelay: -i * 0.25 + 's' }}
              />
            </g>
          ))}
        </g>
      ))}
    </>
  )
}
function Environment() {
  return (
    <div className="environment" aria-hidden="true">
      <svg width="1672" height="941" viewBox="0 0 1672 941" shapeRendering="crispEdges">
        <Water />
        {foliage.map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <g className="canopy" style={{ animationDelay: -i * 0.43 + 's' }}>
              <path fill="#267c28" d="M-8 0h6v4h-6Zm4-4h8v5h-8Zm7 3h6v5H3Z" />
              <path fill="#88c924" d="M-7-2h6v4h-6Zm5-4h5v4h-5ZM4-2h4v4H4Z" />
              <path fill="#d8ed42" d="M-6-3h3v2h-3Zm6-4h3v2H0Z" />
            </g>
          </g>
        ))}
        {[
          [353, 87],
          [365, 81],
          [383, 91],
          [1095, 76],
          [1106, 79],
          [1127, 72],
        ].map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <g className="ivy" style={{ animationDelay: -0.6 * i + 's' }}>
              <path d="M0 0v9h3v12h-2v8" stroke="#285419" strokeWidth="2" fill="none" />
              <path
                d="M0 5h-6v4h6Zm3 5h5v5H3Zm0 7h-6v5h6Zm-2 9h4v6H1Z"
                fill={i % 2 ? '#88b831' : '#4d9932'}
              />
            </g>
          </g>
        ))}
        {flowers.map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <g className="bud" style={{ animationDelay: -i * 0.32 + 's' }}>
              <path d="M0 0v-8m0 6-4-3" stroke="#276a24" strokeWidth="2" />
              <path d="M-3-11h6v6h-6Z" fill={i % 2 ? '#ff93b4' : '#fff8ce'} />
              <path fill="#ef9c20" d="M-1-9h3v3h-3Z" />
            </g>
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={'translate(' + (402 + i * 236) + ' ' + (i % 2 ? 570 : 285) + ')'}>
            <g className="butterfly" style={{ animationDelay: -i * 3 + 's' }}>
              <path
                fill={i % 2 ? '#ffc147' : '#a7eaff'}
                d="M-6-5h5v4h2v-4h5v6H4v3H2V1h-4v3h-2V1h-2Z"
                stroke="#352444"
              />
            </g>
          </g>
        ))}
      </svg>

      {[0, 1, 2, 3].map((i) => (
        <i className="chimney" key={i} style={{ animationDelay: -i * 1.2 + 's' }} />
      ))}
      <i className="flock">
        {' '}
        <i /> <i /> <i />{' '}
      </i>
      <div className="sky-light" />
      <div className="rainfall" />
      <div className="fog" />
      {lamps.map(([left, top], i) => (
        <i className="lantern" key={i} style={{ left, top, animationDelay: -i * 0.24 + 's' }} />
      ))}
      {[
        [553, 195],
        [958, 191],
        [159, 588],
        [512, 584],
        [1280, 606],
        [1374, 603],
      ].map(([left, top]) => (
        <i
          key={left}
          className="pennant"
          style={{ left, top, backgroundPosition: -left + 'px ' + -top + 'px' }}
        />
      ))}
      <img
        className="sails"
        alt=""
        src="/mill-sails.svg"
        width="176"
        height="176"
        draggable="false"
      />
    </div>
  )
}
export default memo(Environment)
