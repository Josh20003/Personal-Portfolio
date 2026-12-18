import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { goal, reward } from '../../data/harvest'
import { clips } from '../../data/dogs'
import CharacterSprite from './CharacterSprite'
import Icon from '../Icon'
import LoadBoundary from '../LoadBoundary'
import { MerchantPortrait } from './Provisions'
const MerchantShop = lazy(() => import('./MerchantShop'))

function DogVisit({ dog, onAction, close }) {
  const [action, setAction] = useState(dog.sleeping ? 'sleep' : 'greeting')
  const clip = { sleep: 'sleep', greeting: 'look', pet: 'happy', wake: 'stretch' }[action]
  const row = clips.indexOf(clip) * 4
  const next = action === 'sleep' ? 'wake' : 'pet'
  const text = dog.text[action]
  return (
    <>
      <div
        className="pet-portrait"
        data-action={action}
        data-still={dog.still || undefined}
        style={{
          '--row': (100 * row) / (clips.length * 4 - 1) + '%',
          '--duration': action === 'pet' ? '.9s' : '2s',
        }}
      >
        <CharacterSprite id={dog.id} />
      </div>
      <p id="speech" aria-live="polite">
        {text}
      </p>
      <div className="dog-options">
        {action !== 'pet' && (
          <button className="secondary" onClick={close}>
            {action === 'sleep' ? 'Let him sleep' : 'Leave'}
          </button>
        )}
        <button
          className="primary"
          onClick={() => {
            if (action === 'pet') return close()
            onAction(next)
            setAction(next)
          }}
        >
          {action === 'pet' ? 'Back to village' : (next === 'wake' ? 'Wake ' : 'Pet ') + dog.name}
          <Icon name={action === 'pet' ? 'arrow' : 'heart'} size={18} />
        </button>
      </div>
    </>
  )
}
export default function Dialogue({ npc, onDismiss, onAction }) {
  const dialog = useRef(null)
  const [line, setLine] = useState(0)
  const [browse, setBrowse] = useState(!!npc.browse)
  const closed = npc.phase === 'night'
  const merchant = !!npc.station
  useEffect(() => {
    const el = dialog.current
    el?.querySelector('button').focus({ preventScroll: true })
  }, [])
  function close() {
    onDismiss()
  }
  if (merchant && browse && !closed)
    return (
      <LoadBoundary name="Nico’s stall" onClose={close}>
        <Suspense
          fallback={
            <div className="panel" role="status">
              Opening Nico’s stall…
            </div>
          }
        >
          <MerchantShop npc={npc} close={close} visitDungeon={() => onAction('dungeon')} />
        </Suspense>
      </LoadBoundary>
    )
  const last = closed || npc.quest === goal || line === npc.lines?.length - 1
  return (
    <dialog
      open
      className={'dialogue' + (npc.dog ? ' pet' : npc.id === 'farmer' ? ' farm-dialog' : '')}
      ref={dialog}
      aria-labelledby="speaker"
      aria-describedby="speech"
      onKeyDown={(e) => {
        if (merchant && !closed && e.key.toLowerCase() === 'e' && !e.repeat) setBrowse(true)
        if (e.key !== 'Escape') return
        e.preventDefault()
        close()
      }}
    >
      <div className="speaker">
        {merchant ? (
          <MerchantPortrait action={closed ? 'rest' : 'wave'} still={npc.stillMarket} />
        ) : (
          !npc.dog && <CharacterSprite id={npc.id} />
        )}
        <div>
          <h2 id="speaker">{npc.name}</h2>
          <span>{npc.breed ?? npc.role}</span>
        </div>
        <button aria-label="Close conversation" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {npc.dog ? (
        <DogVisit dog={npc} close={close} onAction={onAction} />
      ) : (
        <>
          <p id="speech" aria-live="polite">
            {closed
              ? 'The stall is closed for the night. Come back in the morning for fresh bread!'
              : npc.phase === 'sunset' && !line
                ? 'I’m closing soon. Would you like anything before nightfall?'
                : npc.lines[line]}
          </p>
          {merchant && !closed && (
            <button className="primary browse-shop" onClick={() => setBrowse(true)}>
              <kbd>E</kbd> Browse shop
            </button>
          )}
          {npc.id === 'farmer' && (
            <div className="harvest-card">
              <strong>
                <Icon name="wheat" size={20} />
                {npc.quest === goal ? reward.item : 'Help Pip harvest the wheat'}
              </strong>
              {npc.quest === goal ? (
                <span>
                  {goal} bundles gathered · +{reward.xp} XP · +{reward.gold} gold
                </span>
              ) : (
                <>
                  <span>
                    Gather {goal} bundles by tapping ripe wheat or using Gather wheat. You’ll walk
                    to each patch.
                  </span>
                  <small>
                    {reward.xp} XP · {reward.gold} gold · {reward.item}
                  </small>
                  <button className="primary" onClick={() => onAction('harvest')}>
                    {npc.quest < 0 ? 'Help Pip' : 'Gather wheat · ' + npc.quest + '/' + goal}
                    <Icon name="arrow" size={16} />
                  </button>
                </>
              )}
            </div>
          )}
          <button
            className={npc.id === 'farmer' || merchant ? 'secondary' : 'primary'}
            onClick={() => (last ? close() : setLine(line + 1))}
          >
            {last ? 'Say goodbye' : 'Next'}
            <Icon name="arrow" size={16} />
          </button>
        </>
      )}
    </dialog>
  )
}
