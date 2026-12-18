import {
  available,
  clips as workClips,
  farmPose,
  farmPeriod,
  gather,
  restoreFarm,
  saveFarm,
} from './farm.js'
import { fieldPainter } from './field.js'
import { read, save } from '../utils/storage.js'
import { merchantClips, merchantPose } from './merchant.js'
import { harvestKey, goal } from '../data/harvest.js'
import { villagers } from '../data/npcs.js'
import { destinations } from '../data/navigation.js'
import {
  advance,
  camera,
  cancel,
  createWorld,
  face,
  follow,
  go,
  patrol,
  seatTaken,
} from './simulation.js'
import { benches, points, project, distance } from '../utils/route.js'
import { companions, endChase, greet, interact, updateCompanions } from './companions.js'
import { clips, dogFrames } from '../data/dogs.js'
import { play } from '../utils/SoundManager.js'

export const arrows = {
  arrowup: [0, -1],
  arrowdown: [0, 1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
}
const rows = { down: 0, up: 1, left: 2, right: 3 }
const center = { x: 836, y: 470.5 }
const frameFor = (a) => a.frame + 11 * rows[a.dir]

export function painter(element, sprite = element.querySelector('.sprite')) {
  let pose, x, y
  return (a) => {
    const at = a.lanePoint ?? a.point
    if (x !== at.x || y !== at.y || !element.style.transform) {
      x = at.x
      y = at.y
      element.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%, -90%)'
      element.style.zIndex = Math.round(y)
    }
    if (a.spec) {
      const row = clips.indexOf(a.clip) * 4 + rows[a.dir]
      const cell = a.frame + row * dogFrames
      if (pose !== cell || !sprite.style.backgroundPosition) {
        pose = cell
        sprite.style.backgroundPosition =
          (100 * a.frame) / (dogFrames - 1) + '% ' + (100 * row) / (clips.length * 4 - 1) + '%'
        element.dataset.frame = a.frame
        element.dataset.facing = a.dir
        element.dataset.clip = a.clip
      }
      if (element.dataset.state !== a.state) element.dataset.state = a.state
      return
    }
    if (element.dataset.activity !== (a.activity || '')) element.dataset.activity = a.activity || ''
    if (element.dataset.reaction !== (a.reaction || '')) element.dataset.reaction = a.reaction || ''
    if (a.point.approach) {
      const row = merchantClips.indexOf(a.activity)
      const index = row * 8 + a.frame
      if (pose !== index || !sprite.style.backgroundPosition) {
        pose = index
        element.dataset.frame = a.frame
        sprite.style.backgroundPosition =
          (100 * a.frame) / 7 + '% ' + (100 * row) / (merchantClips.length - 1) + '%'
      }
      return
    }
    if (a.farm) {
      const f = a.farm,
        job = farmPose(a)
      if (element.dataset.task !== f.state) element.dataset.task = f.state
      if (job) {
        const row = job.clip * 4 + rows[a.dir],
          index = -1 - row * 8 - job.cell
        if (pose !== index || !sprite.style.backgroundPosition) {
          pose = index
          element.dataset.work = workClips[job.clip]
          element.dataset.frame = job.cell
          element.dataset.facing = a.dir
          element.classList.toggle('walking', a.frame >= 2 && a.frame < 6)
          sprite.style.backgroundPosition =
            (100 * job.cell) / 7 + '% ' + (100 * row) / (workClips.length * 4 - 1) + '%'
        }
        return
      }
      if (element.dataset.work) delete element.dataset.work
    }
    if (pose !== frameFor(a) || !sprite.style.backgroundPosition) {
      pose = frameFor(a)
      sprite.style.backgroundPosition = a.frame * 10 + '% ' + (rows[a.dir] * 100) / 3 + '%'
      element.dataset.frame = a.frame
      element.dataset.facing = a.dir
      element.classList.toggle('walking', a.frame >= 2 && a.frame < 10)
      element.classList.toggle('running', a.frame >= 6 && a.frame < 10)
    }
  }
}

