// A live edit replaces the actor elements. Recreate their controller with the map.
// @refresh reset
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { goal, reward } from '../data/harvest'
import { dogs } from '../data/dogs'
import Dogs from './village/Dogs'
import Environment from './village/Environment'
import WorldSettings from './village/WorldSettings'
import { read } from '../utils/storage'
import { destinations } from '../data/navigation'
import { villagers } from '../data/npcs'
import { benches, landmarks, points } from '../utils/route'
import { mountWorld } from '../world/controller'
import CharacterSprite from './village/CharacterSprite'
import Dialogue from './village/Dialogue'
import { FoodStall } from './village/Provisions'
import Icon from './Icon'
import SkillHouse from './skill-house/SkillHouse'
import { Compass } from './Compass'
import ArcadeSection from './sections/ArcadeSection'
import './VillageMap.css'
import './village/Farm.css'
import './Frame.css'

const Dungeon = lazy(() => import('./dungeon/Dungeon'))
const interiors = {
  skills: '/skill-house.webp',
  arcade: '/tavern.webp',
  about: '/library.webp',
  contact: '/guild.webp',
  projects: '/projects-room.webp',
}
function prepareHouse(id) {
  if (!interiors[id]) return
  const image = new Image()
  image.src = interiors[id]
}

const effects = {
  ripple: [
    [204, 214],
    [260, 227],
    [332, 408],
    [1247, 395],
    [1326, 698],
    [1284, 821],
    [1269, 309],
    [740, 612],
  ],
  tuft: [
    [524, 452],
    [288, 360],
    [854, 467],
    [422, 786],
    [1387, 367],
    [1576, 699],
  ],
  mote: [
    [427, 253],
    [622, 411],
    [755, 624],
    [1015, 284],
    [1089, 469],
    [351, 473],
    [934, 541],
    [499, 624],
    [831, 389],
  ],
  leaf: [
    [316, 346],
    [444, 564],
    [831, 322],
    [1131, 411],
    [1027, 613],
    [661, 489],
    [614, 173],
  ],
}
function Atmosphere() {
  return (
    <div className="weather" aria-hidden="true">
      {Object.entries(effects).flatMap(([style, locations]) =>
        locations.map(([left, top], i) => (
          <span
            className={style}
            key={style + i}
            style={{ left, top, animationDelay: -i * 1.73 + 's' }}
          />
        )),
      )}
    </div>
  )
}

