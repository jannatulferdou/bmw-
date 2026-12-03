import { ArrowUpRight, MoveUpRight } from 'lucide-react'
import { MLogo } from './Brand'
export function Design() {
  return (
    <section id="design" className="design section-pad">
      <div className="design-editorial reveal">
        <div className="eyebrow">
          <span className="blue-line" /> 03 / THE DESIGN
        </div>
        <h2>
          NOT MADE
          <br />
          TO <span>BLEND IN.</span>
        </h2>
        <p>
          From the first glance to the last corner.
          <br />
          Every line is a statement. Every detail, deliberate.
        </p>
        <a href="#configure" className="text-link">
          Find your expression <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="design-details reveal">
        <div className="design-watermark" aria-hidden="true">
          <MLogo />
        </div>
        {[
          {
            n: '01',
            title: 'An unmistakable front.',
            text: 'The bold M kidney grille. Sculpted air intakes. A face that makes its intentions clear.',
          },
          {
            n: '02',
            title: 'Purpose in every line.',
            text: 'Flared wheel arches and a low, athletic stance. Form follows the pursuit of performance.',
          },
          {
            n: '03',
            title: 'A cockpit. Not a cabin.',
            text: 'M sport seats, a driver-focused curved display, and the unmistakable touch of M craftsmanship.',
          },
        ].map((item) => (
          <div className="design-detail" key={item.n}>
            <span>{item.n}</span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
            <MoveUpRight size={19} />
          </div>
        ))}
      </div>
    </section>
  )
}
