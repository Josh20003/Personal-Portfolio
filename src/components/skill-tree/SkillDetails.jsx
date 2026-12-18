import { safeLink } from '../../utils/links'
import Icon from '../Icon'
export default function SkillDetails({ skill, nodes, answers, onAnswer, select, showProject }) {
  if (!skill) return null
  const related = nodes.filter((n) => n.id === skill.parent || n.parent === skill.id)
  const practice = skill.category === 'Practice'
  const answer = answers[skill.id]
  return (
    <div id="skill-details" className="skill-details" aria-live="polite">
      <div>
        <span className="rank">
          {skill.category} · {skill.status}
        </span>
        <h3>{skill.name}</h3>
        <p>{skill.description}</p>
      </div>
      {skill.status === 'Locked' ? (
        <div>
          <p>Complete “Trace a route” to open this exercise.</p>
          <button className="secondary" onClick={() => select('trace')}>
            Trace a route
          </button>
        </div>
      ) : (
        <div>
          <p>{skill.application}</p>
          {practice ? (
            <div className="answers">
              {skill.options.map((choice, i) => (
                <button
                  key={choice}
                  className="secondary"
                  aria-pressed={answer === i}
                  onClick={() => onAnswer(i)}
                >
                  {choice}
                </button>
              ))}
              {answer !== undefined && (
                <p>
                  {answer === skill.correct
                    ? 'Correct. ' + skill.explanation
                    : 'Try the other option.'}
                </p>
              )}
            </div>
          ) : (
            skill.projects.length > 0 && (
              <div className="evidence" role="group" aria-label="Related projects">
                {skill.projects.map((project) => (
                  <span key={project.id}>
                    <a href="#projects" onClick={() => showProject(project)}>
                      {project.title} <Icon name="book" size={15} />
                    </a>
                    {safeLink(project.githubUrl) && (
                      <a
                        aria-label={project.title + ' source on GitHub'}
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Icon name="github" size={17} />
                      </a>
                    )}
                  </span>
                ))}
              </div>
            )
          )}
          {related.length > 0 && (
            <div className="branch-links">
              <span>Connected to</span>
              {related.map((n) => (
                <button key={n.id} onClick={() => select(n.id)}>
                  {n.name}
                  <Icon name="arrow" size={14} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
