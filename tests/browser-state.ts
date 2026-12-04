// Loaded through Vite by browser tests only; never included in the application.
import { _roots } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'

export function cameraState(selector: string) {
  const canvas = document.querySelector<HTMLCanvasElement>(selector)
  const state = canvas && _roots.get(canvas)?.store.getState()
  if (!state) throw new Error('Scene not ready')
  return {
    position: state.camera.position.toArray(),
    quaternion: state.camera.quaternion.toArray(),
    fov: state.camera instanceof PerspectiveCamera ? state.camera.fov : 0,
    width: state.size.width,
  }
}
