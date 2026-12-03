import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import { MLogo, Roundel } from './Brand'
export function Closing() {
  return (
    <section className="closing">
      <MLogo />
      <p>
        THERE’S DRIVING.
        <br />
        THEN THERE’S <em>M.</em>
      </p>
      <a href="#experience" aria-label="Back to the top">
        <ArrowRight size={30} />
      </a>
    </section>
  )
}
export function Footer() {
  return (
    <footer>
      <a href="#experience" className="footer-brand">
        <Roundel />
        <span>THE ULTIMATE DRIVING MACHINE.</span>
      </a>
      <div>
        <span>© {new Date().getFullYear()} BMW M Experience</span>
        <span>Independent concept. Not affiliated with BMW AG.</span>
      </div>
      <a href="/MODEL-LICENSE.md" target="_blank" rel="noreferrer">
        3D model credits <ArrowUpRight size={13} />
      </a>
      <a href="#experience" className="back-top">
        BACK TO TOP <ChevronDown size={14} />
      </a>
    </footer>
  )
}
