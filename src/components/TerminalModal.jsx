import { useEffect, useRef, useState } from 'react'
import { about, profile } from '../data/profile'
import { projects } from '../data/projects'
import { skills } from '../data/skills'
import Icon from './Icon'
import './TerminalModal.css'

function command(input) {
  switch (input.toLowerCase()) {
    case 'help':
      return 'about · education · skills · projects · contact · github · date · clear · help'
    case 'about':
      return [`${about.name} — ${about.headline}`, about.education, about.intro].join('\n')
    case 'education':
      return [
        profile.education,
        profile.degree,
        'Expected graduation · ' + profile.graduation,
      ].join('\n')
    case 'skills':
      return skills
        .filter((s) => s.status === 'Unlocked')
        .map((s) => s.name)
        .join(' · ')
    case 'projects':
      return projects.map((p) => p.title + ' — ' + p.fullDescription).join('\n')
    case 'contact':
      return [
        profile.name,
        profile.headline,
        profile.location,
        profile.email,
        profile.phone,
        profile.github,
        profile.linkedin,
      ]
        .filter(Boolean)
        .join('\n')
    case 'github':
      return profile.github
    case 'date':
      return new Date().toLocaleString()
    default:
      return 'Unknown command. Type “help” for available commands.'
  }
}

export default function TerminalModal({ trigger, onClose, framed }) {
  const dialog = useRef(null)
  const input = useRef(null)
  const output = useRef(null)
  const [lines, setLines] = useState([])
  const history = useRef([])
  const index = useRef(0)
  const draft = useRef('')
  useEffect(() => {
    const node = dialog.current
    const overflow = document.documentElement.style.overflow
    if (framed) node.show()
    else {
      document.documentElement.style.overflow = 'hidden'
      node.showModal()
    }
    input.current.focus({ preventScroll: true })
    return () => {
      node.close()
      document.documentElement.style.overflow = overflow
      trigger.focus({ preventScroll: true })
    }
  }, [trigger, framed])
  useEffect(() => {
    output.current.scrollTop = output.current.scrollHeight
  }, [lines])

  function submit(e) {
    e.preventDefault()
    const text = input.current.value.trim()
    if (!text) return
    history.current = [...history.current.slice(-49), text]
    index.current = history.current.length
    input.current.value = ''
    if (text.toLowerCase() === 'clear') setLines([])
    else setLines([...lines.slice(-49), { text, response: command(text) }])
  }
  function recall(e) {
    if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const list = history.current
    if (index.current === list.length) draft.current = input.current.value
    index.current = Math.max(
      0,
      Math.min(list.length, index.current + (e.key === 'ArrowUp' ? -1 : 1)),
    )
    input.current.value = list[index.current] ?? draft.current
  }
  function trapTab(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key !== 'Tab') return
    const controls = dialog.current.querySelectorAll('button, input, [tabindex="0"]')
    const first = controls[0],
      last = controls[controls.length - 1]
    if (event.shiftKey && event.target === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      first.focus()
    }
  }
  return (
    <dialog
      className="terminal-dialog"
      onKeyDown={trapTab}
      ref={dialog}
      aria-labelledby="terminal-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="terminal">
        <div className="term-head">
          <h2 id="terminal-title">Portfolio terminal</h2>
          <button aria-label="Close terminal" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="output" ref={output} role="log" tabIndex="0" aria-label="Terminal output">
          <p>
            Type <b>help</b> for commands. Use ↑ and ↓ for history.
          </p>
          {lines.map(({ text, response }, i) => (
            <p key={i}>
              <b>$ {text}</b>
              {'\n'}
              {response}
            </p>
          ))}
        </div>
        <form onSubmit={submit}>
          <label htmlFor="command">guest $</label>
          <input
            id="command"
            ref={input}
            aria-label="Command"
            onKeyDown={recall}
            maxLength="160"
            autoComplete="off"
            spellCheck="false"
            autoCapitalize="off"
          />
          <button aria-label="Run command">
            <Icon name="arrow" />
          </button>
        </form>
      </div>
    </dialog>
  )
}
