import { useEffect, useState } from 'react'

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

export function usePageEffects() {
  const [activeSection, setActiveSection] = useState('experience')
  useEffect(() => {
    const sections = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActiveSection(entry.target.id)
      },
      { rootMargin: '-20% 0px -55% 0px' },
    )
    document.querySelectorAll('main > section[id]').forEach((element) => sections.observe(element))
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('revealed')
          reveals.unobserve(entry.target)
        }
      },
      { threshold: 0.12 },
    )
    document.querySelectorAll('.reveal').forEach((element) => reveals.observe(element))
    return () => {
      sections.disconnect()
      reveals.disconnect()
    }
  }, [])
  return activeSection
}
