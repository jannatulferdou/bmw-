import { useEffect, useRef, useState } from 'react'
import { chapters } from '../experience'

/** Scroll updates stay inside the experience, not the whole application. */
export function useScrollStory(reducedMotion: boolean) {
  const experienceRef = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const section = experienceRef.current
        if (!section) return
        const { top, height } = section.getBoundingClientRect()
        const stickyHeight =
          section.querySelector('.experience-sticky')?.clientHeight ?? innerHeight
        setProgress(Math.min(1, Math.max(0, -top / Math.max(1, height - stickyHeight))))
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const goToChapter = (index: number) => {
    const section = experienceRef.current
    if (!section) return
    const stickyHeight = section.querySelector('.experience-sticky')?.clientHeight ?? innerHeight
    const start = section.getBoundingClientRect().top + scrollY
    window.scrollTo({
      top: start + (section.clientHeight - stickyHeight) * ((index + 0.04) / chapters.length),
      behavior: reducedMotion ? 'instant' : 'smooth',
    })
  }
  return { experienceRef, progress, goToChapter }
}
