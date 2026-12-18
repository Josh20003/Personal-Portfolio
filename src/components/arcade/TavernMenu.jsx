import { useLayoutEffect, useRef, useState } from 'react'
import { loadGame, saveGame } from '../../dungeon/progress'
import { tavernMenu, orderIssue, serve } from '../../dungeon/tavern'
import { play } from '../../utils/SoundManager'
import Icon from '../Icon'
import CharacterSprite from '../village/CharacterSprite'
import { ItemIcon } from '../village/Provisions'
import './TavernMenu.css'

function Illustration({ id }) {
  return (
    <span className="tavern-art" data-item={id} aria-hidden="true">
      <span className="tavern-object" />
    </span>
  )
}

function Price({ amount }) {
  return amount ? (
    <span className="tavern-price">
      <ItemIcon id="coin" />
      {amount} gold
    </span>
  ) : (
    <span className="tavern-free">On the house</span>
  )
}

function TavernCard({ item, select }) {
  const action = item.id === 'rest' ? 'Rest' : item.pack ? 'Buy' : 'Order'
  return (
    <button
      className="tavern-card"
      data-service={item.id === 'rest' || undefined}
      aria-label={item.id === 'rest' ? item.name : action + ' ' + item.name}
      aria-describedby={'info-' + item.id + ' price-' + item.id}
      onClick={select}
    >
      <Illustration id={item.id} />
      <span className="tavern-copy">
        <strong>{item.name}</strong>
        <span id={'info-' + item.id}>{item.description}</span>
      </span>
      <span className="tavern-foot">
        <span id={'price-' + item.id}>
          <Price amount={item.price} />
        </span>
        <span className="tavern-action">
          {action}
          <Icon name="turn" size={14} />
        </span>
      </span>
    </button>
  )
}

