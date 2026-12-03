import type { Vector3 } from 'three'

export const MIN_ZOOM = -1
export const MAX_ZOOM = 3
export const ORBIT_STEP = Math.PI / 12

export function clampZoom(value: number): number {
  return Number.isFinite(value) ? Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value)) : 0
}

/** Scale the current orbit, preserving its direction and focus after a drag. */
export function zoomAroundTarget(
  position: Vector3,
  target: Vector3,
  previous: number,
  next: number,
) {
  const ratio = (1 - clampZoom(next) * 0.12) / (1 - clampZoom(previous) * 0.12)
  position.sub(target).multiplyScalar(ratio).add(target)
}
