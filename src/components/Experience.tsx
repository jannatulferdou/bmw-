import { ArrowUpRight, ArrowDown, Rotate3D, Pause, Play } from 'lucide-react'
import { MLogo } from './Brand'
import { ColorPicker } from './ColorPicker'
import { ScenePreview as CarScene } from './ScenePreview'
import { paints } from '../data/vehicle'
import { chapters, chapterAt } from '../experience'
import { useScrollStory } from '../hooks/useScrollStory'
export function Experience({
  paint,
  setPaint,
  reducedMotion,
  wheelColor,
  systemReducedMotion,
  motionPaused,
  onToggleMotion,
}: {
  paint: number
  setPaint: (paint: number) => void
  reducedMotion: boolean
  wheelColor: string
  systemReducedMotion: boolean
  motionPaused: boolean
  onToggleMotion: () => void
}) {
  const { experienceRef, progress, goToChapter } = useScrollStory(reducedMotion)
  const chapter = chapterAt(progress)
  const currentChapter = chapters[chapter]
  return (
    <section
      id="experience"
      className="experience cinematic-experience"
      ref={experienceRef}
      aria-label="Scroll-controlled M4 story"
    >
      <div className="experience-sticky" data-chapter={chapter}>
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow" />
        <span className="background-type" aria-hidden="true">
          M4
        </span>
        <div
          className={`hero-copy ${chapter > 0 ? 'chapter-hidden' : ''}`}
          inert={chapter > 0}
          aria-hidden={chapter > 0}
        >
          <div className="eyebrow">
            <span className="blue-line" /> THE BMW M4 COMPETITION
          </div>
          <h1>
            BORN TO
            <br />
            <span>OUTPERFORM.</span>
          </h1>
          <p>
            Not just built to move you.
            <br /> Engineered to make you feel everything.
          </p>
          <a href="#performance" className="primary-button">
            Explore the M4 <ArrowUpRight size={18} />
          </a>
          <div className="hero-mini-label">
            <MLogo small />
            <span>UNCOMPROMISING. UNMISTAKABLY M.</span>
          </div>
        </div>
        <div
          key={chapter}
          className={`chapter-copy ${chapter > 0 ? 'chapter-visible' : ''}`}
          inert={chapter === 0}
          aria-hidden={chapter === 0}
        >
          <div className="eyebrow">
            <span className="blue-line" /> {currentChapter.subtitle}
          </div>
          <h2>
            {currentChapter.title}
            <br />
            <span>{currentChapter.emphasis}</span>
          </h2>
          <p>{currentChapter.description}</p>
          <span className="chapter-fact">{currentChapter.fact}</span>
          {chapter === chapters.length - 1 && (
            <a href="#configure" className="primary-button">
              Make it yours
            </a>
          )}
        </div>
        <div
          className="hero-scene"
          role="group"
          aria-label={`3D BMW M4 in ${paints[paint].name}; ${currentChapter.label} view`}
        >
          <CarScene
            color={paints[paint].color}
            wheelColor={wheelColor}
            progress={progress}
            reducedMotion={systemReducedMotion}
            motionPaused={motionPaused && !systemReducedMotion}
          />
        </div>
        <div className="story-label">
          <span>
            {String(chapter + 1).padStart(2, '0')} / {currentChapter.label}
          </span>
          <button
            className="motion-toggle"
            onClick={onToggleMotion}
            aria-label="Pause camera motion"
            aria-pressed={reducedMotion}
            disabled={systemReducedMotion}
            title={
              systemReducedMotion ? 'Reduced motion follows your device preference' : undefined
            }
          >
            {reducedMotion ? <Play size={14} /> : <Pause size={14} />}
            {systemReducedMotion
              ? 'Reduced motion'
              : reducedMotion
                ? 'Resume motion'
                : 'Pause motion'}
          </button>
        </div>
        <div className="scene-caption">
          <span className="status-dot" /> REAL-TIME 3D EXPERIENCE <span className="caption-line" />
          <Rotate3D size={16} />
        </div>
        <nav className="chapter-navigation" aria-label="3D story chapters">
          {chapters.map((item, i) => (
            <button
              key={item.label}
              onClick={() => goToChapter(i)}
              aria-label={`View ${item.label} chapter`}
              aria-current={chapter === i ? 'step' : undefined}
            >
              <span>{item.label}</span>
              <i />
            </button>
          ))}
        </nav>
        <div className="hero-bottom">
          <div className="hero-stats">
            <div>
              <strong>
                530<span>hp</span>
              </strong>
              <small>PURE M POWER</small>
            </div>
            <div>
              <strong>
                3.5<span>s</span>
              </strong>
              <small>0–100 KM/H</small>
            </div>
            <div>
              <strong>
                250<span>km/h</span>
              </strong>
              <small>TOP SPEED</small>
            </div>
          </div>
          <ColorPicker selected={paint} onChange={setPaint} />
        </div>
        <div className="scroll-cue">
          <span className="scroll-mouse">
            <i />
          </span>
          <span>
            {reducedMotion ? 'SCROLL TO EXPLORE THE STORY' : 'SCROLL TO EXPLORE EVERY ANGLE'}
          </span>
          <ArrowDown size={13} />
        </div>
        <div className="chapter-index">
          <b>{String(chapter + 1).padStart(2, '0')}</b>
          <span />
          <span>06</span>
        </div>
        <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </section>
  )
}
