import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import VillageMap from './components/VillageMap'
import AudioControls from './components/AudioControls'
import Icon from './components/Icon'
import LoadBoundary from './components/LoadBoundary'
import AboutSection from './components/sections/AboutSection'
import SkillsSection from './components/sections/SkillsSection'
import ProjectsSection from './components/sections/ProjectsSection'
import ContactSection from './components/sections/ContactSection'
import { destinations } from './data/navigation'
import { profile } from './data/profile'
import { read, save } from './utils/storage'
import { createPortal } from 'react-dom'
import { pointers } from './utils/pointers'
import './App.css'

const Terminal = lazy(() => import('./components/TerminalModal'))
const sections = {
  about: AboutSection,
  skills: SkillsSection,
  projects: ProjectsSection,
  arcade: null,
  contact: ContactSection,
}

function showChapter(id) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ behavior: 'instant' })
}

function cancelTravel() {
  document.dispatchEvent(new Event('village:cancel'))
}

function Header({
  classic,
  openTerminal,
  inside,
  feature,
  openFeature,
  viewport,
  sound,
  setSound,
}) {
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    const parts = [...document.querySelectorAll('main > section')]
    function track() {
      const bottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const visible = parts.filter(
        (el) => el.getBoundingClientRect().top < window.innerHeight * 0.36,
      )
      setActive(bottom ? 'contact' : visible.at(-1)?.id || 'home')
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [classic])

  useEffect(() => {
    if (menu) document.querySelector('#navigation a')?.focus()
  }, [menu])

  function navigate() {
    cancelTravel()
    setMenu(false)
  }
  return (
    <header
      className="top"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menu) {
          setMenu(false)
          document.getElementById('menu-button').focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
      }}
    >
      <div className="bar">
        <a
          href="#home"
          onClick={navigate}
          className="brand"
          aria-label={'JM.dev — ' + profile.name + ' home'}
        >
          <img src="/sword.svg" width="36" height="36" alt="" />{' '}
          <span>
            JM<span>.dev</span>
          </span>
        </a>
        <nav aria-label="Portfolio" id="navigation" className={menu ? 'open' : ''}>
          {[{ id: 'home', name: classic ? 'Home' : 'Village' }, ...destinations].map(
            ({ id, name }) => (
              <a
                href={'#' + id}
                aria-current={
                  (active === 'home' && feature ? feature : active) === id ? 'location' : undefined
                }
                key={id}
                onClick={(e) => {
                  navigate()
                  if (!classic && id === 'arcade') {
                    e.preventDefault()
                    openFeature(id)
                  } else if (feature) openFeature(null)
                }}
              >
                {name}
              </a>
            ),
          )}
        </nav>
        <div className="tools">
          <AudioControls house={inside} viewport={viewport} open={sound} setOpen={setSound} />
          <button
            className="control terminal-button"
            aria-label="Open terminal"
            aria-haspopup="dialog"
            onClick={(e) => {
              navigate()
              document.dispatchEvent(new Event('village:pause'))
              openTerminal(e.currentTarget)
            }}
          >
            <Icon name="terminal" />
            <span>Terminal</span>
          </button>
          <button
            id="menu-button"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label="Menu"
            className="control"
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}

