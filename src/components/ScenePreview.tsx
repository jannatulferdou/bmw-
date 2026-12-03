import { Component, lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import type { SceneProps } from '../CarScene'

const CarScene = lazy(() => import('../CarScene'))

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <div className="scene-fallback" role="alert">
          <strong>Preview could not load</strong>
          <p>Your configuration is still available below.</p>
          <button className="secondary-button" onClick={() => window.location.reload()}>
            Reload preview
          </button>
        </div>
      )
    return this.props.children
  }
}

export function ScenePreview(props: SceneProps) {
  return (
    <PreviewBoundary>
      <Suspense
        fallback={
          <div className="model-loading" role="status">
            <span />
            <span>LOADING THE 3D EXPERIENCE</span>
          </div>
        }
      >
        <CarScene {...props} />
      </Suspense>
    </PreviewBoundary>
  )
}