function Confirmation({ item, hero, cancel, confirm }) {
  const [quantity, setQuantity] = useState(1)
  const issue = orderIssue(hero, item, quantity)
  const total = item.price * quantity
  return (
    <div className="tavern-confirm" role="group" aria-labelledby="order-title">
      <Illustration id={item.id} />
      <div className="tavern-ticket">
        <h3 id="order-title">{item.name}</h3>
        <p>{item.description}</p>
        {item.pack && !issue && (
          <div className="tavern-count">
            <span>
              {item.price} gold each<small>In pack · {hero.stock[item.id]}</small>
            </span>
            <button
              aria-label="Decrease quantity"
              disabled={quantity === 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              <Icon name="minus" size={16} />
            </button>
            <b aria-label="Quantity">{quantity}</b>
            <button
              aria-label="Increase quantity"
              disabled={!!orderIssue(hero, item, quantity + 1)}
              onClick={() => setQuantity(quantity + 1)}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
        )}
        <div className="tavern-total">
          <span>{item.price ? 'Total' : 'Served here'}</span>
          <Price amount={total} />
        </div>
        {issue && <p role="alert">{issue}</p>}
        <div className="tavern-choice">
          <button autoFocus onClick={cancel}>
            Cancel
          </button>
          <button
            disabled={!!issue}
            className="tavern-action"
            onClick={(e) => {
              e.currentTarget.disabled = true
              confirm(quantity)
            }}
          >
            Confirm{item.id === 'rest' ? ' rest' : item.pack ? '' : ' order'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TavernMenu({ close }) {
  const [hero, setHero] = useState(loadGame)
  const [section, setSection] = useState(tavernMenu[0])
  const [item, setItem] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const panel = useRef(null)
  const trigger = useRef(null)
  const list = useRef(null)
  useLayoutEffect(() => {
    if (!item) (trigger.current || panel.current).focus({ preventScroll: true })
  }, [item])
  function dismiss() {
    const el = panel.current
    if (el.closest('[data-still=true]') || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return close()
    if (el.dataset.closing) return
    el.dataset.closing = 'true'
    el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(6px)' }], {
      duration: 130,
      fill: 'forwards',
    }).onfinish = close
  }
  function confirm(quantity) {
    const current = loadGame()
    const issue = serve(current, item, quantity)
    setHero(current)
    if (issue) {
      setReceipt({ error: true, text: issue })
      setItem(null)
      return
    }
    const saved = !item.price || saveGame(current)
    const message = item.pack
      ? quantity + ' × ' + item.name + ' added to your pack.'
      : item.price
        ? 'You rested. Health and energy restored.'
        : item.name + ' coming right up!'
    setReceipt({ paid: !!item.price, text: message + (saved ? '' : ' Session only.') })
    setItem(null)
    play(item.pack ? 'loot' : 'eat')
  }
  const note = item ? '' : orderIssue(hero, section.items[0], 1)
  return (
    <div
      className="academy-overlay tavern-shade"
      onKeyDown={(e) => {
        if (e.key === 'Tab') {
          const controls = [...panel.current.querySelectorAll('button:enabled')].filter(
            (button) => button.getClientRects().length,
          )
          const edge = e.shiftKey ? controls[0] : controls.at(-1)
          if (e.target === edge || e.target === panel.current) {
            e.preventDefault()
            controls.at(e.shiftKey ? -1 : 0).focus()
          }
          return
        }
        if (e.key !== 'Escape' || e.repeat) return
        e.preventDefault()
        if (item) setItem(null)
        else dismiss()
      }}
    >
      <div
        className="academy-panel bartender"
        ref={panel}
        role="dialog"
        aria-labelledby="tavern-name"
        tabIndex={-1}
      >
        <div className="tavern-host">
          <span className="tavern-portrait">
            <CharacterSprite id="scout" />
          </span>
          <div className="tavern-greeting">
            <h2 id="tavern-name">Bartender</h2>
            <p
              role="status"
              data-receipt={
                receipt && !receipt.error
                  ? 'success'
                  : note || receipt?.error
                    ? 'warning'
                    : undefined
              }
            >
              {receipt?.text || note || 'Welcome to the tavern! What can I get you?'}
            </p>
          </div>
          <div
            className="tavern-purse"
            data-long={hero?.gold >= 10000 || undefined}
            aria-label={(hero?.gold ?? 0) + ' gold'}
            data-purchase={receipt?.paid || undefined}
          >
            <ItemIcon id="coin" />
            {hero?.gold ?? 0}
            <span> gold</span>
          </div>
          <button aria-label="Close station" onClick={dismiss}>
            <Icon name="close" />
          </button>
        </div>
        <div className="tavern-label">
          <h3>The Tavern Menu</h3>
          <p>Fresh food, refreshing drinks, and supplies for your next adventure.</p>
        </div>
        {!item && (
          <div className="tavern-tabs" role="group" aria-label="Menu categories">
            {tavernMenu.map((tab) => (
              <button
                key={tab.name}
                aria-pressed={section === tab}
                aria-label={tab.name}
                onClick={() => {
                  setSection(tab)
                  setReceipt(null)
                  list.current.scrollTop = 0
                  play('select')
                }}
              >
                <Icon name={tab.icon} size={17} />
                <span>{tab.name}</span>
                <span>{tab.short}</span>
              </button>
            ))}
          </div>
        )}
        <div ref={list} className="tavern-list" hidden={!!item}>
          <div key={section.name} className="tavern-grid">
            {section.items.map((dish) => (
              <TavernCard
                key={dish.id}
                item={dish}
                select={(e) => {
                  trigger.current = e.currentTarget
                  setReceipt(null)
                  setItem(dish)
                  play('select')
                }}
              />
            ))}
          </div>
        </div>
        {item && (
          <div className="tavern-review">
            <Confirmation item={item} hero={hero} cancel={() => setItem(null)} confirm={confirm} />
          </div>
        )}
      </div>
    </div>
  )
}