function App() {
  const [journal, setJournal] = useState({ visit: 0, query: '' })
  function showProject(project) {
    setJournal((previous) => ({ visit: previous.visit + 1, query: project.title }))
  }
  const [inside, setInside] = useState(null)
  const [feature, setFeature] = useState(null)
  const [viewport, setViewport] = useState(null)
  const [sound, setSound] = useState(false)
  const [trigger, setTrigger] = useState(null)
  const [classic, setClassic] = useState(() => read('village.view') === 'professional')
  const openFeature = useCallback((id, fromRoom = false) => {
    if (id === 'arcade' && document.querySelector('.academy .frame-game')) {
      document.querySelector('.academy .frame-game').focus({ preventScroll: true })
      return
    }
    if (fromRoom && sections[id]) {
      // Scrolling back to a room by hand can leave a previous chapter in the URL.
      if (location.hash && location.hash !== '#home') history.replaceState(null, '', '#home')
      history.pushState(null, '', '#' + id)
      showChapter(id)
      return
    }
    if (id && location.hash !== '#' + id) history.pushState(null, '', '#' + id)
    setFeature(id)
    if (id) {
      document.dispatchEvent(new Event('village:pause'))
      const frame = document.querySelector('.game-viewport')
      const bounds = frame?.getBoundingClientRect()
      if (!fromRoom && bounds && (bounds.top < 0 || bounds.bottom > innerHeight))
        frame.scrollIntoView({ block: 'center' })
    }
  }, [])
  useEffect(() => {
    function route() {
      const id = location.hash.slice(1)
      if (!classic && id === 'arcade') openFeature(id)
      else {
        setFeature(null)
        if (!id || id === 'home') {
          const room = document.querySelector('.academy-view')
          room?.focus({ preventScroll: true })
          // The home anchor is above the room and can leave the touch controls offscreen.
          room?.closest('.map-frame').scrollIntoView({ block: 'center', behavior: 'instant' })
        } else if (Object.hasOwn(sections, id)) showChapter(id)
      }
    }
    route()
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [classic, openFeature])
  function changeView() {
    setFeature(null)
    setInside(false)
    save('village.view', classic ? 'explore' : 'professional')
    setClassic(!classic)
    if (location.hash) history.replaceState(null, '', '#home')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const terminal = trigger && (
    <LoadBoundary name="Terminal" onClose={() => setTrigger(null)}>
      <Suspense
        fallback={
          <span className="sr-only" role="status">
            Opening terminal…
          </span>
        }
      >
        <Terminal trigger={trigger} framed={!!viewport} onClose={() => setTrigger(null)} />
      </Suspense>
    </LoadBoundary>
  )
  return (
    <div className={classic ? 'classic' : 'explore'} style={classic ? undefined : pointers}>
      <a href="#about" className="skip">
        Skip to profile
      </a>
      <Header
        viewport={viewport}
        sound={sound}
        setSound={setSound}
        classic={classic}
        openTerminal={(el) => {
          setTrigger(el)
          if (viewport) {
            const r = viewport.getBoundingClientRect()
            if (r.top < 0 || r.bottom > innerHeight) viewport.scrollIntoView({ block: 'center' })
          }
        }}
        inside={inside}
        feature={feature}
        openFeature={openFeature}
      />
      <main>
        <section id="home" className="hero" aria-labelledby="name">
          <div className="hero-inner">
            <h1 id="name">
              <span>{profile.heroName}</span>
            </h1>
            <p className="headline">{profile.headline}</p>
            {!classic && (
              <VillageMap
                onArrive={openFeature}
                inside={inside}
                setInside={setInside}
                feature={feature}
                setViewport={setViewport}
                blocked={!!trigger || sound}
              />
            )}
            {classic && (
              <div className="lead">
                <p>{profile.intro}</p>
                <p>
                  {profile.degree} · Expected graduation {profile.graduation}
                </p>
                <a className="primary" href="#projects">
                  See projects <Icon name="arrow" />
                </a>
              </div>
            )}
            <div className="map-note">
              {!classic && (
                <p>
                  <Icon name="mouse" size={19} /> Tap to walk or choose a destination
                  <span className="desktop-hint">
                    {' '}
                    · WASD to walk · Shift to run · E to interact
                  </span>
                </p>
              )}
              <button className="view-switch" onClick={changeView}>
                <Icon name={classic ? 'map' : 'case'} size={18} />
                {classic ? 'Explore village' : 'Professional view'}
              </button>
            </div>
          </div>
        </section>
        {destinations.map(({ id, name, title, icon, color }) => {
          if (!classic && id === 'arcade') return null
          const Section = sections[id]
          return (
            <section
              className={`chapter ${color}`}
              id={id}
              tabIndex="-1"
              key={id}
              aria-labelledby={id + '-heading'}
            >
              <div className="chapter-title">
                <span className="kicker">
                  <Icon name={icon} size={18} />
                  {name}
                </span>
                <h2 id={id + '-heading'}>{classic ? name : title}</h2>
              </div>
              {id === 'arcade' ? (
                <button
                  className="secondary"
                  onClick={() => {
                    changeView()
                    openFeature('arcade')
                  }}
                >
                  Play in the village
                </button>
              ) : id === 'projects' ? (
                <ProjectsSection key={journal.visit} initialQuery={journal.query} />
              ) : (
                <Section classic={classic} house={inside === 'skills'} showProject={showProject} />
              )}
            </section>
          )
        })}
      </main>
      <footer>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href="#home">
          Back to top <Icon name="up" size={17} />
        </a>
      </footer>
      {terminal &&
        (viewport
          ? createPortal(<div className="frame-shade">{terminal}</div>, viewport)
          : terminal)}
    </div>
  )
}

export default App
