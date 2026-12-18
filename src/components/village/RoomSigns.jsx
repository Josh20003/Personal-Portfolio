import Icon from '../Icon'

// These exhibits are part of the scenery. Only their nearby action and guide are interactive.
const unsigned = new Set(['featured', 'details', 'stack', 'log'])
const exhibits = new Set(['learned', 'badges', 'practice', 'research'])
export function RoomSigns({ stations }) {
  return stations.map(({ id, name, sign: [left, top], icon, section }) => {
    if (unsigned.has(id)) return null
    if (id === 'memories')
      return (
        <button
          key={id}
          className="memory-shelf"
          style={{ left, top }}
          data-stop={id}
          aria-label={name}
          aria-haspopup="dialog"
        >
          <span>
            <Icon name="paw" size={34} />
          </span>
        </button>
      )
    const label = (
      <>
        {['library', 'mentor'].includes(id) ? '!' : <Icon name={icon} size={31} />}
        {!['library', 'mentor', 'research', 'exit'].includes(id) && name}
      </>
    )
    const props = { className: 'station-sign ' + id, style: { left, top } }
    if (exhibits.has(id))
      return (
        <span key={id} {...props} data-exhibit={id} aria-hidden="true">
          {label}
        </span>
      )
    return (
      <button
        key={id}
        {...props}
        type="button"
        data-stop={id}
        aria-label={name}
        aria-controls={section}
        tabIndex={section ? 0 : -1}
      >
        {label}
      </button>
    )
  })
}
