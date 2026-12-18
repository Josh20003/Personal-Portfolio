import { useState } from 'react'
import { profile } from '../../data/profile'
import { safeLink } from '../../utils/links'
import Icon from '../Icon'
import ContactScene from './ContactScene.jsx'
import './ContactSection.css'

export default function ContactSection({ classic }) {
  const [feedback, setFeedback] = useState('')
  const { name, headline, location, email, github, linkedin, links } = profile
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
      {!classic && <ContactScene />}
      <h3>Have a project in mind?</h3>
      {!classic && (
        <p className="contact-intro">
          Let’s build something amazing together! Feel free to reach out for collaborations, project
          ideas, or opportunities.
        </p>
      )}
      <p className="contact-identity">
        {classic ? name : <strong>{name}</strong>} · {headline}
        <br />
        {!classic && <Icon name="pin" size={17} />}
        {location}
      </p>
      <div className="contact-row">
        <a href={'mailto:' + email}>
          <Icon name="mail" />
          {email}
        </a>
        <button className="secondary" onClick={copy} aria-label="Copy email" title="Copy email">
          <Icon name="copy" size={17} /> Copy
        </button>
      </div>
      <p role="status">{feedback}</p>
      <div className="channels">
        {safeLink(github) && (
          <a href={github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" />
            {github.replace('https://', '')}
            {!classic && <Icon name="external" size={16} />}
          </a>
        )}
        {[{ name: 'LinkedIn', url: linkedin }, ...links].map(
          ({ name, url }) =>
            safeLink(url) && (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {!classic && url === linkedin && <Icon name="linkedin" />}
                {name}
                <Icon name="external" size={16} />
              </a>
            ),
        )}
      </div>
      <form className="guild-letter" onSubmit={compose}>
        <label>
          <span>{!classic && <Icon name="user" size={17} />}Your name</span>
          <input
            placeholder={classic ? undefined : 'Enter your name'}
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            pattern=".*[^ ]+.*"
          />
        </label>
        <label>
          <span>{!classic && <Icon name="mail" size={17} />}Your email</span>
          <input
            placeholder={classic ? undefined : 'Enter your email'}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={160}
          />
        </label>
        <label>
          <span>{!classic && <Icon name="message" size={17} />}Message</span>
          <textarea
            placeholder={classic ? undefined : 'Tell me about your project, idea, or inquiry...'}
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
          {!classic && <Icon name="send" size={24} />} Open email app
        </button>
      </form>
    </div>
  )
}
