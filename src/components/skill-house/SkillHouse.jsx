import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { mountInterior } from '../../world/interior'
import Icon from '../Icon'
import { CivicScene, CivicPanel } from '../village/CivicScene'
import TavernPanel from '../arcade/TavernPanel'
import ArcadeScene from '../arcade/ArcadeScene'
import ArcadeSection from '../sections/ArcadeSection'
import { projects } from '../../data/projects'
import ProjectsScene from '../projects-house/ProjectsScene'
import ProjectsPanel from '../projects-house/ProjectsPanel'
import AcademyScene from './AcademyScene'
import StationPanel from './StationPanel'
import './SkillHouse.css'

const VillageTraining = lazy(() => import('../dungeon/Training'))
function Directions({ engine }) {
  return (
    <div className="academy-pad" role="group" aria-label="Movement">
      {['up', 'left', 'down', 'right'].map((dir) => {
        const key = 'arrow' + dir
        return (
          <button
            className={'control ' + dir}
            key={dir}
            aria-label={'Walk ' + dir}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              engine.current.move(key, true)
            }}
            onLostPointerCapture={() => engine.current.move(key, false)}
          >
            <Icon name="up" />
          </button>
        )
      })}
    </div>
  )
}

export default function SkillHouse({
  onArrive,
  options,
  ambient,
  leave,
  arcade,
  workshop,
  suspended,
  house,
}) {
  const civic = house === 'about' || house === 'contact'
  const title = civic
    ? house === 'contact'
      ? 'Contact Guild'
      : 'About House'
    : workshop
      ? 'Projects House'
      : arcade
        ? 'Bar & Tavern'
        : 'Skill House'
  const [selected, select] = useState(projects[0])
  const viewport = useRef(null)
  const engine = useRef(null)
  const [panel, setPanel] = useState(null)
  const [exiting, setExiting] = useState(false)
  const [loading, setLoading] = useState(true)
  useLayoutEffect(() => {
    let active = true
    const room = viewport.current.querySelector('.academy-room')
    room.decode().then(
      () => {
        if (active) setLoading(false)
      },
      () => {
        if (active) setLoading('failed')
      },
    )
    return () => {
      active = false
    }
  }, [])
  useLayoutEffect(() => {
    if (loading) return
    viewport.current.focus({ preventScroll: true })
    const controller = mountInterior(viewport.current, {
      showSection: (id) => onArrive(id, true),
      open: (station) => {
        if (station.id === 'exit') setExiting(true)
        else setPanel(station)
      },
      house,
      sprinting: options.sprinting,
      arcade,
      workshop,
      ambient: ambient && options.detail !== 'still',
      animals: options.dogsActive,
    })
    engine.current = controller
    return () => controller.destroy()
  }, [
    house,
    options.sprinting,
    options.detail,
    options.dogsActive,
    ambient,
    arcade,
    workshop,
    loading,
    onArrive,
  ])
  useLayoutEffect(() => {
    if (!loading) engine.current.pause(suspended || !!panel || exiting)
  }, [loading, suspended, panel, exiting])
  useLayoutEffect(() => {
    if (!exiting) return
    const timer = setTimeout(
      leave,
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250,
    )
    return () => clearTimeout(timer)
  }, [exiting, leave])
  function closePanel() {
    flushSync(() => setPanel(null))
    engine.current.pause(false)
  }
  function visitStation(station) {
    closePanel()
    engine.current.travel(station)
  }
  function exit() {
    engine.current?.pause(true)
    setExiting(true)
  }
  return (
    <div
      role="region"
      className="academy"
      inert={suspended}
      aria-labelledby="academy-title"
      aria-describedby="academy-help"
      data-still={!ambient || options.detail === 'still'}
      data-exiting={exiting}
      data-loading={Boolean(loading)}
      onKeyDown={(e) => {
        if (e.defaultPrevented || e.key !== 'Escape' || e.repeat) return
        e.preventDefault()
        if (panel) closePanel()
        else exit()
      }}
    >
      <div className="academy-game" inert={Boolean(panel)}>
        <p className="sr-only" id="academy-help">
          Use WASD or the arrow keys to move.{' '}
          {workshop || civic
            ? 'Select a resident or use the room guide to open an exhibit.'
            : arcade
              ? 'Select the bartender or games table.'
              : 'Tap the crystal for Skills.'}{' '}
          The room guide lists all destinations.
        </p>
        {loading && (
          <p role="status" className="academy-loading">
            {loading === 'failed'
              ? 'The room could not load. Return to the village and try again.'
              : 'Entering the ' + title + '…'}
          </p>
        )}
        <div
          className="academy-view"
          ref={viewport}
          tabIndex={0}
          role="group"
          aria-label={title + ' floor'}
        >
          {civic ? (
            <CivicScene house={house} />
          ) : workshop ? (
            <ProjectsScene />
          ) : arcade ? (
            <ArcadeScene />
          ) : (
            <AcademyScene dogs={options.dogsActive} mentor={panel?.id === 'mentor'} />
          )}
        </div>
        <div className="academy-title">
          {civic ? (
            <Icon name={house === 'contact' ? 'mail' : 'book'} />
          ) : workshop ? (
            <Icon name="window" />
          ) : arcade ? (
            <Icon name="mug" />
          ) : (
            <svg viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges">
              {[1, -1].map((dir) => (
                <g key={dir} transform={dir === 1 ? '' : 'translate(32 0) scale(-1 1)'}>
                  <path
                    fill="#fff6cf"
                    stroke="#321323"
                    strokeWidth="1.4"
                    d="M2 2l6 1 16 17-4 4L3 8Z"
                  />
                  <path fill="#acbad6" d="M4 5l18 17-2 1L4 8Z" />
                  <path stroke="#ffb632" strokeWidth="3" d="M21 21l8 8m-13-4 9-9" />
                  <path stroke="#fff19a" strokeWidth="2" d="M16 24l8-8m3 14 3-3" />
                </g>
              ))}
            </svg>
          )}
          <div>
            <h2 id="academy-title">{civic || arcade || workshop ? title : 'The Skill House'}</h2>
            {!civic && !arcade && !workshop && <p>Where knowledge becomes power.</p>}
          </div>
        </div>
        <div className="academy-tools">
          <button
            className="control"
            onClick={() => {
              engine.current.pause(true)
              setPanel({
                id: 'guide',
                name: 'Room guide',
                icon: 'map',
                destinations: civic || arcade || workshop ? engine.current.controls : undefined,
              })
            }}
            disabled={Boolean(loading)}
            aria-label="Room guide"
            title="Room guide"
          >
            <Icon name="map" />
          </button>
          <button
            className="control"
            aria-label="Return to village"
            title="Return to village"
            onClick={exit}
          >
            <Icon name="close" />
          </button>
        </div>
        {!loading && <Directions engine={engine} />}
        {house === 'about' && !loading && (
          <button
            className="memory-prompt"
            onClick={() =>
              engine.current.travel(engine.current.controls.find((s) => s.id === 'memories'))
            }
          >
            <kbd>E</kbd> Browse memory books
          </button>
        )}
      </div>
      {panel?.id === 'adventurer' ? (
        <StationPanel station={panel} close={closePanel}>
          <Suspense fallback="Opening training…">
            <VillageTraining />
          </Suspense>
        </StationPanel>
      ) : civic && panel && panel.id !== 'guide' ? (
        <CivicPanel house={house} station={panel} close={closePanel} open={visitStation} />
      ) : arcade && ['games', 'bartender'].includes(panel?.id) ? (
        <TavernPanel station={panel} close={closePanel} open={setPanel} />
      ) : workshop && panel && panel.id !== 'guide' ? (
        <ProjectsPanel station={panel} selected={selected} select={select} close={closePanel} />
      ) : panel?.game ? (
        <ArcadeSection game={panel.game} close={closePanel} blocked={suspended} />
      ) : (
        panel && <StationPanel station={panel} close={closePanel} travel={visitStation} />
      )}
    </div>
  )
}
