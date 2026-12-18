import { productById, products } from '../../data/market'
import { merchantClips } from '../../world/merchant'
import './Provisions.css'

export function ItemIcon({ id }) {
  const index = id === 'coin' ? products.length : productById[id].icon
  return (
    <i
      className="item-pixel"
      aria-hidden="true"
      style={{
        backgroundSize: (products.length + 1) * 100 + '% 100%',
        backgroundPosition: (100 * index) / products.length + '% 0',
      }}
    />
  )
}

export function MerchantPortrait({ action, still }) {
  const row = (clip) => (100 * merchantClips.indexOf(clip)) / (merchantClips.length - 1) + '%'
  return (
    <span
      key={action}
      className="merchant-face"
      aria-hidden="true"
      data-action={still ? 'still' : action}
      style={{ '--pose': row(action), '--count': row('count') }}
    />
  )
}

export function FoodStall() {
  return (
    <>
      <span className="sprite" aria-hidden="true" />
      <span className="stall-front" aria-hidden="true" />
      <span className="stall-awning" aria-hidden="true" />
      <span className="stall-board" aria-hidden="true">
        <ItemIcon id="bread" />
      </span>
      <span className="stall-goods" aria-hidden="true">
        <ItemIcon id="bread" />
        <ItemIcon id="apple" />
        <ItemIcon id="carrot" />
      </span>
      <span className="stall-dust" aria-hidden="true" />
    </>
  )
}
