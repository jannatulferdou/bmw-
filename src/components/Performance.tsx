import { useState } from 'react'
import { Plus } from 'lucide-react'
const details = [
  {
    number: '01',
    title: 'Power. Without compromise.',
    text: 'A 3.0-litre M TwinPower Turbo inline-six. Relentless acceleration, a soaring redline, and a soundtrack that stays with you.',
    icon: 'engine',
    fact: '650 Nm',
    label: 'MAXIMUM TORQUE',
  },
  {
    number: '02',
    title: 'Every curve. Conquered.',
    text: 'M xDrive meets the Active M Differential. Intelligent traction and extraordinary balance turn every corner into a connection.',
    icon: 'road',
    fact: 'M xDrive',
    label: 'INTELLIGENT ALL-WHEEL DRIVE',
  },
  {
    number: '03',
    title: 'Less weight. More feeling.',
    text: 'A carbon-fibre roof lowers the centre of gravity. Sculpted aerodynamics keep the M4 planted. Every detail has a purpose.',
    icon: 'aero',
    fact: 'Carbon',
    label: 'PRECISION-ENGINEERED ROOF',
  },
]

function TechGraphic({ type }: { type: string }) {
  return (
    <svg className="tech-graphic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${type}`}>
          <stop stopColor="#1264ff" stopOpacity="0.1" />
          <stop offset="0.6" stopColor="#5caaff" />
          <stop offset="1" stopColor="#1264ff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {type === 'engine' ? (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${48 + i * 39},${Math.sin(i * 1.2) * 14})`}>
              <path
                d="M0 38h24v35H0zM12 73v25m-8 0h16"
                stroke={`url(#g-${type})`}
                strokeWidth="1.5"
              />
              <path d="M3 45h18M3 51h18" stroke="#3267a4" />
            </g>
          ))}
          <path d="M27 116h265" stroke="#2c3949" />
        </>
      ) : type === 'road' ? (
        <>
          <path
            d="M38 136C40 88 144 112 149 66S202 27 284 10M85 140C75 103 185 115 187 67S243 43 307 27"
            stroke={`url(#g-${type})`}
            strokeWidth="1.5"
          />
          <path
            d="M62 140C55 96 163 112 168 66S224 35 295 19"
            stroke="#506c91"
            strokeDasharray="7 8"
          />
          <circle cx="168" cy="66" r="5" fill="#3e8eff" />
          <circle cx="168" cy="66" r="17" stroke="#3e8eff" opacity=".25" />
        </>
      ) : (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M12 ${45 + i * 9}C80 ${45 + i * 9} 93 ${13 + i * 11} 158 ${23 + i * 10}S248 ${60 + i * 6} 310 ${44 + i * 9}`}
              stroke={`url(#g-${type})`}
              strokeWidth="1.2"
            />
          ))}
          <path d="M75 107l34-19h85l37 21" stroke="#a6b9d0" />
        </>
      )}
    </svg>
  )
}

export function Performance() {
  const [expanded, setExpanded] = useState<number | null>(null)
  return (
    <section id="performance" className="performance section-pad">
      <div className="section-top reveal">
        <div className="eyebrow">
          <span className="blue-line" /> 02 / THE PERFORMANCE
        </div>
        <span className="section-note">BORN ON THE TRACK. BUILT FOR THE ROAD.</span>
      </div>
      <div className="section-heading reveal">
        <h2>
          NUMBERS THAT SPEAK.
          <br />
          <span>FEELING THAT DOESN’T.</span>
        </h2>
        <p>
          Behind every number is a feeling.
          <br />
          And behind every feeling, fifty years
          <br />
          of BMW M engineering.
        </p>
      </div>
      <div className="performance-numbers reveal">
        <div>
          <span className="number-label">MAXIMUM OUTPUT</span>
          <strong>
            530<small>hp</small>
          </strong>
          <span className="number-description">390 kW of unfiltered excitement</span>
        </div>
        <div>
          <span className="number-label">0–100 KM/H</span>
          <strong>
            3.5<small>sec</small>
          </strong>
          <span className="number-description">A moment that changes everything</span>
        </div>
        <div>
          <span className="number-label">MAXIMUM TORQUE</span>
          <strong>
            650<small>Nm</small>
          </strong>
          <span className="number-description">Feel the force. At every rpm.</span>
        </div>
      </div>
      <div className="engineering-grid">
        {details.map((detail, i) => (
          <article
            key={detail.number}
            className={`engineering-card reveal ${expanded === i ? 'expanded' : ''}`}
          >
            <div className="card-top">
              <span>{detail.number} / ENGINEERED FOR MORE</span>
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                aria-expanded={expanded === i}
                aria-label={`Details about ${detail.title}`}
              >
                <Plus size={18} />
              </button>
            </div>
            <TechGraphic type={detail.icon} />
            <h3>{detail.title}</h3>
            <p>{detail.text}</p>
            {expanded === i && (
              <div className="card-extra">
                <b>{detail.fact}</b>
                <span>{detail.label}</span>
              </div>
            )}
          </article>
        ))}
      </div>
      <p className="spec-note">
        Figures refer to the BMW M4 Competition Coupé with M xDrive. Top speed is electronically
        limited. Specifications vary by market.
      </p>
    </section>
  )
}
