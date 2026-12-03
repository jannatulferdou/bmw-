import { useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import {
  ArrowUpRight,
  Download,
  Link,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Rotate3D,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from 'lucide-react'
import { ColorPicker } from './ColorPicker'
import { ScenePreview } from './ScenePreview'
import { SpecsDialog } from './SpecsDialog'
import {
  cabinFinishes,
  modelName,
  officialModelUrl,
  paints,
  vehicleViews,
  wheelFinishes,
  viewDetails,
} from '../data/vehicle'
import type { VehicleView } from '../data/vehicle'
import { buildShareUrl, buildSummary, defaultConfiguration } from '../lib/configuration'
import type { Configuration } from '../lib/configuration'
import { downloadText } from '../lib/download'
import { clampZoom, MIN_ZOOM, MAX_ZOOM } from '../lib/camera'

interface ConfiguratorProps {
  configuration: Configuration
  setConfiguration: Dispatch<SetStateAction<Configuration>>
  reducedMotion: boolean
  persistenceMessage: string
}

export function Configurator({
  configuration,
  setConfiguration,
  reducedMotion,
  persistenceMessage,
}: ConfiguratorProps) {
  const section = useRef<HTMLElement>(null)
  const viewer = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [view, setView] = useState<VehicleView>('perspective')
  const [zoom, setZoom] = useState(0)
  const [resetToken, setResetToken] = useState(0)
  const [rotating, setRotating] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [specsOpen, setSpecsOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [freeView, setFreeView] = useState(false)
  const [orbitRequest, setOrbitRequest] = useState<{ step: number; direction: -1 | 1 }>()
  const wheel = wheelFinishes.find((item) => item.id === configuration.wheels)!
  const cabin = cabinFinishes.find((item) => item.id === configuration.cabin)!

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '250px' },
    )
    if (section.current) observer.observe(section.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === viewer.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  useEffect(() => {
    if (reducedMotion) setRotating(false)
  }, [reducedMotion])
  useEffect(() => {
    setShareUrl('')
    setMessage('')
  }, [configuration])

  const selectView = (selected: VehicleView) => {
    setView(selected)
    setZoom(0)
    setRotating(false)
    setFreeView(false)
    setResetToken((token) => token + 1)
  }
  const resetView = () => selectView('perspective')
  const markInteraction = () => {
    setRotating(false)
    setFreeView(true)
  }
  const rotate = (direction: -1 | 1) => {
    markInteraction()
    setOrbitRequest((previous) => ({ step: (previous?.step ?? 0) + 1, direction }))
  }
  const changeZoom = (step: number) => setZoom((value) => clampZoom(value + step))
  const share = async () => {
    const url = buildShareUrl(configuration, window.location.href)
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Build link copied. Anyone with this link can view your choices.')
    } catch {
      setShareUrl(url)
      setMessage('Select and copy the build link below.')
    }
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await viewer.current?.requestFullscreen()
    } catch {
      setMessage(
        'Fullscreen is unavailable in this browser. You can still explore the viewer below.',
      )
    }
  }

  return (
    <section id="configure" className="configure section-pad" ref={section}>
      <div className="section-top reveal">
        <div className="eyebrow">
          <span className="blue-line" /> 04 / MAKE IT YOURS
        </div>
        <span className="section-note">YOUR M. YOUR EXPRESSION.</span>
      </div>
      <div className="configure-layout">
        <div className="configure-copy reveal">
          <h2>
            ONE M4.
            <br />
            <span>YOUR RULES.</span>
          </h2>
          <p>
            Choose your colour. Find your angle.
            <br />
            Make a statement that’s entirely yours.
          </p>
          <div className="configuration-field">
            <h3>Exterior paint</h3>
            <ColorPicker
              selected={configuration.paint}
              onChange={(paint) => setConfiguration((previous) => ({ ...previous, paint }))}
            />
          </div>
          <fieldset className="configuration-field wheel-options">
            <legend>Wheel finish</legend>
            {wheelFinishes.map((finish) => (
              <button
                key={finish.id}
                onClick={() => setConfiguration((previous) => ({ ...previous, wheels: finish.id }))}
                aria-pressed={configuration.wheels === finish.id}
                className="option-button"
              >
                <span style={{ background: finish.color }} />
                {finish.name}
              </button>
            ))}
          </fieldset>
          <fieldset className="configuration-field wheel-options">
            <legend>Concept cabin finish</legend>
            {cabinFinishes.map((finish) => (
              <button
                key={finish.id}
                className="option-button"
                aria-pressed={configuration.cabin === finish.id}
                onClick={() => {
                  setConfiguration((previous) => ({ ...previous, cabin: finish.id }))
                  selectView('cabin')
                }}
              >
                <span style={{ background: finish.color }} />
                {finish.name}
              </button>
            ))}
          </fieldset>
          <p className="fine-print cabin-note">
            An illustrative cabin study, separate from the BMW exterior model.
          </p>
          <div className="configuration-summary">
            <span>{modelName}</span>
            <span>M xDrive · 8-speed M Steptronic</span>
            <span>
              {paints[configuration.paint].name} / {wheel.name} wheels
            </span>
            <span>{cabin.name} concept cabin</span>
          </div>
          <div className="build-actions">
            <button className="secondary-button" onClick={() => setSpecsOpen(true)}>
              Full specifications
            </button>
            <button
              className="quiet-button"
              onClick={() => {
                setConfiguration(defaultConfiguration)
                resetView()
              }}
            >
              Reset choices
            </button>
          </div>
          <a href={officialModelUrl} target="_blank" rel="noreferrer" className="primary-button">
            Discover it at BMW <ArrowUpRight size={18} />
          </a>
          <small className="external-note">
            Explore availability and dealer options on the official BMW website.
          </small>
          <a href="#test-drive" className="secondary-button enquiry-cta">
            Plan a test drive
          </a>
        </div>
        <div className="viewer-column">
          <div className="view-presets" role="group" aria-label="Camera views">
            {vehicleViews.map((preset) => (
              <button
                key={preset.id}
                aria-pressed={!freeView && view === preset.id}
                onClick={() => selectView(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div
            className="config-viewer"
            ref={viewer}
            role="group"
            tabIndex={0}
            aria-label="Interactive vehicle viewer"
            aria-describedby="viewer-keyboard-help"
            onKeyDown={(event) => {
              if (
                event.target !== event.currentTarget ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey
              )
                return
              const actions: Record<string, () => void> = {
                ArrowLeft: () => rotate(-1),
                ArrowRight: () => rotate(1),
                '+': () => changeZoom(1),
                '=': () => changeZoom(1),
                '-': () => changeZoom(-1),
                Home: resetView,
              }
              if (actions[event.key]) {
                event.preventDefault()
                actions[event.key]()
              }
            }}
          >
            <div className="config-orbit" />
            {visible && (
              <ScenePreview
                color={paints[configuration.paint].color}
                wheelColor={wheel.color}
                cabinColor={cabin.color}
                interactive
                reducedMotion={reducedMotion}
                view={view}
                zoom={zoom}
                resetToken={resetToken}
                autoRotate={rotating}
                onInteraction={markInteraction}
                orbitRequest={orbitRequest}
              />
            )}
            <div className="viewer-toolbar" role="group" aria-label="Viewer controls">
              <button
                className="icon-button"
                aria-label="Rotate left"
                title="Rotate left"
                onClick={() => rotate(-1)}
              >
                <RotateCcw size={18} />
              </button>
              <button
                className="icon-button"
                aria-label="Rotate right"
                title="Rotate right"
                onClick={() => rotate(1)}
              >
                <RotateCw size={18} />
              </button>
              <button
                className="icon-button"
                aria-label="Zoom in"
                disabled={zoom >= MAX_ZOOM}
                onClick={() => changeZoom(1)}
              >
                <ZoomIn size={19} />
              </button>
              <button
                className="icon-button"
                aria-label="Zoom out"
                disabled={zoom <= MIN_ZOOM}
                onClick={() => changeZoom(-1)}
              >
                <ZoomOut size={19} />
              </button>
              <button
                className="icon-button"
                aria-label={rotating ? 'Pause rotation' : 'Start rotation'}
                aria-pressed={rotating}
                disabled={reducedMotion}
                onClick={() => {
                  setRotating((value) => !value)
                  setFreeView(true)
                }}
              >
                {rotating ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button className="icon-button" aria-label="Reset camera" onClick={resetView}>
                <RotateCcw size={18} />
              </button>
              {document.fullscreenEnabled && (
                <button
                  className="icon-button"
                  aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  onClick={toggleFullscreen}
                >
                  {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
                </button>
              )}
            </div>
            <div className="drag-hint">
              <Rotate3D size={17} /> DRAG TO EXPLORE · USE BUTTONS TO ZOOM
            </div>
          </div>
          <p id="viewer-keyboard-help" className="viewer-keyboard-help">
            Focus the viewer: left/right keys rotate, +/− zoom, Home resets.
          </p>
          <div className="view-detail" aria-live="polite" aria-atomic="true">
            <span className="eyebrow">{freeView ? 'YOUR PERSPECTIVE' : 'EXPLORE THE DETAILS'}</span>
            <h3>{freeView ? 'Find your own angle.' : viewDetails[view].title}</h3>
            <p>
              {freeView
                ? 'Drag or use the rotation controls to explore. Choose a view above to return to a guided perspective.'
                : viewDetails[view].description}
            </p>
          </div>
          <div className="save-build">
            <div>
              <span className="eyebrow">KEEP YOUR CONFIGURATION</span>
              <p>{persistenceMessage}</p>
            </div>
            <div className="build-actions">
              <button className="secondary-button" onClick={share}>
                <Link size={16} />
                Copy build link
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  downloadText('bmw-m4-build.txt', buildSummary(configuration))
                  setMessage('Your build summary is ready to download.')
                }}
              >
                <Download size={16} />
                Download build
              </button>
            </div>
          </div>
          <p className="build-status" role="status">
            {message}
          </p>
          {shareUrl && (
            <label className="share-fallback">
              Your build link
              <input readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
            </label>
          )}
          <p className="fine-print">
            A visual concept, not an order or price quote. Paint and wheel previews are
            illustrative. Availability varies by market.
          </p>
        </div>
      </div>
      <SpecsDialog open={specsOpen} onClose={() => setSpecsOpen(false)} />
    </section>
  )
}
