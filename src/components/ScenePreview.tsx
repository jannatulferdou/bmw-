import { Component, lazy, Suspense, useState } from 'react'
import type { ReactNode } from 'react'
import type { SceneProps } from '../CarScene'

const createScene = () => lazy(() => import('../CarScene'))

class PreviewBoundary extends Component<
  { children: ReactNode; onRetry: () => void },
  { failed: boolean }
> {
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
          <button className="secondary-button" onClick={this.props.onRetry}>
            Retry preview
          </button>
        </div>
      )
    return this.props.children
  }
}

export function ScenePreview(props: SceneProps) {
  const [preview, setPreview] = useState(() => ({ Scene: createScene(), attempt: 0 }))
  const CarScene = preview.Scene
  return (
    <PreviewBoundary
      key={preview.attempt}
      onRetry={() =>
        // A new lazy component discards React's cached import rejection, without
        // reloading the page or discarding the enquiry and configuration state.
        setPreview((previous) => ({ Scene: createScene(), attempt: previous.attempt + 1 }))
      }
    >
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
