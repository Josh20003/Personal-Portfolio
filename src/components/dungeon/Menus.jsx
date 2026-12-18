import { reward as harvestReward } from '../../data/harvest'
import { useState } from 'react'
import { classes, trees, skill, scaled, allowed, assign, train, known } from '../../dungeon/skills'
import {
  stats,
  slots,
  supplies,
  colors,
  tiers,
  equip,
  sell,
  forge,
  capacity,
  craft,
  improvePassive,
} from '../../dungeon/items'
import { quests, needed, saveGame, loadGame as loadAdventure } from '../../dungeon/progress'
import { drink, objective } from '../../dungeon/combat'
import { productById } from '../../data/market'
import { ItemIcon } from '../village/Provisions'
import { names, tile } from '../../dungeon/map'
import { play } from '../../utils/SoundManager'
import Icon from '../Icon'
export function Portrait({ job }) {
  return <canvas data-portrait={job} width="72" height="54" aria-hidden="true" />
}
function Stats({ data, job }) {
  return (
    <dl className="d-stats">
      {Object.entries({
        Health: data.hp,
        [classes[job].resource]: data.mp,
        Attack: data.attack,
        Defense: data.defense,
        Agility: data.agility,
        Critical: data.crit + '%',
      }).map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Choose({ s }) {
  const job = s.job,
    hero = classes[job]
  if (s.panel === 'Confirm')
    return (
      <div className="d-confirm" style={{ '--accent': hero.color }}>
        <Portrait job={job} />
        <h2>Are you ready to begin your adventure as a {job}?</h2>
        <p>
          Josh · {hero.weapon} · {hero.role}
        </p>
        {s.saved && (
          <p className="d-warn">
            New Game will replace your level {s.saved.level} {s.saved.job} and all adventure
            progress.
          </p>
        )}
        <div className="d-row">
          <button onClick={() => s.show('Choose')}>Back</button>
          <button className="d-primary" onClick={s.newGame}>
            Confirm Adventure
          </button>
        </div>
      </div>
    )
  if (s.panel === 'Continue')
    return (
      <div className="d-confirm" style={{ '--accent': hero.color }}>
        <div className="d-eyebrow">Pine Ridge · Saved adventure</div>
        <h2>The Adventurer’s Chronicles</h2>
        <Portrait job={job} />
        <h3>
          Level {s.saved.level} {job}
        </h3>
        <p>
          Floor {s.saved.floor} · {names[s.saved.floor - 1]}{' '}
          {s.saved.marks['5-boss'] ? '· Cleared' : ''}
        </p>
        <div className="d-row">
          <button className="d-primary" onClick={() => s.begin(s.saved)}>
            Continue
          </button>
          <button onClick={() => s.show('Choose')}>New Game</button>
          <button onClick={s.exit}>Return to village</button>
        </div>
      </div>
    )
  return (
    <div className="d-choose">
      <div className="d-eyebrow">The Adventurer’s Chronicles</div>
      <h2>Choose your class</h2>
      <div className="d-cards">
        {Object.entries(classes).map(([name, b]) => (
          <button
            key={name}
            className="d-card"
            aria-label={'Preview ' + name}
            aria-pressed={name === job}
            style={{ '--accent': b.color }}
            onClick={() => {
              s.choose(name)
            }}
          >
            <span className="d-rank">{b.difficulty}</span>
            <Portrait job={name} />
            <strong>{name}</strong>
            <span>{b.weapon}</span>
          </button>
        ))}
      </div>
      <div className="d-preview" style={{ '--accent': hero.color }}>
        <div>
          <h3>{hero.role}</h3>
          <p>
            <span className="d-mobile-weapon">{hero.weapon} · </span>
            {hero.style}
          </p>
        </div>
        <Stats job={job} data={hero} />
        <p className="d-spells">
          {trees[job].map((a) => (
            <span key={a.id} title={a.description}>
              {a.icon} {a.name}
            </span>
          ))}
        </p>
      </div>
      <div className="d-row">
        <button onClick={() => (s.saved ? s.show('Continue') : s.exit())}>Back</button>
        <button className="d-primary" onClick={() => s.show('Confirm')}>
          Choose Class <Icon name="arrow" size={15} />
        </button>
      </div>
    </div>
  )
}
export function SkillTree({ p, change }) {
  const list = trees[p.job],
    job = classes[p.job]
  const [selected, choose] = useState(
    list.find((a) => allowed(p, a) && !known(p, a.id))?.id || list[0].id,
  )
  const s = skill(p, selected),
    rank = p.ranks[s.id] || 0,
    stats = scaled(p, s),
    next = scaled(p, s, rank + 1)
  const can = allowed(p, s)
  function improve() {
    if (train(p, s.id)) change(s.name + ' · Rank ' + p.ranks[s.id])
  }
  return (
    <div className="d-tree" style={{ '--accent': job.color }}>
      <h3>{p.job} · Adventurer Skill Tree</h3>
      <p>
        Level {p.level} · {p.points} skill points
      </p>
      <div className="d-branches">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            d="M12 50 37 25 63 50 88 50 37 75Z"
          />
        </svg>
        {list.map((a) => (
          <button
            key={a.id}
            aria-pressed={a === s}
            data-learned={known(p, a.id)}
            data-locked={!allowed(p, a)}
            title={a.name}
            aria-label={a.name}
            onClick={() => choose(a.id)}
          >
            <span>{a.icon}</span>
            <small>
              {p.ranks[a.id] ? '◆ ' + p.ranks[a.id] : allowed(p, a) ? 'Learn' : 'Lv ' + a.level}
            </small>
          </button>
        ))}
      </div>
      <article>
        <h3>
          {s.name} · {s.type}
        </h3>
        <p>{s.description}</p>
        <p>
          Level {s.level} ·{' '}
          {s.requires.length
            ? 'Requires ' + s.requires.map((id) => skill(p, id).name).join(' + ')
            : 'Starter skill'}{' '}
          · Rank {rank}/{s.max}
        </p>
        <p>
          {stats.power ? Math.round(stats.power * 100) + '% attack' : '0.78s invulnerability'} ·{' '}
          {stats.cost} {job.resource} · {stats.cooldown.toFixed(2)}s cooldown · Range {stats.range}
          {stats.radius ? ' · Radius ' + stats.radius : ''}
        </p>
        {rank > 0 && rank < s.max && (
          <p>
            Next rank ·{' '}
            {next.power ? Math.round(next.power * 100) + '% attack' : 'Range ' + next.range} ·{' '}
            {next.cooldown.toFixed(2)}s cooldown
          </p>
        )}
        <div className="d-row">
          {rank < s.max && (
            <button disabled={!can || p.points < s.points} onClick={improve}>
              {rank ? 'Upgrade' : 'Unlock'} · {s.points} point
            </button>
          )}
          {rank > 0 && s.type === 'Active' && (
            <label>
              Hotbar{' '}
              <select
                value={p.slots.indexOf(s.id)}
                onChange={(e) => {
                  if (assign(p, s.id, Number(e.target.value))) change('Hotbar updated')
                }}
              >
                {[1, 2, 3].map((i) => (
                  <option key={i} value={i}>
                    Slot {i}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </article>
      <article>
        <h3>
          {job.passive} · Passive {p.passive}/3
        </h3>
        <p>{job.bonus}</p>
        <button
          disabled={p.passive >= 3 || !p.points}
          onClick={() => {
            if (improvePassive(p)) change(job.passive + ' improved')
          }}
        >
          Improve · 1 point
        </button>
      </article>
    </div>
  )
}
function Inventory({ g, change }) {
  const p = g.p
  const [id, select] = useState(p.bag.at(-1)?.id || 'heal')
  const item = p.bag.find((it) => it.id === id),
    worn = item && p.worn[item.slot] === item.id
  const other = item && p.bag.find((it) => it.id === p.worn[item.slot])
  const food = productById[id] && productById[id].category !== 'Potions'
  return (
    <>
      <div className="d-row">
        <h3>
          {p.bag.length}/{capacity} gear · {p.gold} gold
        </h3>
        <button
          onClick={() => {
            p.bag.sort((a, b) => b.tier - a.tier || a.slot - b.slot)
            change('Sorted by rarity')
          }}
        >
          Sort
        </button>
      </div>
      <div className="d-bag">
        {p.bag.map((it) => (
          <button
            key={it.id}
            title={it.name}
            aria-label={it.name}
            aria-pressed={it === item}
            style={{ color: colors[it.tier] }}
            onClick={() => select(it.id)}
          >
            {it.icon}
            {p.worn[it.slot] === it.id && <small>✓</small>}
          </button>
        ))}
        {Object.entries(supplies)
          .filter(
            ([k]) =>
              !productById[k] || productById[k].category === 'Potions' || p.stock[k] || g.meals[k],
          )
          .map(([k, [name, , icon]]) => (
            <button
              key={k}
              aria-label={name}
              title={name}
              aria-pressed={id === k}
              onClick={() => select(k)}
            >
              {productById[k] ? <ItemIcon id={k} /> : icon}
              <small>{p.stock[k]}</small>
            </button>
          ))}
      </div>
      {Object.entries(g.meals).map(([key, seconds]) => (
        <p key={key}>
          {productById[key].name} · {Math.ceil(seconds)}s left
        </p>
      ))}
      {item ? (
        <article>
          <h3 style={{ color: colors[item.tier] }}>{item.name}</h3>
          <p>
            {tiers[item.tier]} · {slots[item.slot]} · +{item.value} {item.stat}{' '}
            {worn
              ? ' · Equipped'
              : other
                ? ' · ' +
                  (item.value >= other.value ? '+' : '') +
                  (item.value - other.value) +
                  ' vs equipped'
                : ''}
          </p>
          <div className="d-row">
            <button
              onClick={() => {
                equip(p, id)
                change(worn ? 'Unequipped' : 'Equipped')
              }}
            >
              {worn ? 'Unequip' : 'Equip'}
            </button>
            <button
              disabled={worn}
              onClick={() => {
                sell(p, id)
                select('heal')
                change('Sold ' + item.name)
              }}
            >
              Sell · {8 + 9 * item.tier} gold
            </button>
            {item.tier < 4 && (
              <button
                disabled={p.gold < 30 || p.stock.shard < 2 || !p.stock.relic}
                onClick={() => {
                  forge(p, id)
                  change('Forged ' + item.name)
                }}
              >
                Forge · 30 gold, 2 crystals, 1 fragment
              </button>
            )}
          </div>
        </article>
      ) : (
        <article>
          <h3>
            {supplies[id][0]} × {p.stock[id]}
          </h3>
          <p>{supplies[id][1]}</p>
          {(productById[id] || id === 'fury') && (
            <button
              disabled={!p.stock[id] || g.cd.drink > 0 || !!g.meals[id]}
              onClick={() =>
                change(
                  drink(g, id) ? (food ? 'Food eaten' : 'Potion used') : 'Already full or active',
                )
              }
            >
              {food ? 'Eat' : 'Use potion'}
            </button>
          )}
          {(productById[id] || id === 'fury') && g.cd.drink > 0 && (
            <small> Ready after {Math.ceil(g.cd.drink)}s of play</small>
          )}
          {id === 'bone' && (
            <button
              disabled={p.stock.bone < 3}
              onClick={() => {
                if (craft(p)) change('Health potion crafted')
              }}
            >
              Craft · 3 essence
            </button>
          )}
        </article>
      )}
      <h3>Equipment</h3>
      <div className="d-kit">
        {slots.map((slot, i) => (
          <span key={slot}>
            {slot} · {p.bag.find((a) => a.id === p.worn[i])?.name || 'Empty'}
          </span>
        ))}
      </div>
      <small>
        Spare gear sells automatically if the pack is full. A Guardian reward replaces your
        lowest-tier spare.
      </small>
    </>
  )
}
function FloorMap({ g }) {
  const m = g.map
  return (
    <>
      <h3>
        {m.name} · {objective(g)}
      </h3>
      <svg className="d-map" viewBox="0 0 33 23" role="img" aria-label="Dungeon map">
        {m.cells.map((row, y) =>
          row.map(
            (k, x) =>
              k !== '#' &&
              k !== 'X' && (
                <rect
                  key={x}
                  x={x}
                  y={y}
                  width="1.02"
                  height="1.02"
                  fill={k === '~' ? '#29649c' : '.B'.includes(k) ? '#525779' : '#2f2f48'}
                />
              ),
          ),
        )}
        {m.hazards.map((a, i) => (
          <circle key={i} cx={a.x / tile} cy={a.y / tile} r=".6" fill="#eb8045" />
        ))}
        {m.objects
          .filter((a) => a.id !== 'secret')
          .map((a) => (
            <rect
              key={a.id}
              x={a.x / tile - 0.5}
              y={a.y / tile - 0.5}
              width="1"
              height="1"
              fill={a.id === 'exit' ? '#84f7c8' : '#ffd96f'}
            />
          ))}
        {g.enemies
          .filter((e) => e.hp > 0)
          .map((e, i) => (
            <circle key={i} cx={e.point.x / tile} cy={e.point.y / tile} r=".43" fill="#ff667e" />
          ))}
        <circle
          cx={g.hero.point.x / tile}
          cy={g.hero.point.y / tile}
          r=".52"
          fill="#9deaff"
          stroke="white"
          strokeWidth=".15"
        />
      </svg>
      <p>Blue · You • Red · Enemy • Gold · Treasure or lock • Green · Stairs • Orange · Trap</p>
      <p>
        Clear each floor. Use E near a gold crack, chest, gate or staircase. The catacomb key lies
        northeast.
      </p>
    </>
  )
}
export function Camp({ s }) {
  const g = s.game,
    p = g.p,
    st = stats(p),
    panel = s.panel
  const change = (msg) => {
    s.persist()
    s.notify(msg, 'confirm')
    s.update()
  }
  if (panel === 'Defeat' || panel === 'Victory')
    return (
      <div className="d-confirm">
        <div className="d-eyebrow">The Adventurer’s Chronicles</div>
        <h2>{panel === 'Victory' ? 'Sanctuary restored' : 'Fallen in battle'}</h2>
        <Portrait job={p.job} />
        <p>
          {panel === 'Victory'
            ? 'The Guardian is gone. Your legendary weapon awaits in your pack.'
            : 'You lost 6% of your gold. Your level, gear and fallen foes are saved.'}
        </p>
        <div className="d-row">
          <button
            className="d-primary"
            onClick={() => {
              if (panel === 'Victory') {
                s.rewards()
              } else s.begin(p)
            }}
          >
            {panel === 'Victory' ? 'View rewards' : 'Retry checkpoint'}
          </button>
          <button onClick={s.exit}>Return to village</button>
        </div>
      </div>
    )
  return (
    <>
      <div className="d-row d-top">
        <h2>{panel === 'Pause' ? 'Adventure paused' : panel}</h2>
        <button className="d-primary" onClick={() => s.show('')}>
          Resume
        </button>
      </div>
      <div role="navigation" aria-label="Adventure menus" className="d-row d-tabs">
        {['Character', 'Inventory', 'Skills', 'Quests', 'Map', 'Settings', 'Pause'].map((name) => (
          <button key={name} aria-pressed={panel === name} onClick={() => s.show(name)}>
            {name}
          </button>
        ))}
      </div>
      {panel === 'Inventory' ? (
        <Inventory g={g} change={change} />
      ) : panel === 'Skills' ? (
        <SkillTree p={p} change={change} />
      ) : panel === 'Quests' ? (
        <div className="d-quests">
          {quests.map((q) => {
            const total = p.counts[q.stat] || 0,
              done = total >= q.count
            return (
              <article key={q.name}>
                <small>
                  {q.category} · {done ? 'Complete' : 'In progress'}
                </small>
                <h3>{q.name}</h3>
                <p>{q.description}</p>
                <p>
                  {q.objective} · {Math.min(q.count, total)}/{q.count} · {q.reward} gold{' '}
                  {done ? 'awarded' : ''}
                </p>
              </article>
            )
          })}
        </div>
      ) : panel === 'Map' ? (
        <FloorMap g={g} />
      ) : panel === 'Character' ? (
        <>
          <h3>
            Josh · Level {p.level} {p.job}
          </h3>
          <Stats data={st} job={p.job} />
          <p>
            {p.xp}/{needed(p.level)} XP · Speed {st.speed} · {p.points} skill points · {p.gold} gold
          </p>
          <p>
            {trees[p.job]
              .filter((a) => known(p, a.id))
              .map((a) => a.name + ' ' + p.ranks[a.id])
              .join(' · ')}
          </p>
          {p.wheatBrooch && <p>◆ {harvestReward.item} · Pip’s harvest</p>}
          <p>{g.buff > 0 ? 'Ember tonic · ' + Math.ceil(g.buff) + 's' : ''}</p>
        </>
      ) : panel === 'Settings' ? (
        <>
          <h3>Controls & sound</h3>
          <p>
            WASD or arrows to walk · Shift to run · J to attack · 1–4 abilities · K first skill · L
            or Space dodge · E interact · H health · R focus · B tonic · Esc pause
          </p>
          <p>
            I inventory · C character · T skills · M map · Q quests. Tap a foe to aim and fire. Hold
            the first ability for repeated attacks. Drag the stick to move.
          </p>
          <button
            onClick={() => document.querySelector('button[aria-label="Audio settings"]')?.click()}
          >
            Audio settings
          </button>
        </>
      ) : (
        <>
          <h3>
            Floor {p.floor} · {g.map.name}
          </h3>
          <p>
            {objective(g)} · Level {p.level} {p.job} · {p.gold} gold
          </p>
          <p>
            Continue from this floor’s entrance with defeated foes, opened chests and equipment
            saved.
          </p>
          <div className="d-row">
            <button onClick={() => s.persist(true)}>Save game</button>
            <button onClick={s.exit}>Return to village</button>
          </div>
        </>
      )}
    </>
  )
}
export function VillageTraining() {
  const [p, set] = useState(() => loadAdventure())
  const [message, tell] = useState('')
  if (!p) return <p>Visit the dungeon at Pine Ridge to choose a class.</p>
  return (
    <>
      <SkillTree
        p={p}
        change={(msg) => {
          saveGame(p)
          set({ ...p })
          tell(msg)
          play('crystal')
        }}
      />
      <p role="status">{message}</p>
    </>
  )
}
