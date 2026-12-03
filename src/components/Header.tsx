import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { MLogo, Roundel } from './Brand'

const links = [
  ['experience', 'The experience'],
  ['performance', 'Performance'],
  ['design', 'Design'],
  ['sound', 'Sound'],
] as const

export function Header({ activeSection }: { activeSection: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const navigation = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    navigation.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        trigger.current?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 761px)')
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false)
    }
    window.addEventListener('keydown', close)
    desktop.addEventListener('change', onResize)
    return () => {
      window.removeEventListener('keydown', close)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  return (
    <header className="site-header">
      <a
        href="#experience"
        className="brand"
        aria-label="BMW M home"
        onClick={() => setMenuOpen(false)}
      >
        <Roundel />
        <span className="brand-divider" />
        <MLogo small />
        <span className="brand-tagline">
          THE ULTIMATE
          <br />
          DRIVING MACHINE.
        </span>
      </a>
      <nav
        ref={navigation}
        id="mobile-nav"
        className={menuOpen ? 'navigation open' : 'navigation'}
        aria-label="Main navigation"
      >
        {links.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={activeSection === id ? 'active' : ''}
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </a>
        ))}
        <a href="#configure" className="mobile-config" onClick={() => setMenuOpen(false)}>
          Configure yours
        </a>
      </nav>
      <a href="#configure" className="header-cta">
        Configure yours <ArrowUpRight size={15} />
      </a>
      <button
        ref={trigger}
        className="menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  )
}
