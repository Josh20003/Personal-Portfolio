import { useId } from 'react'
import { useLayoutEffect, useRef, useState } from 'react'
import { safeLink } from '../../utils/links'
import Icon from '../Icon'
import './ProjectCard.css'

function Tags({ items }) {
  if (!items?.length) return null
  return (
    <ul className="quest-tags" aria-label="Technologies">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Status({ children }) {
  return children && <span className="quest-status">{children}</span>
}

export function ProjectStory({ project, workstation }) {
  const { fullDescription, problem, objective, features, contribution, decision, technologies } =
    project
  const screenshots = project.screenshots?.filter(([src]) => safeLink(src, true))
  const sections = [
    ['Issued by', project.issuer],
    ['Issued', project.date],
    ['Recognition', project.achievement],
    ['Project type', project.type],
    [project.issuer ? 'Overview' : 'Project overview', fullDescription || project.shortDescription],
    ['Problem solved', problem],
    ['Objective', objective],
    [
      'Key features',
      features?.length ? (
        <ul className="quest-features">
          {features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null,
    ],
    [workstation ? 'Architecture' : 'Technical choice', project.architecture || decision],
    ['Technology stack', technologies?.length ? <Tags items={technologies} /> : null],
    ['My contribution', contribution],
    ['Development challenges', project.challenges],
  ]
  return (
    <>
      {!!screenshots?.length && (
        <div className="screenshots">
          {screenshots.map(([src, label]) => (
            <a
              key={src}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={'Open ' + label + ' in a new tab'}
            >
              <img loading="lazy" src={src} alt={label} />
              <Icon name="zoom" size={18} />
            </a>
          ))}
        </div>
      )}
      <dl>
        {sections.map(
          ([label, value]) =>
            value && (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ),
        )}
      </dl>
    </>
  )
}

export function ProjectLinks({ project }) {
  const { title, status, githubUrl, liveUrl } = project
  const github = safeLink(githubUrl)
  const live = safeLink(liveUrl)
  const credential = safeLink(project.credentialUrl, true)

  return (
    (status || github || live || credential) && (
      <div className="quest-bar">
        <Status>{status}</Status>
        {(github || live || credential) && (
          <div className="project-links" role="group" aria-label={title + ' links'}>
            {credential && (
              <a href={project.credentialUrl} target="_blank" rel="noopener noreferrer">
                View credential <Icon name="external" size={15} />
              </a>
            )}
            {github && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={title + ' on GitHub'}
              >
                <Icon name="github" size={18} />
                GitHub
                <Icon name="external" size={14} />
              </a>
            )}
            {live && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={title + ' live site'}
              >
                Live site <Icon name="external" size={15} />
              </a>
            )}
          </div>
        )}
      </div>
    )
  )
}

export default function ProjectCard({ project, number }) {
  const instance = useId()
  const { id, title, status, shortDescription, image, alt, technologies } = project
  const [flipped, setFlipped] = useState(false)
  const details = useRef(null)
  const open = useRef(null)
  const close = useRef(null)
  const transferFocus = useRef(false)
  useLayoutEffect(() => {
    if (flipped) details.current.scrollTop = 0
    if (transferFocus.current) {
      const action = flipped ? close : open
      action.current.focus({ preventScroll: true })
      transferFocus.current = false
    }
  }, [flipped])

  // Native button activation and clicks on the rest of either face share one action.
  function flip(event) {
    if (event.defaultPrevented || event.target.closest('a')) return
    const selection = window.getSelection()
    if (
      !event.target.closest('button') &&
      selection &&
      !selection.isCollapsed &&
      event.currentTarget.contains(selection.anchorNode)
    )
      return
    transferFocus.current = event.detail === 0 || !!event.target.closest('button')
    setFlipped((value) => !value)
  }

  return (
    <article
      className="quest"
      aria-label={title}
      data-certificate={project.issuer ? true : undefined}
      data-flipped={flipped}
      onClick={flip}
      onKeyDown={(event) => {
        if (flipped && event.key === 'Escape') {
          event.preventDefault()
          transferFocus.current = true
          setFlipped(false)
        }
      }}
    >
      <div className="quest-pivot">
        <div className="quest-face quest-front" aria-hidden={flipped} inert={flipped}>
          <div className="quest-scroll">
            {number && (
              <span className="quest-ruby" aria-hidden="true">
                {String(number).padStart(2, '0')}
              </span>
            )}
            <h3>{title}</h3>
          </div>
          <div className="quest-cover">
            {safeLink(image, true) ? (
              <img
                src={image}
                alt={alt || ''}
                fetchPriority="low"
                width="640"
                height="288"
                draggable="false"
              />
            ) : (
              <Icon name="book" size={64} />
            )}
          </div>
          <div className="quest-intro">
            {project.issuer ? (
              <>
                <p>{project.issuer}</p>
                <p>{project.date}</p>
              </>
            ) : (
              <p>{shortDescription || project.fullDescription}</p>
            )}
            <Tags items={technologies} />
          </div>
          <div className="quest-bar">
            <Status>{status}</Status>
            <button
              ref={open}
              type="button"
              className="quest-action"
              aria-label={'Flip for details on ' + title}
              aria-expanded={false}
              aria-controls={'story-' + id + instance}
            >
              <span>
                <span className="quest-prompt">Flip for </span>details
              </span>{' '}
              <Icon name="flip" size={20} />
            </button>
          </div>
        </div>
        <div className="quest-face quest-back" aria-hidden={!flipped} inert={!flipped}>
          <div className="quest-heading">
            <h3>{title}</h3>
            <button
              ref={close}
              type="button"
              className="quest-action"
              aria-label={'Back to cover for ' + title}
              aria-expanded={true}
              aria-controls={'story-' + id + instance}
            >
              <Icon name="flip" size={19} />{' '}
              <span>
                Back<span className="quest-return-label"> to cover</span>
              </span>
            </button>
          </div>
          <div className="quest-reading">
            <div
              id={'story-' + id + instance}
              className="quest-story"
              role="region"
              aria-label={title + (project.issuer ? ' credential details' : ' project details')}
              tabIndex={0}
              ref={details}
            >
              <ProjectStory project={project} />
            </div>
            <span className="quest-more" aria-hidden="true">
              <Icon name="down" size={17} />
            </span>
          </div>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  )
}
