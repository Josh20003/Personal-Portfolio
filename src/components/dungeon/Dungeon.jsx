import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { session, mount } from '../../dungeon/session'
import { classes, equipped, scaled } from '../../dungeon/skills'
import { needed } from '../../dungeon/progress'
import { nearest, objective } from '../../dungeon/combat'
import { stats } from '../../dungeon/items'
import { Choose, Camp, Portrait } from './Menus'
import Icon from '../Icon'
import './Dungeon.css'

function Bar({ name, value, max, tint }) {
  return (
    <span
      className="d-meter"
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
    >
      <i style={{ width: (100 * value) / max + '%', background: tint }} />
      <small>
        {Math.ceil(value)} / {max}
      </small>
    </span>
  )
}
function Stick({ s }) {
  function move(e) {
    const el = e.currentTarget
    if (!el.hasPointerCapture(e.pointerId)) return
    const b = el.getBoundingClientRect(),
      x = ((e.clientX - b.x) / b.width) * 2 - 1,
      y = ((e.clientY - b.y) / b.height) * 2 - 1
    const d = Math.max(1, Math.hypot(x, y))
    s.joystick(d === 1 && Math.hypot(x, y) < 0.13 ? [0, 0] : [x / d, y / d])
    el.firstChild.style.translate = s.stick.map((n) => n * 65 + '%').join(' ')
  }
  return (
    <div
      className="d-stick"
      role="group"
      aria-label="Move and aim"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onLostPointerCapture={(e) => {
        s.joystick([0, 0])
        e.currentTarget.firstChild.style.translate = '0 0'
      }}
    >
      <b />
    </div>
  )
}
const actions = {
  exit: 'Descend',
  key: 'Take key',
  gate: 'Open gate',
  secret: 'Reveal path',
  loot: 'Open chest',
  treasure: 'Take treasure',
  boss: 'Claim reward',
}
function Hud({ s }) {
  const g = s.game,
    p = g.p,
    b = classes[p.job],
    st = stats(p),
    target = nearest(g),
    boss = g.enemies.find((e) => e.kind === 'guardian' && e.hp > 0)
  return (
    <>
      <div className="d-hud">
        <button
          className="d-vitals"
          aria-label="Character status"
          onClick={() => s.show('Character')}
        >
          <div className="d-face">
            <Portrait job={p.job} />
            <span>{p.level}</span>
          </div>
          <div>
            <strong>Josh · {p.job}</strong>
            <Bar name="Health" value={p.hp} max={st.hp} tint="#da4553" />
            <Bar
              name={b.resource}
              value={p.mp}
              max={st.mp}
              tint={p.job === 'Mage' ? '#358fff' : '#249e7e'}
            />
          </div>
        </button>
        <div className="d-tools">
          <button onClick={() => s.show('Map')} aria-label="Dungeon map" title="Map (M)">
            <Icon name="map" size={17} />
            <span>F{p.floor}</span>
          </button>
          <button onClick={() => s.show('Quests')} aria-label="Dungeon quests" title="Quests (Q)">
            <Icon name="book" size={17} />
            <span>{p.gold} G</span>
          </button>
          <button aria-label="Pause adventure" onClick={() => s.show('Pause')}>
            <Icon name="pause" size={18} />
          </button>
        </div>
      </div>
      {boss ? (
        <div className="d-boss">
          <strong>
            Ancient Dungeon Guardian ·{' '}
            {boss.state === 'intro' ? 'Awakening' : 'Phase ' + boss.phase}
          </strong>
          <Bar name="Guardian" value={boss.hp} max={boss.max} tint="#e33951" />
        </div>
      ) : (
        <div className="d-goal">{objective(g)}</div>
      )}
      {g.state === 'stairs' && <div className="d-stairs">{g.map.name}</div>}
      {s.waiting && !s.toast && (
        <div className="d-toast d-hint" role="status">
          Move with WASD or tap the floor. Hold J or tap a foe to attack.
        </div>
      )}
      <Stick s={s} />
      <div className="d-actions">
        <button aria-label="Inventory" title="Inventory (I)" onClick={() => s.show('Inventory')}>
          <Icon name="bag" size={19} />
        </button>
        <button
          title="Adventurer skills (T)"
          aria-label="Adventurer skills"
          onClick={() => s.show('Skills')}
        >
          ✦{p.points > 0 && <small>{p.points}</small>}
        </button>
        {['heal', 'focus'].map((id, i) => (
          <button
            key={id}
            aria-label={i ? 'Mana potion' : 'Health potion'}
            disabled={!!g.cd.drink || !p.stock[id]}
            className={'d-vial ' + id}
            title={i ? 'Mana potion (R)' : 'Health potion (H)'}
            onClick={() => s.act(i ? 'r' : 'h')}
          >
            <i />
            <small>{p.stock[id]}</small>
          </button>
        ))}
      </div>
      <div className="d-bar">
        {['j', '1', '2', '3', '4', ' '].map((key, i) => {
          const a =
            i === 5
              ? { name: 'Dodge', id: 'dodge', cost: 0, cooldown: 1.25, icon: '»' }
              : equipped(p, i)
          const left = a ? g.cd[a.id] || 0 : 0,
            info = a && i !== 5 ? scaled(p, a) : a
          const name = a ? a.name : 'Locked slot ' + i
          return (
            <button
              key={key}
              className={'d-key ' + (a ? '' : 'unlearned')}
              title={
                i === 5
                  ? 'Dodge · Space or L'
                  : name + (a && a.cost ? ' · ' + info.cost + ' ' + b.resource : '')
              }
              aria-label={name}
              aria-disabled={!a || left > 0 || p.mp < info?.cost}
              onPointerDown={(e) => {
                if (i === 0) {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  s.hold(true)
                  s.act('j')
                }
              }}
              onLostPointerCapture={() => {
                if (i === 0) s.hold(false)
              }}
              onClick={(e) => {
                if (!a) s.show('Skills')
                else if (i !== 0 || !e.detail) s.act(key)
              }}
            >
              <kbd>{i === 5 ? 'Space' : key.toUpperCase()}</kbd>
              {a ? a.icon : <Icon name="lock" size={15} />}
              {!!a?.cost && <small>{info.cost}</small>}
              {left > 0 && (
                <b style={{ '--left': Math.min(100, (left / info.cooldown) * 100) + '%' }}>
                  {left.toFixed(1)}
                </b>
              )}
            </button>
          )
        })}
      </div>
      {target && (
        <button className="d-use" onClick={() => s.act('e')}>
          <kbd>E</kbd>
          {actions[target.id]}
        </button>
      )}
      <div
        className="d-xp"
        role="progressbar"
        aria-label="Experience"
        aria-valuenow={p.xp}
        aria-valuemax={needed(p.level)}
      >
        <i style={{ width: (100 * p.xp) / needed(p.level) + '%' }} />
      </div>
    </>
  )
}
export default function Dungeon({ leave, blocked }) {
  const [s] = useState(session)
  const root = useRef(null)
  useSyncExternalStore(s.subscribe, s.snapshot)
  const panel = s.panel
  const exit = useRef(leave)
  useLayoutEffect(() => {
    exit.current = leave
  }, [leave])
  useLayoutEffect(() => mount(root.current, s, () => exit.current()), [s])
  useLayoutEffect(() => {
    if (blocked) {
      s.release()
      return
    }
    const el = root.current.querySelector('.d-panel') || root.current
    el.scrollTo(0, 0)
    el.focus({ preventScroll: true })
  }, [blocked, panel, s])
  return (
    <div
      className="chronicles"
      ref={root}
      inert={blocked}
      role="region"
      aria-label="The Adventurer’s Chronicles"
      tabIndex={0}
      data-panel={panel}
      style={{ '--accent': classes[s.job].color }}
      onClick={(e) => {
        if (!s.panel && e.target.closest('button')) root.current.focus({ preventScroll: true })
      }}
    >
      <canvas className="adventure-stage" aria-label="Dungeon floor" />
      {panel === 'Leaving' ? null : panel ? (
        <div className="d-screen">
          <div className="d-panel" key={panel} role="dialog" aria-label={panel} tabIndex={-1}>
            {['Choose', 'Confirm', 'Continue'].includes(panel) ? <Choose s={s} /> : <Camp s={s} />}
          </div>
        </div>
      ) : (
        <Hud s={s} />
      )}
      {s.toast && !(!panel && s.game?.enemies.some((e) => e.state === 'intro')) && (
        <div className="d-toast" role="status">
          {s.toast}
        </div>
      )}
    </div>
  )
}
