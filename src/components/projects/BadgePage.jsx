import { useLayoutEffect, useRef, useState } from 'react'
import { badgeSlots } from '../../data/badges'
import { safeLink } from '../../utils/links'
import Icon from '../Icon'
import './BadgePage.css'

function BadgeArt({ badge }) {
  if (!badge.viewBox) return <img className="badge-art" src={badge.image} alt={badge.title} />
  return (
    <svg className="badge-art" role="img" aria-label={badge.title} viewBox={badge.viewBox}>
      <image href={badge.image} width="925" height="144" />
    </svg>
  )
}

function BadgeDetails({ badge, onClose }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="badge-dialog"
      aria-labelledby="badge-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close()
      }}
    >
      <div>
        <button
          type="button"
          className="control"
          aria-label="Close badge details"
          onClick={() => dialog.current.close()}
        >
          <Icon name="close" />
        </button>
        <BadgeArt badge={badge} />
        <span className="badge-type">{badge.type}</span>
        <h3 id="badge-title">{badge.title}</h3>
        <dl>
          <dt>Issuer</dt>
          <dd>{badge.issuer}</dd>
          <dt>Category</dt>
          <dd>{badge.category}</dd>
          <dt>Status</dt>
          <dd className="badge-status">
            <Icon name="check" size={16} />
            {badge.status}
          </dd>
          {badge.date && (
            <>
              <dt>Date</dt>
              <dd>{badge.date}</dd>
            </>
          )}
        </dl>
        <p>{badge.fullDescription}</p>
        {safeLink(badge.credentialUrl, true) && (
          <a href={badge.credentialUrl} target="_blank" rel="noopener noreferrer">
            Verify credential <Icon name="external" size={16} />
          </a>
        )}
      </div>
    </dialog>
  )
}

export default function BadgePage({ entries }) {
  const [selected, setSelected] = useState(null)
  return (
    <>
      <div className="badge-grid">
        {entries.map((badge) => (
          <button
            key={badge.id}
            type="button"
            aria-label={badge.title}
            aria-haspopup="dialog"
            onClick={() => setSelected(badge)}
          >
            <span className="badge-mount">
              <BadgeArt badge={badge} />
            </span>
            <strong>{badge.shortTitle}</strong>
            <span>{badge.issuer}</span>
            <span className="badge-status">
              <Icon name="check" size={14} />
              {badge.status}
            </span>
          </button>
        ))}
        {Array.from({ length: badgeSlots - entries.length }, (_, i) => (
          <span key={i} className="badge-empty" aria-hidden="true" />
        ))}
      </div>
      {selected && <BadgeDetails badge={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
