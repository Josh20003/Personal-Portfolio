import { useLayoutEffect, useRef, useState } from 'react'
import { products, purchase, remaining } from '../../data/market'
import { loadGame, saveGame } from '../../dungeon/progress'
import { play } from '../../utils/SoundManager'
import Icon from '../Icon'
import { ItemIcon, MerchantPortrait } from './Provisions'
import './MerchantShop.css'

const categories = ['All', 'Food', 'Ingredients', 'Potions']

export default function MerchantShop({ npc, close, visitDungeon }) {
  const [hero, setHero] = useState(loadGame)
  const [category, setCategory] = useState('All')
  const [item, setItem] = useState(products[0])
  const [details, setDetails] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [quote, setQuote] = useState(null)
  const [message, setMessage] = useState('')
  const [paid, setPaid] = useState(false)
  const list = useRef(null)
  const detail = useRef(null)
  const stock = (product) => remaining(hero?.market, product, npc.day)
  const available = stock(item)
  const cost = quantity * item.price
  const short = hero && hero.gold < cost
  const options = products.filter((p) => category === 'All' || p.category === category)

  useLayoutEffect(() => {
    if (details && !list.current.clientWidth) detail.current.focus({ preventScroll: true })
    else if (
      !details &&
      !detail.current.clientWidth &&
      detail.current.contains(document.activeElement)
    )
      list.current.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true })
  }, [details])

  function reset(n) {
    setQuantity(n)
    setQuote(null)
    setPaid(false)
    setMessage('')
  }
  function select(product, open) {
    reset(1)
    setItem(product)
    setDetails(open)
    if (open) {
      detail.current.scrollTop = 0
    }
  }
  function back() {
    reset(1)
    setDetails(false)
  }
  function confirm(event) {
    // Ignore a second activation in the same render, including a double tap.
    event.currentTarget.disabled = true
    detail.current.focus({ preventScroll: true })
    const current = loadGame()
    const error = purchase(current, quote, npc)
    setHero(current)
    reset(1)
    if (error) {
      setMessage(error)
      return
    }
    const saved = saveGame(current)
    setPaid(true)
    setMessage(
      'Purchase successful! ' +
        quantity +
        ' × ' +
        item.name +
        ' added.' +
        (saved ? '' : ' Session only.'),
    )
    play('loot')
  }
  return (
    <dialog
      open
      className="market-shop"
      aria-labelledby="shop-title"
      data-details={details}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        if (quote) {
          setQuote(null)
          detail.current.focus({ preventScroll: true })
        } else if (!list.current.clientWidth) back()
        else close()
      }}
    >
      <div className="shop-heading">
        <MerchantPortrait action={paid ? 'pay' : 'idle'} still={npc.stillMarket} />
        <div>
          <h2 id="shop-title">Nico’s Stall</h2>
          <small>
            {npc.phase === 'sunset'
              ? 'Closing soon · Open until nightfall'
              : 'Fresh goods every morning'}
          </small>
        </div>
        <strong className="shop-gold">
          <ItemIcon id="coin" />
          {hero?.gold ?? 0} gold
        </strong>
        <button autoFocus aria-label="Close shop" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="shop-tabs" role="group" aria-label="Item categories">
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              setCategory(c)
              select(
                products.find((p) => c === 'All' || p.category === c),
                false,
              )
              list.current.scrollTop = 0
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="shop-content">
        <div className="shop-shelves" ref={list}>
          {options.map((product) => {
            const left = stock(product)
            return (
              <button
                key={product.id}
                aria-pressed={item === product}
                onClick={() => select(product, true)}
              >
                <ItemIcon id={product.id} />
                <span>
                  <strong>{product.name}</strong>
                  <small>
                    <b>{product.price} gold</b> · {left ? left + ' left' : 'Sold out'}
                  </small>
                </span>
              </button>
            )
          })}
        </div>
        <div className="shop-detail" ref={detail} tabIndex={-1} aria-label="Item details">
          <button className="shop-back" onClick={back}>
            <Icon name="turn" size={14} /> Back to items
          </button>
          <div className="shop-item">
            <div className="shop-art">
              <ItemIcon id={item.id} />
            </div>
            <div>
              <small>
                {item.category} · {item.price} gold each
              </small>
              <h3>{item.name}</h3>
            </div>
          </div>
          <p>{item.description}</p>
          <div className="shop-stock">
            <span>
              In stock <b>{available}</b>
            </span>
            <span>
              In pack <b>{hero?.stock[item.id] ?? 0}</b>
            </span>
          </div>
          <div className="shop-order" key={item.id}>
            {quote ? (
              <>
                <strong>
                  Buy {quantity} × {item.name} for {cost} gold?
                </strong>
                <p>Balance after purchase · {hero.gold - cost} gold</p>
                <div className="shop-actions">
                  <button
                    className="secondary"
                    autoFocus
                    onClick={() => {
                      detail.current.focus({ preventScroll: true })
                      setQuote(null)
                    }}
                  >
                    Cancel
                  </button>
                  <button className="primary" onClick={confirm}>
                    Confirm
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="shop-quantity">
                  <div>
                    <button
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => reset(quantity - 1)}
                    >
                      <Icon name="minus" size={17} />
                    </button>
                    <strong aria-label="Quantity">{available ? quantity : 0}</strong>
                    <button
                      aria-label="Increase quantity"
                      disabled={quantity >= available}
                      onClick={() => reset(quantity + 1)}
                    >
                      <Icon name="plus" size={17} />
                    </button>
                  </div>
                  <b>Total · {available ? cost : 0} gold</b>
                </div>
                <p role="status" className={paid ? 'shop-paid' : 'shop-note'}>
                  {message ||
                    (!hero
                      ? 'Choose a class in the dungeon to start earning gold.'
                      : !available
                        ? 'Out of stock!'
                        : short
                          ? 'Not enough gold!'
                          : 'Use in your dungeon inventory.')}
                </p>
                {hero ? (
                  <button
                    className="primary"
                    disabled={!available || short}
                    onClick={() =>
                      setQuote({ id: item.id, quantity, revision: hero.market.revision })
                    }
                  >
                    <Icon name="bag" size={17} />
                    {available ? 'Buy' : 'Out of stock'}
                  </button>
                ) : (
                  <button className="primary" onClick={visitDungeon}>
                    Visit dungeon <Icon name="arrow" size={16} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