export default function VillageMap({ onArrive, inside, setInside, feature, setViewport, blocked }) {
  const [menu, setMenu] = useState(null)
  function closeMenu() {
    flushSync(() => setMenu(null))
    viewport.current.focus({ preventScroll: true })
  }
  function leave() {
    flushSync(() => setInside(null))
    engine.current.dismiss()
  }
  function closeFeature() {
    history.replaceState(null, '', '#home')
    flushSync(() => onArrive(null))
    if (!inside) viewport.current.focus({ preventScroll: true })
  }
  const viewport = useRef(null)
  const engine = useRef(null)
  const [dialog, setDialog] = useState(null)
  const [status, setStatus] = useState('')
  const [farm, setFarm] = useState({ quest: -1 })
  const [market, setMarket] = useState({})
  const [received, setReceived] = useState(false)
  const [ambient, setAmbient] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [options, setOptions] = useState(() => ({
    detail: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'still'
      : read('village.detail', 'full'),
    time: read('village.time', 'cycle'),
    weather: read('village.weather', 'sunny'),
    dogsActive: read('village.dogsActive', 'true') !== 'false',
    sprinting: read('village.sprinting', 'false') === 'true',
  }))
  const [zoom, setZoom] = useState(1)
  const initial = useRef(ambient)
  useLayoutEffect(() => {
    const controller = mountWorld(viewport.current, {
      enter: setInside,
      talk: setDialog,
      status: setStatus,
      onFarm: setFarm,
      onMarket: setMarket,
      onHarvest: () => setReceived(true),
      ambient: initial.current,
      zoom: 1,
    })
    engine.current = controller
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function pauseForMotion(event) {
      if (event.matches) setAmbient(false)
    }
    motion.addEventListener('change', pauseForMotion)
    return () => {
      motion.removeEventListener('change', pauseForMotion)
      controller.destroy()
    }
  }, [setInside])
  const sleeping = !!(inside || feature || blocked || dialog || menu)
  useEffect(() => engine.current.suspend(sleeping), [sleeping])
  useEffect(() => {
    if (menu)
      document.querySelector('.frame-shade [role=dialog] button')?.focus({ preventScroll: true })
  }, [menu])
  useEffect(() => engine.current.setAmbient(ambient), [ambient])
  useEffect(() => engine.current.setZoom(zoom), [zoom])
  useEffect(() => engine.current.options(options), [options])
  return (
    <>
      <div className="map-frame">
        <div className="game-viewport" ref={setViewport}>
          <div className="village-layer" inert={sleeping} data-away={!!(inside || feature)}>
            <div
              className="map-window"
              ref={viewport}
              tabIndex={0}
              role="group"
              aria-label="Village paths"
              aria-describedby="guide"
            >
              <div
                className="world"
                data-weather={options.weather}
                data-detail={
                  ambient && (!sleeping || menu?.type === 'settings') ? options.detail : 'still'
                }
              >
                <img
                  className="land mill-base"
                  src="/hamlet.webp"
                  width="1672"
                  height="941"
                  alt="Forest village with paths across two rivers, a waterfall to the west and a windmill to the east"
                  fetchPriority="high"
                  draggable="false"
                />
                <canvas className="farm-field" width="260" height="181" aria-hidden="true" />
                <Environment />
                <button
                  type="button"
                  id="house-dungeon"
                  className="cave-gate"
                  aria-label="Visit Dungeon"
                  onPointerEnter={() => import('./dungeon/Dungeon')}
                >
                  <i />
                  <i />
                  <b aria-hidden="true">ᛟ</b>
                  <span>
                    <kbd>E</kbd> Enter dungeon
                  </span>
                </button>

                {ambient && !sleeping && options.detail !== 'still' && <Atmosphere />}
                {destinations.map(({ id, name, color, worldName, icon }) => (
                  <button
                    type="button"
                    key={id}
                    id={'house-' + id}
                    onPointerDown={() => prepareHouse(id)}
                    onFocus={() => prepareHouse(id)}
                    className={'house ' + color}
                    aria-label={'Visit ' + (worldName || name)}
                    style={{ left: points[id].x, top: points[id].y }}
                  >
                    <span className="sign">
                      <Icon
                        name={
                          id === 'arcade'
                            ? 'mug'
                            : id === 'about'
                              ? 'book'
                              : id === 'projects'
                                ? 'code'
                                : icon
                        }
                        size={18}
                      />
                      {worldName || name}
                    </span>
                  </button>
                ))}
                {benches.map(({ id, name, x, y }) => (
                  <button
                    key={id}
                    type="button"
                    className="village-bench"
                    id={'bench-' + id}
                    aria-label={name}
                    style={{ left: x, top: y }}
                  />
                ))}
                <span className="waymark" hidden />
                <div className="actor traveler">
                  <CharacterSprite id="josh" />
                </div>
                {villagers.map((n, i) => (
                  <button
                    type="button"
                    className="actor villager"
                    key={n.id}
                    id={'npc-' + n.id}
                    style={{ '--portrait-row': ((i + 1) * 100) / 5 + '%' }}
                    aria-haspopup="dialog"
                    aria-label={n.name + ', ' + n.role}
                  >
                    {n.station ? <FoodStall /> : <CharacterSprite id={n.id} />}
                    <span className="greeting">{n.name}</span>
                  </button>
                ))}
                <Dogs />
              </div>
            </div>
            <div className="farm-controls">
              {market.near && (
                <>
                  <button onClick={() => engine.current.visitActor('trader')}>
                    <kbd>E</kbd> Talk to Nico
                  </button>
                  {market.phase !== 'night' && (
                    <button onClick={() => engine.current.visitActor('trader', true)}>
                      <Icon name="bag" size={17} /> Browse shop
                    </button>
                  )}
                  {market.phase === 'sunset' && (
                    <span className="stall-hours" role="status">
                      Closing soon
                    </span>
                  )}
                  {market.phase === 'night' && (
                    <span className="stall-hours" role="status">
                      Closed until morning
                    </span>
                  )}
                </>
              )}
              {farm.near && !farm.walking && (
                <button onClick={() => engine.current.visitActor('farmer')}>
                  <kbd>E</kbd> Talk to Pip
                </button>
              )}
              {farm.quest >= 0 && farm.quest < goal && (
                <button
                  className="farm-harvest"
                  disabled={farm.walking}
                  onClick={() => engine.current.harvest()}
                >
                  <Icon name="wheat" size={19} />
                  {farm.walking ? 'Gathering' : 'Gather wheat'} · {farm.quest}/{goal}
                </button>
              )}
              {received && (
                <button
                  className="farm-award"
                  onClick={() => setReceived(false)}
                  aria-label="Dismiss harvest reward"
                >
                  <Icon name="wheat" />
                  <span role="status">
                    <strong>{reward.item}</strong>+{reward.xp} XP · +{reward.gold} gold
                  </span>
                  <Icon name="close" size={15} />
                </button>
              )}
            </div>
            <div className="map-tools" role="group" aria-label="World controls">
              <button
                type="button"
                onClick={() => setMenu({ type: 'trails', seats: engine.current.seatOptions() })}
                aria-label="Trails"
                title="Choose a trail"
              >
                <Icon name="map" />
                <span>Trails</span>
              </button>
              <button
                aria-label="Walk back to the crossroads"
                title="Walk back to the crossroads"
                onClick={() => {
                  setZoom(1)
                  engine.current.returnHome()
                }}
              >
                <Icon name="compass" />
                <span>Back</span>
              </button>
              <button
                aria-label={ambient ? 'Pause village activity' : 'Resume village activity'}
                title={ambient ? 'Pause village activity' : 'Resume village activity'}
                onClick={() => setAmbient(!ambient)}
              >
                <Icon name={ambient ? 'pause' : 'play'} />
                <span>{ambient ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                aria-label={zoom === 1 ? 'Zoom in on player' : 'Zoom out of village'}
                title={zoom === 1 ? 'Zoom in on player' : 'Zoom out of village'}
                onClick={() => setZoom(zoom === 1 ? 1.7 : 1)}
              >
                <Icon name={zoom === 1 ? 'zoom' : 'shrink'} />
                <span>{zoom === 1 ? 'Zoom in' : 'Zoom out'}</span>
              </button>
              <button
                aria-label="World settings"
                title="World settings"
                onClick={() => setMenu({ type: 'settings' })}
              >
                <Icon name="sun" />
                <span>Settings</span>
              </button>
            </div>
          </div>
          {menu && (
            <div
              className="frame-shade"
              inert={!!(feature || blocked)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') closeMenu()
              }}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeMenu()
              }}
            >
              {menu?.type === 'settings' ? (
                <WorldSettings options={options} setOptions={setOptions} close={closeMenu} />
              ) : (
                <div role="dialog" id="trail-guide" aria-labelledby="trail-heading">
                  <h2 id="trail-heading">Village trails</h2>
                  <p>Choose a building or landmark to walk there, or select a villager to chat.</p>
                  {destinations.map(({ id, name, worldName, icon }) => (
                    <button
                      key={id}
                      onClick={() => {
                        closeMenu()
                        engine.current.visitHouse(id)
                      }}
                    >
                      <Icon name={id === 'arcade' ? 'mug' : icon} size={17} />
                      {worldName || name}
                      <Icon name="arrow" size={16} />
                    </button>
                  ))}
                  {menu.seats.map(({ id, label, occupied }) => (
                    <button
                      key={id}
                      disabled={occupied}
                      onClick={() => {
                        closeMenu()
                        engine.current.sit(id)
                      }}
                    >
                      <Icon name={occupied ? 'lock' : 'bench'} size={17} />
                      {label}
                      <Icon name="arrow" size={16} />
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      closeMenu()
                      engine.current.visitHouse('dungeon')
                    }}
                  >
                    <Icon name="sword" />
                    Dungeon
                    <Icon name="arrow" size={16} />
                  </button>
                  {landmarks.map(({ point, name }) => (
                    <button
                      key={point}
                      onClick={() => {
                        closeMenu()
                        engine.current.travelTo(point)
                      }}
                    >
                      <Icon name="compass" size={17} />
                      {name}
                      <Icon name="arrow" size={16} />
                    </button>
                  ))}
                  {[...dogs, ...villagers].map(({ name, id }) => (
                    <button
                      key={id}
                      onClick={() => {
                        closeMenu()
                        engine.current.visitActor(id)
                      }}
                    >
                      <Icon name="heart" size={17} />
                      Find {name}
                      <Icon name="arrow" size={16} />
                    </button>
                  ))}
                  <button className="dismiss-guide" onClick={closeMenu}>
                    Close
                  </button>
                </div>
              )}
            </div>
          )}
          {dialog && (
            <div className="frame-shade" inert={!!(feature || blocked)}>
              <Dialogue
                npc={dialog}
                onAction={(action) => {
                  if (action === 'dungeon') {
                    flushSync(() => setDialog(null))
                    engine.current.dismiss()
                    engine.current.visitHouse('dungeon')
                    return
                  }
                  if (action !== 'harvest') return engine.current.pet(action)
                  flushSync(() => setDialog(null))
                  engine.current.dismiss()
                  engine.current.harvest()
                }}
                onDismiss={() => {
                  flushSync(() => setDialog(null))
                  engine.current.dismiss()
                }}
              />
            </div>
          )}
          {inside === 'dungeon' ? (
            <Suspense
              fallback={
                <div className="frame-shade" role="status">
                  Entering the dungeon…
                </div>
              }
            >
              <Dungeon leave={leave} blocked={!!(feature || blocked)} />
            </Suspense>
          ) : (
            inside && (
              <SkillHouse
                key={inside}
                house={inside}
                arcade={inside === 'arcade'}
                workshop={inside === 'projects'}
                suspended={!!(feature || blocked)}
                onArrive={onArrive}
                options={options}
                ambient={ambient}
                leave={leave}
              />
            )
          )}
          {feature === 'arcade' && (
            <ArcadeSection game="snake" close={closeFeature} blocked={blocked} />
          )}
          <Compass />
        </div>
        <i />
        <i />
        <i />
        <i />
      </div>
      <p className="sr-only" id="guide">
        Tap a bench to sit, then move or tap the same bench to stand. Tap a house to walk there and
        enter automatically. Select a character to interact. Tap a path to walk. Move with WASD or
        the arrow keys. Hold Shift to run. Press E to interact nearby and Escape to stop.
      </p>
      <span className="sr-only" role="status">
        {status}
      </span>
    </>
  )
}
