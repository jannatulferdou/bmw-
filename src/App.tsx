import { useState } from 'react'
import { MLogo } from './components/Brand'
import { Header } from './components/Header'
import { Experience } from './components/Experience'
import { Performance } from './components/Performance'
import { Design } from './components/Design'
import { Configurator } from './components/Configurator'
import { Closing, Footer } from './components/Footer'
import { usePageEffects, useReducedMotion } from './hooks/usePageEffects'
import { useConfiguration } from './hooks/useConfiguration'
import { wheelFinishes } from './data/vehicle'
import { SoundExperience } from './components/SoundExperience'
import { TestDriveEnquiry } from './components/TestDriveEnquiry'

export default function App() {
  const systemReducedMotion = useReducedMotion()
  const [motionPaused, setMotionPaused] = useState(false)
  const reducedMotion = systemReducedMotion || motionPaused
  const activeSection = usePageEffects()
  const { configuration, setConfiguration, persistenceMessage } = useConfiguration()
  const setPaint = (paint: number) => setConfiguration((previous) => ({ ...previous, paint }))
  return (
    <>
      <a className="skip-link" href="#performance">
        Skip 3D experience
      </a>
      <Header activeSection={activeSection} />
      <main>
        <Experience
          paint={configuration.paint}
          setPaint={setPaint}
          reducedMotion={reducedMotion}
          systemReducedMotion={systemReducedMotion}
          motionPaused={motionPaused}
          onToggleMotion={() => setMotionPaused((paused) => !paused)}
          wheelColor={wheelFinishes.find((finish) => finish.id === configuration.wheels)!.color}
        />
        <div className="manifesto-strip">
          <span>PRECISION IS OUR OBSESSION.</span>
          <MLogo small />
          <span>PERFORMANCE IS OUR LANGUAGE.</span>
          <MLogo small />
          <span>DRIVING IS OUR PASSION.</span>
        </div>
        <Performance />
        <Design />
        <Configurator
          configuration={configuration}
          setConfiguration={setConfiguration}
          reducedMotion={reducedMotion}
          persistenceMessage={persistenceMessage}
        />
        <SoundExperience />
        <TestDriveEnquiry configuration={configuration} />
        <Closing />
      </main>
      <Footer />
    </>
  )
}
