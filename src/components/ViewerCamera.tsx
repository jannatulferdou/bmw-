import { useEffect, useRef } from 'react'
import type { ComponentRef } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { PerspectiveCamera } from 'three'
import type { VehicleView } from '../data/vehicle'
import type { SceneProps } from '../CarScene'
import { ORBIT_STEP, zoomAroundTarget } from '../lib/camera'

const views: Record<
  VehicleView,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  perspective: { position: [6.6, 2.5, 7.4], target: [0, 0.25, 0] },
  front: { position: [-2.2, 1.5, 7.5], target: [0, 0.15, 0] },
  rear: { position: [2.5, 2, -8], target: [0, 0.2, 0] },
  roof: { position: [0, 9, 0.1], target: [0, 0, 0] },
  wheel: { position: [4.5, 1.2, 4.5], target: [1, -0.1, 1.3] },
  headlight: { position: [-0.4, 0.9, 5], target: [-0.5, 0.05, 2.1] },
  cabin: { position: [3.8, 3.2, -4.5], target: [0, 0.25, 0.2] },
  cockpit: { position: [0.65, 0.86, -0.35], target: [0.35, 0.65, 1.25] },
}

export function ViewerCamera({
  view = 'perspective',
  zoom = 0,
  resetToken = 0,
  autoRotate = false,
  reducedMotion,
  onInteraction,
  orbitRequest,
}: SceneProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const previousZoom = useRef(0)
  const lastOrbitStep = useRef(orbitRequest?.step)
  const { camera, invalidate } = useThree()
  const compact = useThree((state) => state.size.width < 650)
  const previousSetup = useRef<{
    view: VehicleView
    resetToken: number
    camera: typeof camera
    compact: boolean
  } | null>(null)
  useEffect(() => {
    const orbit = controls.current
    if (!orbit) return
    const previous = previousSetup.current
    const reset =
      !previous ||
      previous.view !== view ||
      previous.resetToken !== resetToken ||
      previous.camera !== camera
    if (reset) {
      const selected = views[view]
      if (camera instanceof PerspectiveCamera) {
        camera.fov = view === 'cockpit' ? 65 : 30
        camera.updateProjectionMatrix()
      }
      camera.position.set(...selected.position)
      orbit.target.set(...selected.target)
      if (view === 'cabin' && compact) {
        camera.position.sub(orbit.target).multiplyScalar(1.3).add(orbit.target)
      }
      previousZoom.current = 0
    } else if (view === 'cabin' && previous.compact !== compact) {
      // Reframe the cabin without losing the user's orbit or zoom level.
      camera.position
        .sub(orbit.target)
        .multiplyScalar(compact ? 1.3 : 1 / 1.3)
        .add(orbit.target)
    }
    zoomAroundTarget(camera.position, orbit.target, previousZoom.current, zoom)
    previousZoom.current = zoom
    previousSetup.current = { view, resetToken, camera, compact }
    orbit.update()
    invalidate()
  }, [zoom, view, resetToken, compact, camera, invalidate])

  useEffect(() => {
    const orbit = controls.current
    if (!orbitRequest || !orbit || lastOrbitStep.current === orbitRequest.step) return
    lastOrbitStep.current = orbitRequest.step
    orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + orbitRequest.direction * ORBIT_STEP)
    invalidate()
  }, [orbitRequest, invalidate])
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableZoom={false}
      minPolarAngle={0.01}
      maxPolarAngle={Math.PI / 2.05}
      enableDamping={!reducedMotion}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.6}
      onStart={onInteraction}
    />
  )
}
