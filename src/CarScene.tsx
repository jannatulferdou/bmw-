import { Suspense, useEffect, useMemo, useRef, useState, Component } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useGLTF, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { cameraSegment } from './experience'
import type { VehicleView } from './data/vehicle'
import { ViewerCamera } from './components/ViewerCamera'
import { InteriorModel } from './components/InteriorModel'

export interface SceneProps {
  color: string
  wheelColor?: string
  cabinColor?: string
  progress?: number
  interactive?: boolean
  reducedMotion?: boolean
  motionPaused?: boolean
  view?: VehicleView
  zoom?: number
  resetToken?: number
  autoRotate?: boolean
  onInteraction?: () => void
  orbitRequest?: { step: number; direction: -1 | 1 }
}
type Props = SceneProps

function Car({
  color,
  wheelColor = '#8c9198',
  progress = 0,
  interactive = false,
  reducedMotion = false,
  motionPaused = false,
  onReady,
}: Props & { onReady: (value: boolean) => void }) {
  const { scene } = useGLTF('/bmw-m4.glb')
  const invalidate = useThree((state) => state.invalidate)
  const ref = useRef<THREE.Group>(null)
  const model = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.castShadow = true
      object.receiveShadow = true
      object.material = Array.isArray(object.material)
        ? object.material.map((m) => m.clone())
        : object.material.clone()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material: THREE.MeshStandardMaterial) => {
        if (/rim|chrome/i.test(material.name)) {
          material.metalness = 0.85
          material.roughness = 0.24
          material.color.set('#8c9198')
        }
        if (/windows/i.test(material.name)) {
          material.color.set('#152031')
          material.metalness = 0.3
          material.roughness = 0.12
          material.opacity = 0.86
        }
        if (/black|pillars/i.test(material.name)) {
          material.color.set('#12151b')
          material.roughness = 0.45
        }
      })
    })
    const box = new THREE.Box3().setFromObject(copy)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const scale = 5.4 / Math.max(size.x, size.z)
    copy.scale.setScalar(scale)
    copy.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
    return copy
  }, [scene])

  useEffect(() => {
    onReady(true)
    invalidate()
  }, [onReady, invalidate])
  useEffect(() => {
    invalidate()
  }, [progress, reducedMotion, motionPaused, invalidate])
  useEffect(
    () => () => {
      // Geometry and textures belong to useGLTF's shared cache; only clones are ours.
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
    },
    [model],
  )

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material: THREE.MeshStandardMaterial) => {
        if (/rim/i.test(material.name)) material.color.set(wheelColor)
        if (/paint|body|livery|zx1|carros|exterior/i.test(material.name)) {
          material.color.set(color)
          material.metalness = 0.55
          material.roughness = 0.3
          material.map = null
          material.needsUpdate = true
        }
      })
    })
    invalidate()
  }, [color, wheelColor, model, invalidate])

  useFrame((state, delta) => {
    if (!ref.current || motionPaused) return
    const shot = cameraSegment(progress)
    const target =
      interactive || reducedMotion
        ? -0.3
        : THREE.MathUtils.lerp(shot.from.rotation, shot.to.rotation, shot.blend)
    ref.current.rotation.y = reducedMotion
      ? target
      : THREE.MathUtils.damp(ref.current.rotation.y, target, 5, Math.min(delta, 0.05))
    if (Math.abs(ref.current.rotation.y - target) > 0.0001) state.invalidate()
  })

  return (
    <group ref={ref} rotation={[0, -0.3, 0]}>
      <primitive object={model} dispose={null} />
    </group>
  )
}

function CameraRig({ progress = 0, reducedMotion = false, motionPaused = false }: Props) {
  const { camera, invalidate, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 0.35, 0))
  useEffect(() => {
    invalidate()
  }, [progress, reducedMotion, motionPaused, size, invalidate])
  useFrame((state, delta) => {
    const compact = size.width < 760
    // Resizing still needs a fresh projection even while the pose is paused.
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.setViewOffset(
        size.width,
        size.height,
        compact ? 0 : -size.width * 0.16,
        compact ? -size.height * 0.02 : 0,
        size.width,
        size.height,
      )
    }
    if (motionPaused) return
    const shot = cameraSegment(reducedMotion ? 0 : progress)
    const dt = Math.min(delta, 0.05)
    let moving = false
    for (const [i, axis] of (['x', 'y', 'z'] as const).entries()) {
      const target =
        THREE.MathUtils.lerp(shot.from.camera[i], shot.to.camera[i], shot.blend) *
        (compact ? 1.06 : 1)
      camera.position[axis] = reducedMotion
        ? target
        : THREE.MathUtils.damp(camera.position[axis], target, 6, dt)
      const focus = THREE.MathUtils.lerp(shot.from.target[i], shot.to.target[i], shot.blend)
      look.current[axis] = reducedMotion
        ? focus
        : THREE.MathUtils.damp(look.current[axis], focus, 6, dt)
      moving ||=
        Math.abs(camera.position[axis] - target) > 0.001 ||
        Math.abs(look.current[axis] - focus) > 0.001
    }
    if (camera instanceof THREE.PerspectiveCamera) {
      const fov = THREE.MathUtils.lerp(shot.from.fov, shot.to.fov, shot.blend)
      camera.fov = reducedMotion ? fov : THREE.MathUtils.damp(camera.fov, fov, 6, dt)
      camera.updateProjectionMatrix()
      moving ||= Math.abs(camera.fov - fov) > 0.001
    }
    camera.lookAt(look.current)
    if (moving) state.invalidate()
  })
  return null
}