export function mountWorld(
  viewport,
  { talk, status, ambient, zoom, enter, onFarm, onHarvest, onMarket },
) {
  const scene = viewport.querySelector('.world')
  const daylight = [
    ['morning', '#ffed9f0c', 0.1],
    ['afternoon', '#ffa40005', 0.04],
    ['sunset', '#d647204a', 0.5],
    ['night', '#091444a9', 0.88],
  ]
  let elapsed = 0,
    time = 'cycle',
    day = Number(read('village.day')) || 0,
    lastTick = -1
  function lighting(dt) {
    elapsed = (elapsed + dt) % 240
    const tick = Math.floor(elapsed)
    if (tick === lastTick) return
    lastTick = tick
    const phase =
      time === 'cycle'
        ? Math.floor(tick / 60)
        : Math.max(
            0,
            daylight.findIndex((d) => d[0] === time),
          )
    const [name, tint, glow] = daylight[phase]
    if (scene.dataset.time === 'night' && name === 'morning') {
      save('village.day', ++day)
    }
    scene.dataset.time = name
    if (merchant.actor.shift !== name) {
      merchantPose(merchant.actor, name, 0, stillMarket())
      marketStatus()
    }
    const ratio = time === 'cycle' ? Math.max(0, ((elapsed % 60) - 40) / 20) : 0
    const next = daylight[(phase + 1) % 4]
    scene.style.setProperty(
      '--light',
      ratio ? 'color-mix(in srgb, ' + tint + ', ' + next[1] + ' ' + ratio * 100 + '%)' : tint,
    )
    scene.style.setProperty('--glow', glow + (next[2] - glow) * ratio)
  }
  const cursor = scene.querySelector('.waymark')
  const world = createWorld()
  const { player, npcs, farmer } = world
  const farm = farmer.farm
  restoreFarm(farm)
  const drawField = fieldPainter(scene, world)
  let savedRevision = 0,
    cropTime = 0,
    farmLabel
  function farmStatus() {
    const near = nearby?.actor === farmer
    const label = [farm.quest, near, !!farm.playerPlot].join('/')
    if (farmLabel !== label) {
      farmLabel = label
      onFarm({ quest: farm.quest, near, walking: !!farm.playerPlot })
    }
    if (savedRevision !== farm.revision) {
      savedRevision = farm.revision
      saveFarm(farm)
    }
  }
  const pack = companions()
  let sprint = false,
    run = false,
    animals = true
  const keys = new Map()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const residents = villagers.map((v, i) => ({
    ...v,
    actor: npcs[i],
    selector: '#npc-' + v.id,
  }))
  const merchant = residents.find((v) => v.station)
  const stillMarket = () => !ambient || motion.matches || scene.dataset.detail === 'still'
  function marketStatus() {
    onMarket({ near: nearby === merchant, phase: scene.dataset.time })
  }
  const houses = [...destinations, { id: 'dungeon', name: 'Dungeon', point: 'ridge' }].map((d) => ({
    ...d,
    name: d.worldName || d.name,
    el: scene.querySelector('#house-' + d.id),
  }))
  const pets = pack.all.map((dog) => ({
    ...dog.spec,
    dog: true,
    actor: dog,
    selector: '#dog-' + dog.spec.id,
  }))
  const seats = benches.map((seat) => ({
    ...seat,
    bench: true,
    el: scene.querySelector('#bench-' + seat.id),
  }))
  const actors = [{ actor: player, selector: '.traveler' }, ...residents, ...pets]
  const controls = [...houses, ...residents, ...pets, ...seats]
  const position = (c) =>
    c.station
      ? points[c.station.approach]
      : (c.actor?.lanePoint ?? c.actor?.point ?? points[c.point || c.id])
  let width,
    height,
    view,
    visible = false,
    conversation = false,
    last,
    frame,
    preview = null,
    nearby,
    selected
  function desired() {
    const p = player.point
    const target = preview
      ? position(preview)
      : {
          x: center.x + Math.sign(p.x - center.x) * Math.max(0, Math.abs(p.x - center.x) - 65),
          y: center.y + Math.sign(p.y - center.y) * Math.max(0, Math.abs(p.y - center.y) - 118),
        }
    if (preview && preview.color)
      return camera(width, height, { ...target, y: target.y - 62 }, zoom)
    return camera(width, height, target, zoom)
  }
  let paintedX, paintedY, paintedScale
  function draw() {
    if (view.x !== paintedX || view.y !== paintedY || view.scale !== paintedScale) {
      paintedX = view.x
      paintedY = view.y
      paintedScale = view.scale
      scene.style.transform =
        'scale(' + view.scale + ') translate(' + -view.x + 'px,' + -view.y + 'px)'
    }
    drawField(!ambient || motion.matches || scene.dataset.detail === 'still')
    farmStatus()
    for (const { actor, paint } of actors) paint(actor)
    for (const seat of seats) {
      const mine = player.activity === 'seated' && player.point.id === seat.id
      const occupied = npcs.some((n) => n.activity === 'seated' && n.point.id === seat.id)
      if (seat.mine === mine && seat.occupied === occupied) continue
      seat.mine = mine
      seat.occupied = occupied
      seat.el.setAttribute('aria-pressed', String(mine))
      seat.el.setAttribute('aria-disabled', String(occupied))
      seat.el.title = mine
        ? 'Stand up'
        : occupied
          ? 'Occupied'
          : 'Sit on ' + seat.name.toLowerCase()
    }
  }
  function resize() {
    width = viewport.clientWidth
    height = viewport.clientHeight
    view = desired()
    scene.style.setProperty('--inverse', 1 / view.scale)
    draw()
    scene.dataset.ready = 'true'
  }
  function mark(control) {
    selected?.el.removeAttribute('data-selected')
    selected = control
    selected?.el.setAttribute('data-selected', '')
  }
  function stop(keepSeat = false) {
    if (keepSeat !== true) player.activity = ''
    keys.clear()
    farm.playerPlot = null
    cropTime = 0
    cancel(world)
    mark(null)
    player.frame = 0
    player.travel = 0
    sprint = false
    cursor.hidden = true
    preview = null
    draw()
  }
  function finish() {
    const target = selected
    cursor.hidden = true
    player.frame = 0
    if (!target) return
    cancel(world)
    if (target.plot) {
      player.dir = 'up'
      player.frame = 10
      cropTime = motion.matches ? 0.001 : 0.72
      schedule()
    } else if (target.bench) {
      player.activity = 'seated'
      player.dir = 'down'
      mark(null)
      status('Seated on the ' + target.name.toLowerCase() + '. Move or tap the bench to stand.')
      play('wood')
      draw()
    } else if (target.actor) {
      play('confirm')
      conversation = true
      cancelAnimationFrame(frame)
      frame = null
      if (target.dog) {
        greet(pack, target.actor)
        player.frame = 10
      } else if (!target.actor.farm && !target.station)
        target.actor.dir = face(target.actor.point, player.point)
      if (!target.actor.farm && !target.station) target.actor.frame = 0
      player.dir = face(player.point, target.actor.point)
      talk({
        ...target,
        ...(target.station ? { day, phase: scene.dataset.time, stillMarket: stillMarket() } : {}),
        ...(target.actor.farm
          ? {
              quest: farm.quest,
              lines: [
                farm.quest === goal
                  ? 'That last bundle is safe in the loft. Thanks for lending a hand!'
                  : farm.period === 'evening'
                    ? 'Almost finished with today’s harvest!'
                    : farm.period === 'afternoon'
                      ? 'A little water now and those green shoots will be tall by morning.'
                      : farm.period === 'midday'
                        ? 'The mill has been busy since sunrise.'
                        : target.lines[0],
                target.lines[1],
              ],
            }
          : {}),
        sleeping: target.actor.state === 'sleeping',
        still: !ambient || !animals || motion.matches,
      })
      draw()
    } else {
      mark(null)
      player.dir = 'up'
      enterHouse(target.id)
    }
  }
  function enterHouse(id = nearby?.id) {
    if (conversation || !houses.some((h) => h.id === id)) return
    stop()
    conversation = true
    cancelAnimationFrame(frame)
    frame = null
    player.dir = 'up'
    resize()
    play('confirm')
    enter(id)
  }
  function walk(point, control) {
    if (control?.bench) {
      if (player.activity === 'seated' && player.point.id === control.id) {
        walk(points[control.from])
        status('Standing.')
        return
      }
      if (world.goal === control.id) return
      if (seatTaken(world, control.id)) {
        status('That bench is occupied.')
        return
      }
    }
    // People answer from any distance. Do not move the player or leave a route running.
    if (control?.actor && !control.dog) {
      stop(true)
      if (pack.chase?.npc === control.actor) endChase(pack)
      mark(control)
      finish()
      return
    }
    if (!point) {
      status('Choose a spot closer to a path.')
      return
    }
    const origin = player.point
    stop()
    if (pack.chase && (control?.id === 'alex' || pack.chase.npc === control?.actor)) endChase(pack)
    mark(control)
    if (control?.plot) farm.playerPlot = control.plot
    go(world, point, control?.id)
    proximity()
    play('select')
    status(control ? 'Heading to ' + control.name + '.' : 'Walking along the path.')
    cursor.hidden = Boolean(control)
    cursor.style.left = point.x + 'px'
    cursor.style.top = point.y + 'px'
    if (motion.matches) {
      player.point = point
      if (control?.actor && player.path.length) {
        const prev = player.path.at(-2) ?? origin
        const d = distance(prev, point)
        if (d > 0)
          player.point = project({
            x: point.x + (prev.x - point.x) * Math.min(1, 21 / d),
            y: point.y + (prev.y - point.y) * Math.min(1, 21 / d),
          })
      }
      player.path = []
      proximity()
      finish()
      resize()
    }
    schedule()
  }
  function harvest(plot) {
    if (farm.quest === goal || conversation || farm.playerPlot) return
    if (farm.quest < 0) {
      farm.quest = 0
      saveFarm(farm)
    }
    const choice =
      plot ??
      available(farm).sort(
        (a, b) => distance(player.point, a.point) - distance(player.point, b.point),
      )[0]
    if (!choice || !available(farm).includes(choice)) return
    viewport.focus({ preventScroll: true })
    walk(choice.point, {
      id: 'harvest',
      plot: choice,
      name: 'ripe wheat',
      el: scene.querySelector('.farm-field'),
    })
  }
  function click(e) {
    const control = controls.find((c) => c.el.contains(e.target))
    viewport.focus({ preventScroll: true })
    const rect = viewport.getBoundingClientRect()
    const x = view.x + (e.clientX - rect.left) / view.scale,
      y = view.y + (e.clientY - rect.top) / view.scale
    // The 44px mobile tap target can extend well beyond Pip’s hat.
    const onFarmer =
      control?.actor === farmer &&
      Math.abs(farmer.point.x - x) < 20 &&
      y >= farmer.point.y - 53 &&
      y <= farmer.point.y + 5
    if (e.detail && !onFarmer && farm.quest >= 0 && farm.quest < goal) {
      const plot = available(farm).find(
        (p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h,
      )
      if (plot) {
        harvest(plot)
        return
      }
    }
    if (control) walk(position(control), control)
    else walk(project({ x, y }, Math.max(22, 22 / view.scale)))
  }
  function focus(e) {
    // The world transform owns the camera. Tab focus must not add a second offset.
    if (viewport.scrollTop || viewport.scrollLeft) viewport.scrollTo(0, 0)
    const control = controls.find((c) => c.el === e.target)
    preview = null
    if (!control || !e.target.matches(':focus-visible')) return
    const rect = viewport.getBoundingClientRect(),
      box = e.target.getBoundingClientRect()
    if (
      box.top < rect.top + 30 ||
      box.bottom > rect.bottom ||
      box.left < rect.left ||
      box.right > rect.right
    ) {
      preview = control
      if (motion.matches) resize()
    }
    schedule()
  }
  function keydown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || conversation || !visible) return
    if (!viewport.contains(e.target) && (e.target !== document.body || e.key.startsWith('Arrow')))
      return
    const key = e.key.toLowerCase()
    if (key === 'shift') {
      sprint = true
      return
    }
    if (key === 'escape') {
      if (player.activity === 'seated') walk(points[seats.find((s) => s.mine).from])
      else stop()
      return
    }
    if (key === 'e' && nearby && !e.repeat) {
      walk(position(nearby), nearby)
      return
    }
    if (!Object.hasOwn(arrows, key)) return
    e.preventDefault()
    if (!keys.size) {
      stop()
      viewport.focus({ preventScroll: true })
    }
    sprint = e.shiftKey
    keys.set(key, arrows[key])
    schedule()
  }
  function keyup(e) {
    if (e.key === 'Shift') sprint = false
    keys.delete(e.key.toLowerCase())
  }
  function proximity() {
    const next =
      selected && player.path.length
        ? undefined
        : controls
            .filter((c) => distance(player.point, position(c)) < (c.station?.radius ?? 54))
            .sort(
              (a, b) => distance(player.point, position(a)) - distance(player.point, position(b)),
            )[0]
    if (next === nearby) return
    const leftMarket = nearby === merchant
    nearby?.el.removeAttribute('data-near')
    nearby = next
    if (leftMarket || nearby === merchant) marketStatus()
    nearby?.el.setAttribute('data-near', '')
    if (nearby && !selected) status(nearby.name)
  }
  function schedule() {
    if (visible && !document.hidden && !conversation && !frame)
      frame = requestAnimationFrame(update)
  }
  function update(now) {
    frame = null
    const dt = Math.min(0.05, (now - (last ?? now - 16)) / 1000)
    last = now
    const input = keys.size
      ? [...keys.values()].reduce(([x, y], [i, j]) => [x + i, y + j], [0, 0])
      : null
    player.running = sprint || run
    player.speed = player.running ? 260 : 164
    if (ambient) {
      if (!motion.matches && scene.dataset.detail !== 'still') lighting(dt)
      merchantPose(merchant.actor, scene.dataset.time, dt, stillMarket())
      patrol(world, dt, scene.dataset.time === 'night', farmPeriod(time, elapsed))
      if (animals) {
        const previous = pack.chase
        updateCompanions(pack, world, dt)
        if (!previous && pack.chase)
          status(pack.alex.spec.text.chase.replace('{name}', villagers[pack.chase.i].name))
      }
    }
    if (cropTime > 0) {
      cropTime = Math.max(0, cropTime - dt)
      if (!cropTime) {
        if (gather(world)) {
          if (farm.quest === goal) {
            save(harvestKey, 'pending')
            import('../dungeon/progress.js').then(({ loadGame }) => loadGame())
            onHarvest()
            play('quest')
          } else play('loot')
          status('Wheat gathered · ' + farm.quest + ' of ' + goal)
        }
        stop()
      }
    } else if (advance(player, dt, input)) play('step')
    if (selected?.actor && distance(player.point, selected.actor.point) <= (selected.dog ? 23 : 29))
      player.path = []
    if (!cropTime && !player.path.length && !input && (selected || !cursor.hidden)) finish()
    if (conversation) return
    proximity()
    const target = desired()
    if (motion.matches) view = target
    else follow(view, target, dt)
    draw()
    if (
      ambient ||
      keys.size ||
      player.path.length ||
      cropTime ||
      player.frame >= 2 ||
      view.x !== target.x ||
      view.y !== target.y ||
      view.scale !== target.scale
    )
      schedule()
  }
  function visibility() {
    last = null
    scene.toggleAttribute('data-suspended', !visible || document.hidden)
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame)
      frame = null
      if (!conversation) stop(true)
    } else schedule()
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    visibility()
  })
  const resizeObserver = new ResizeObserver(resize)
  const controller = new AbortController()
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal: controller.signal })
  const clearKeys = () => {
    keys.clear()
    sprint = false
  }
  function listenToActor(c) {
    const freeze = () => {
      c.actor.hover = true
      schedule()
    }
    const release = () => {
      c.actor.hover = false
      schedule()
    }
    listen(c.el, 'pointerenter', (e) => {
      if (e.pointerType === 'mouse') freeze()
    })
    listen(c.el, 'pointerleave', release)
    listen(c.el, 'focus', freeze)
    listen(c.el, 'blur', release)
  }
  // A live update can replace a sprite while the simulation is paused. Bind by
  // identity and repaint from the current world, keeping each actor's journey.
  function bindActors() {
    for (const c of actors) {
      const el = scene.querySelector(c.selector)
      const sprite = el?.querySelector('.sprite')
      if (!sprite) continue
      if (el !== c.el) {
        c.el = el
        actorChanges.observe(el, { attributes: true, attributeFilter: ['style'] })
        if (c.actor !== player) {
          c.actor.hover = false
          listenToActor(c)
        }
      }
      if (sprite !== c.sprite) {
        c.sprite = sprite
        c.paint = painter(el, sprite)
      }
      c.paint(c.actor)
    }
  }
  const actorChanges = new MutationObserver((changes) => {
    // Ignore ordinary movement. A cleared position also needs repair when paused.
    if (changes.some(({ type, target }) => type === 'childList' || !target.style.transform))
      bindActors()
  })
  actorChanges.observe(scene, { childList: true, subtree: true })
  lighting(0)
  bindActors()
  listen(window, 'pageshow', resize)
  listen(window, 'pagehide', () => saveFarm(farm))
  listen(window, 'blur', clearKeys)
  listen(viewport, 'focusout', () => {
    preview = null
    clearKeys()
    schedule()
  })
  listen(viewport, 'focusin', focus)
  listen(viewport, 'click', click)
  listen(window, 'keydown', keydown)
  listen(window, 'keyup', keyup)
  listen(document, 'visibilitychange', visibility)
  listen(document, 'village:cancel', stop)
  listen(window, 'popstate', stop)
  resize()
  resizeObserver.observe(viewport)
  intersection.observe(viewport)
  return {
    // The guide pauses the world, so this snapshot stays current until it closes.
    harvest,
    seatOptions() {
      return seats.map(({ id, name, mine, occupied }) => ({
        id,
        occupied,
        label: occupied
          ? name + ' (occupied)'
          : (mine ? 'Stand up from ' : 'Sit on ') + name.toLowerCase(),
      }))
    },
    sit(id) {
      const bench = seats.find((b) => b.id === id)
      if (bench) walk(position(bench), bench)
    },
    visitHouse(id) {
      const building = houses.find((h) => h.id === id)
      if (building) walk(position(building), building)
    },
    suspend(value) {
      if (value === conversation) return
      conversation = value
      if (value) {
        stop(true)
        cancelAnimationFrame(frame)
        frame = null
      } else {
        last = null
        schedule()
      }
    },
    visitActor(id, browse = false) {
      const pet = [...pets, ...residents].find((d) => d.id === id)
      if (pet) {
        viewport.focus({ preventScroll: true })
        walk(position(pet), browse && pet.station ? { ...pet, browse } : pet)
      }
    },
    pet(action) {
      if (!selected?.dog) return
      interact(pack, selected.actor, action)
      player.frame = 10
      draw()
      play('pet')
    },
    options({ sprinting, dogsActive, time: choice }) {
      time = choice
      lastTick = -1
      lighting(0)
      run = sprinting
      animals = dogsActive
      if (!animals) endChase(pack)
      if (!animals) for (const a of pack.all) a.frame = 0
      draw()
      schedule()
    },
    setAmbient(value) {
      ambient = value
      if (!value) {
        endChase(pack)
        for (const a of [...npcs, ...pack.all]) a.frame = 0
      }
      schedule()
    },
    setZoom(value) {
      zoom = value
      preview = null
      scene.style.setProperty('--inverse', 1 / desired().scale)
      schedule()
    },
    travelTo(id) {
      viewport.focus({ preventScroll: true })
      walk(points[id])
    },
    returnHome() {
      viewport.focus({ preventScroll: true })
      walk(points.start)
    },
    dismiss() {
      conversation = false
      stop(true)
      proximity()
      viewport.focus({ preventScroll: true })
      last = null
      schedule()
    },
    destroy() {
      saveFarm(farm)
      controller.abort()
      actorChanges.disconnect()
      resizeObserver.disconnect()
      intersection.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
