import { useEffect, useRef } from 'react'
import { paintPost, paintValley } from './paintContact'

export default function ContactScene() {
  const scene = useRef(null)
  const valley = useRef(null)
  const post = useRef(null)

  useEffect(() => {
    const landscape = valley.current.getContext('2d')
    const mailbox = post.current.getContext('2d')
    if (!landscape || !mailbox) return

    const atlas = new Image()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      ready = false,
      elapsed = 0,
      last = 0,
      frame = 0
    function draw() {
      paintValley(landscape, atlas, elapsed)
      paintPost(mailbox, atlas, elapsed)
    }
    function tick(now) {
      if (last) elapsed += Math.min(now - last, 64) / 1000
      last = now
      draw()
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (!visible || document.hidden || !ready) return
      if (motion.matches) draw()
      else frame = requestAnimationFrame(tick)
    }
    atlas.onload = () => {
      ready = true
      sync()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !atlas.src) atlas.src = '/contact/scene.webp'
      sync()
    })
    observer.observe(scene.current)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      visible = false
      atlas.onload = null
      observer.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="contact-scene" ref={scene} aria-hidden="true">
      <canvas ref={valley} className="contact-valley" width="760" height="894" />
      <canvas ref={post} className="contact-post" width="294" height="445" />
    </div>
  )
}
