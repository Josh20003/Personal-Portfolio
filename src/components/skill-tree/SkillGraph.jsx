import { useRef } from 'react'
import Icon from '../Icon'
const W = 960,
  H = 678
function Connections({ nodes, highlight }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 960 678" className="connections">
      {nodes.map((n) => {
        const parent = nodes.find((p) => p.id === n.parent)
        if (!parent) return null
        const active = highlight === n.id || highlight === parent.id
        const mid = (parent.x + n.x) / 2
        const d =
          'M' +
          parent.x +
          ' ' +
          parent.y +
          ' C ' +
          mid +
          ' ' +
          parent.y +
          ' ' +
          mid +
          ' ' +
          n.y +
          ' ' +
          n.x +
          ' ' +
          n.y
        return (
          <g key={n.id} className={(active ? 'hot ' : '') + n.status.replaceAll(' ', '-')}>
            <path d={d} strokeWidth="6" className="shadow-line" />
            <path d={d} data-from={parent.id} data-to={n.id} />
            <rect
              x={mid - 3}
              y={(n.y + parent.y) / 2 - 3}
              width="6"
              height="6"
              transform={'rotate(45 ' + mid + ' ' + (n.y + parent.y) / 2 + ')'}
            />
          </g>
        )
      })}
    </svg>
  )
}
export default function SkillGraph({
  nodes,
  scale,
  selected,
  highlight,
  setHighlight,
  select,
  viewport,
}) {
  const drag = useRef(null)
  function showTip(e, id) {
    const button = e.currentTarget
    const node = button.getBoundingClientRect()
    const box = viewport.current.getBoundingClientRect()
    // Keep the tip inside a panned tree, including the nodes at the edges.
    const middle = node.left + node.width / 2
    const anchor = Math.min(box.right - 124, Math.max(box.left + 124, middle))
    button.parentElement.style.setProperty('--tip-offset', anchor - middle + 'px')
    button.removeAttribute('data-dismissed')
    button.dataset.below = String(node.top - box.top < 112)
    setHighlight(id)
  }
  function down(e) {
    if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button')) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX + el.scrollLeft, y: e.clientY + el.scrollTop }
  }
  function move(e) {
    if (!drag.current) return
    e.currentTarget.scrollTo(drag.current.x - e.clientX, drag.current.y - e.clientY)
  }
  return (
    <div
      className="chart-window"
      ref={viewport}
      tabIndex="0"
      role="region"
      aria-label="Skill tree. Drag or scroll to pan."
      onPointerDown={down}
      onPointerMove={move}
      onLostPointerCapture={() => (drag.current = null)}
    >
      <div className="chart" style={{ width: W, height: H, zoom: scale }}>
        <Connections nodes={nodes} highlight={highlight || selected} />
        {nodes.map((n) => (
          <div className="node-slot" key={n.id} style={{ left: n.x, top: n.y }}>
            <button
              type="button"
              className={'node ' + n.status.replaceAll(' ', '-') + (n.id === 'js' ? ' core' : '')}
              data-id={n.id}
              aria-pressed={selected === n.id}
              aria-controls="skill-details"
              aria-describedby={'tip-' + n.id}
              aria-label={n.name + ', ' + n.status}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && !e.currentTarget.hasAttribute('data-dismissed')) {
                  e.preventDefault()
                  e.currentTarget.setAttribute('data-dismissed', '')
                }
              }}
              onMouseEnter={(e) => showTip(e, n.id)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={(e) => showTip(e, n.id)}
              onBlur={() => setHighlight(null)}
              onClick={() => select(n.id)}
            >
              <span className="medallion" aria-hidden="true">
                {n.icon.length <= 2 ? (
                  <b data-glyph={n.icon} />
                ) : (
                  <Icon name={n.status === 'Locked' ? 'lock' : n.icon} size={29} />
                )}
                <span className="gem" />
              </span>
              <span className="node-name">{n.name}</span>
            </button>
            <span id={'tip-' + n.id} className="tip" role="tooltip">
              <strong>
                {n.category} · {n.status}
              </strong>
              {n.description}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
