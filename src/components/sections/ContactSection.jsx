import { useState } from 'react'
import { profile } from '../../data/profile'
import { safeLink } from '../../utils/links'
import Icon from '../Icon'
import './ContactSection.css'

export default function ContactSection() {
  const [feedback, setFeedback] = useState('')
  const { name, headline, location, email, phone, github, linkedin, links } = profile
  function compose(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const body =
      fields.get('message').trim() +
      '\n\n' +
      fields.get('name').trim() +
      ' <' +
      fields.get('email') +
      '>'
    window.location.href =
      'mailto:' +
      email +
      '?subject=' +
      encodeURIComponent('Portfolio inquiry from ' + fields.get('name').trim()) +
      '&body=' +
      encodeURIComponent(body)
    setFeedback('Review and send the draft in your email app. You can also copy the address above.')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Email copied.')
    } catch {
      setFeedback('Clipboard unavailable. Select the address above to copy it.')
    }
  }
  return (
    <div className="contact panel">
      <h3>Have a project in mind?</h3>
      <p>
        {name} · {headline}
        <br />
        {location}
      </p>
      <div className="contact-row">
        <a href={'mailto:' + email}>
          <Icon name="mail" />
          {email}
        </a>
        <button className="secondary" onClick={copy} aria-label="Copy email">
          <Icon name="copy" size={17} /> Copy
        </button>
        <a href={'tel:' + phone}>
          <Icon name="phone" />
          {phone}
        </a>
      </div>
      <p role="status">{feedback}</p>
      <div className="channels">
        {safeLink(github) && (
          <a href={github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" />
            {github.replace('https://', '')}
          </a>
        )}
        {[{ name: 'LinkedIn', url: linkedin }, ...links].map(
          ({ name, url }) =>
            safeLink(url) && (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {name}
                <Icon name="external" size={16} />
              </a>
            ),
        )}
      </div>
      <form className="guild-letter" onSubmit={compose}>
        <label>
          Your name
          <input name="name" autoComplete="name" required maxLength={80} pattern=".*[^ ]+.*" />
        </label>
        <label>
          Your email
          <input name="email" type="email" autoComplete="email" required maxLength={160} />
        </label>
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            required
            maxLength={1200}
            onChange={(e) =>
              e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please enter a message.')
            }
          />
        </label>
        <button className="secondary" type="submit">
          Open email app
        </button>
      </form>
    </div>
  )
}
