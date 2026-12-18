import { arrows } from '../world/controller.js'
import { play } from '../utils/SoundManager.js'
import { distance } from '../utils/route.js'
import { start, cast, dodge, drink, tick, interact, recover, toward, unit } from './combat.js'
import { fresh, loadGame, saveGame, claimHarvest } from './progress.js'
import { equipped, classes } from './skills.js'
import { renderer } from './paint.js'
import { drawHero, box } from './sprites.js'
const shortcuts = { i: 'Inventory', c: 'Character', m: 'Map', q: 'Quests', t: 'Skills' }
export function session() {
  const saved = loadGame(),
    listeners = new Set()
  let revision = 0
  const s = {
    panel: saved ? 'Continue' : 'Choose',
    saved,
    job: saved?.job || 'Swordsman',
    game: null,
    toast: '',
    until: 0,
    keys: new Set(),
    stick: [0, 0],
    holding: false,
    waiting: false,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    snapshot() {
      return revision
    },
    update() {
      revision++
      for (const fn of listeners) fn()
    },
    notify(msg, sound) {
      if (msg && msg === s.toast && performance.now() < s.until) return
      if (sound) play(sound)
      if (msg) {
        s.toast = msg
        s.until = performance.now() + 2350
        s.update()
      }
    },
    choose(job) {
      s.job = job
      s.update()
      play('select')
    },
    joystick(vector) {
      s.stick = vector
    },
    hold(value) {
      s.holding = value
    },
    rewards() {
      s.game.state = 'play'
      s.show('Inventory')
    },
    release() {
      s.keys.clear()
      s.stick = [0, 0]
      s.holding = false
    },
    show(next) {
      s.release()
      s.toast = ''
      if (s.game) {
        s.game.hero.path = []
        s.persist()
      }
      if (next === 'Continue') s.job = s.saved.job
      s.panel = next
      s.update()
    },
    persist(manual = false) {
      const ok = saveGame(s.game.p)
      if (!ok) s.notify('Storage unavailable · this session only')
      else if (manual) s.notify('Checkpoint saved', 'confirm')
    },
    begin(p, waiting = false) {
      s.waiting = waiting
      if (p.hp <= 0) recover(p)
      s.game = start(p, s.notify)
      s.saved = p
      s.job = p.job
      s.show('')
      s.notify('Floor ' + p.floor + ' · ' + s.game.map.name, 'confirm')
    },
    act(key) {
      const g = s.game
      if (s.panel || !g || g.state !== 'play') return
      if (shortcuts[key]) return s.show(shortcuts[key])
      if (key === 'escape') return s.show('Pause')
      if (key === 'e') interact(g)
      else if (key === ' ' || key === 'l') {
        if (dodge(g)) s.waiting = false
      } else if (['h', 'r', 'b'].includes(key)) {
        if (!drink(g, { h: 'heal', r: 'focus', b: 'fury' }[key])) s.notify('Potion unavailable')
      } else {
        const slot = key === 'j' ? 0 : key === 'k' ? 1 : Number(key)
        if (!equipped(g.p, slot)) return s.notify('Unlock this ability in Skills · T')
        if (cast(g, slot)) s.waiting = false
      }
      s.update()
    },
  }
  return s
}
function portrait(canvas, t) {
  const job = canvas.dataset.portrait,
    c = canvas.getContext('2d')
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.save()
  c.translate(canvas.width / 2, canvas.height - 5)
  for (let i = 0; i < 14; i++)
    box(
      c,
      Math.round(Math.sin(i * 5) * 22),
      -Math.floor((i * 23 + t * 9) % 44),
      1,
      1,
      classes[job].color,
    )
  box(c, -11, -1, 24, 2, '#050618aa')
  c.scale(1.5, 1.5)
  drawHero(c, job, { dir: 'down', frame: 0 }, t, { swing: Math.max(0, 0.36 - (t % 3.6)) })
  c.restore()
}
export function mount(root, s, leave) {
  const canvas = root.querySelector('.adventure-stage'),
    paint = renderer(canvas)
  const controller = new AbortController()
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: controller.signal })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = true,
    frame,
    last,
    hud = 0,
    saveAt = 0,
    preview = 0,
    volumeAt = 0
  s.exit = () => {
    s.show('Leaving')
    s.leaving = performance.now()
  }
  s.newGame = () => s.begin(claimHarvest(fresh(s.job)), true)
  function focus() {
    root.focus({ preventScroll: true })
  }
  function keydown(e) {
    if (root.inert || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
    const key = e.key.toLowerCase()
    if (s.panel) {
      if (s.panel === 'Leaving') return
      if (key === 'escape' && !e.repeat) {
        e.preventDefault()
        if (s.panel === 'Confirm') s.show('Choose')
        else if (s.panel === 'Choose' && s.saved) s.show('Continue')
        else if (!s.game || ['Defeat', 'Victory'].includes(s.panel)) s.exit()
        else s.show('')
      }
      return
    }
    if (
      !Object.hasOwn(arrows, key) &&
      ![
        'shift',
        ' ',
        'escape',
        'j',
        'k',
        'l',
        '1',
        '2',
        '3',
        '4',
        'h',
        'r',
        'b',
        'e',
        ...Object.keys(shortcuts),
      ].includes(key)
    )
      return
    if (e.target.closest('button') && (key === ' ' || key === 'enter')) return
    e.preventDefault()
    if (e.repeat) return
    s.keys.add(key)
    if (arrows[key]) {
      s.game.aim = unit(...arrows[key])
      return
    }
    if (key !== 'shift') s.act(key)
  }
  listen(root, 'keydown', keydown)
  listen(window, 'keyup', (e) => s.keys.delete(e.key.toLowerCase()))
  function pause() {
    s.release()
    if (s.game && !s.panel && s.game.state === 'play') s.show('Pause')
  }
  listen(window, 'blur', pause)
  listen(window, 'pagehide', () => {
    if (s.game) s.persist()
  })
  listen(document, 'visibilitychange', () => {
    if (document.hidden) pause()
    else schedule()
  })
  listen(root, 'focusout', (e) => {
    if (!root.contains(e.relatedTarget)) s.release()
  })
  listen(canvas, 'pointerdown', (e) => {
    if (s.panel || !s.game || root.inert) return
    focus()
    const g = s.game,
      h = g.hero.point,
      point = paint.world(e.offsetX, e.offsetY)
    if (!point) return
    const foe = g.enemies
      .filter((a) => a.hp > 0 && distance(a.point, point) < 38)
      .sort((a, b) => distance(a.point, point) - distance(b.point, point))[0]
    if (foe) {
      g.aim = toward(h, foe.point)
      g.hero.path = []
      s.act('j')
      return
    }
    if (g.map.objects.some((o) => distance(o, point) < 32 && distance(h, o) < 52)) {
      s.act('e')
      return
    }
    g.aim = toward(h, point)
    g.hero.path = g.map.indoorPath(h, point)
  })
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(loop)
  }
  function loop(now) {
    frame = null
    const dt = Math.min(0.066, (now - (last || now)) / 1000)
    last = now
    if (s.panel === 'Leaving' && now - s.leaving >= (reduced.matches ? 0 : 240)) {
      leave()
      return
    }
    if (s.toast && now > s.until) {
      s.toast = ''
      s.update()
    }
    const g = s.game
    if (!root.inert && g && !s.panel) {
      const input = [...s.stick]
      for (const k of s.keys)
        if (arrows[k]) {
          input[0] += arrows[k][0]
          input[1] += arrows[k][1]
        }
      if (s.keys.has('j') || s.holding || input[0] || input[1] || g.hero.path.length)
        s.waiting = false
      if (s.waiting) g.time += dt
      else {
        if (s.keys.has('j') || s.holding) cast(g, 0)
        for (let rest = dt; rest > 0; rest -= 1 / 60)
          tick(
            g,
            Math.min(rest, 1 / 60),
            input,
            s.keys.has('shift') || Math.hypot(...s.stick) > 0.94,
          )
      }
      paint.paint(g, dt, reduced.matches)
      if (g.state === 'dead') s.show('Defeat')
      else if (g.state === 'victory' && g.timer <= 0) s.show('Victory')
      if (now > hud) {
        s.update()
        hud = now + 110
      }
      if (now > saveAt) {
        s.persist()
        saveAt = now + 5000
      }
    }
    if (now > preview) {
      for (const el of root.querySelectorAll('[data-portrait]'))
        portrait(el, reduced.matches ? 1 : now / 1000)
      preview = now + (reduced.matches ? 350 : 90)
    }
    if (root.inert && now > volumeAt) {
      s.release()
      volumeAt = now + 500
    }
    schedule()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) pause()
    else {
      last = 0
      schedule()
    }
  })
  observer.observe(root)
  schedule()
  return () => {
    controller.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    s.release()
    if (s.game) s.persist()
  }
}
