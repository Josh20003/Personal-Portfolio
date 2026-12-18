import { about as profile } from '../../data/profile'
import { safeLink } from '../../utils/links'
import Icon from '../Icon'
import './AboutSection.css'

export default function AboutSection() {
  const { name, headline, intro, interests, education, goals, location, training, resume } = profile
  const fields = [
    ['Education', education, 'book'],
    ['Specialization', profile.specialty, 'sword'],
    ['Interests', interests, 'star'],
    ['Experience', profile.experience],
    ['Achievements', profile.achievements],
    ['Career goals', goals],
    ['Location', location],
    ['Training', training],
  ]
  return (
    <div className="profile panel">
      <div className="portrait">
        <img loading="lazy" width="106" height="207" alt="" src="/character.webp" />
      </div>
      <div>
        <h3>{name}</h3>
        <strong>{headline}</strong>
        <p>{intro}</p>
      </div>
      <dl>
        {fields.map(
          ([label, value, icon]) =>
            value?.length > 0 && (
              <div key={label}>
                <dt>
                  {icon && <Icon name={icon} size={17} />}
                  {label}
                </dt>
                <dd>
                  {Array.isArray(value) ? (
                    <ul className="profile-interests">
                      {value.map((interest) => (
                        <li key={interest.name}>
                          <Icon name={interest.icon} size={16} />
                          {interest.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ),
        )}
      </dl>
      {safeLink(resume, true) && (
        <a className="secondary" href={resume} download>
          Download résumé
        </a>
      )}
    </div>
  )
}