function Studio() {
  return (
    <Environment resolution={128}>
      <Lightformer
        intensity={3}
        position={[0, 6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[12, 5, 1]}
      />
      <Lightformer
        intensity={4}
        position={[-5, 3, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[7, 3, 1]}
      />
      <Lightformer
        intensity={3}
        position={[5, 2, -3]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[8, 2, 1]}
      />
      <Lightformer intensity={2} color="#82baff" position={[0, 3, -5]} scale={[12, 4, 1]} />
      <Lightformer
        intensity={2}
        position={[0, 2, 6]}
        rotation={[0, Math.PI, 0]}
        scale={[10, 2, 1]}
      />
    </Environment>
  )
}

function VehicleStage(props: Props & { onReady: (value: boolean) => void }) {
  const compact = useThree((state) => state.size.width < 650)
  return (
    <group position={[0, -0.55, 0]} scale={compact && props.interactive ? 0.78 : 1}>
      <Car {...props} />
      <ContactShadows
        position={[0, 0.015, 0]}
        opacity={0.7}
        scale={16}
        blur={2.8}
        far={5}
        resolution={256}
        color="#000000"
        frames={Infinity}
      />
    </group>
  )
}

class SceneBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <SceneFallback
        onRetry={() => {
          useGLTF.clear('/bmw-m4.glb')
          this.setState({ error: false })
        }}
      />
    ) : (
      this.props.children
    )
  }
}

function SceneFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="scene-fallback" role="alert">
      <span className="fallback-model" aria-hidden="true">
        M4
      </span>
      <strong>3D preview unavailable</strong>
      <p>Try again, or continue exploring the specifications and configuration.</p>
      <button className="secondary-button" onClick={onRetry}>
        Retry 3D preview
      </button>
    </div>
  )
}

function ContextMonitor({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault()
      onLost()
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onLost])
  return null
}

function ModelLoading() {
  const progress = useProgress((state) => state.progress)
  return (
    <div className="model-loading" role="status">
      <span />
      <span>
        PREPARING YOUR M EXPERIENCE <b aria-hidden="true">{Math.round(progress)}%</b>
      </span>
    </div>
  )
}

function SceneCanvas(props: Props) {
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(true)
  const [pageVisible, setPageVisible] = useState(!document.hidden)
  const [contextLost, setContextLost] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setActive(entries[0].isIntersecting))
    if (container.current) observer.observe(container.current)
    const onVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [contextLost])
  if (contextLost)
    return (
      <SceneFallback
        onRetry={() => {
          setReady(false)
          setContextLost(false)
        }}
      />
    )
  return (
    <>
      <div className="scene-root" ref={container}>
        {!ready && <ModelLoading />}
        <Canvas
          frameloop={active && pageVisible ? 'demand' : 'never'}
          dpr={[1, 1.5]}
          camera={{ position: [6.6, 2.5, 7.4], fov: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl, camera }) => {
            gl.toneMappingExposure = 1.15
            camera.lookAt(0, 0.35, 0)
          }}
        >
          <ContextMonitor onLost={() => setContextLost(true)} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 6, 5]} intensity={2.2} />
          {!props.interactive && <CameraRig {...props} />}
          <Suspense fallback={null}>
            {props.interactive && (props.view === 'cabin' || props.view === 'cockpit') ? (
              <InteriorModel color={props.cabinColor ?? '#343942'} onReady={setReady} />
            ) : (
              <VehicleStage {...props} onReady={setReady} />
            )}
            <Studio />
          </Suspense>
          {props.interactive && <ViewerCamera {...props} />}
        </Canvas>
      </div>
    </>
  )
}

export default function CarScene(props: SceneProps) {
  return (
    <SceneBoundary>
      <SceneCanvas {...props} />
    </SceneBoundary>
  )
}
