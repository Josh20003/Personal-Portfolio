import { useEffect, useRef } from 'react'
import './Compass.css'

export function Compass() {
  const ring = useRef(null)
  useEffect(() => {
    const marker = ring.current
    const motion = matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let flash
    function press(event) {
      if (
        event.pointerType !== 'mouse' ||
        event.button !== 0 ||
        !motion.matches ||
        event.target.closest('input,select,textarea,[contenteditable],:disabled,[data-exhibit]')
      )
        return
      const box = marker.parentElement.getBoundingClientRect()
      marker.style.left = event.clientX - box.left + 'px'
      marker.style.top = event.clientY - box.top + 'px'
      flash?.cancel()
      flash = marker.animate(
        [
          { transform: 'scale(.45)', opacity: 1 },
          { transform: 'scale(1.65)', opacity: 0 },
        ],
        { duration: 285, easing: 'ease-out' },
      )
    }
    const viewport = marker.parentElement
    viewport.addEventListener('pointerdown', press, true)
    return () => {
      viewport.removeEventListener('pointerdown', press, true)
      flash?.cancel()
    }
  }, [])
  return <span className="compass-ring" aria-hidden="true" ref={ring} />
}
