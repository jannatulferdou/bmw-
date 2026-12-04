import { Component, lazy, Suspense, useState } from 'react'
import type { ReactNode } from 'react'
import type { SceneProps } from '../CarScene'
import { StaticPreview } from './StaticPreview'

const createScene = () => lazy(() => import('../CarScene'))

class PreviewBoundary extends Component<
  { children: ReactNode; onRetry: () => void; color: string },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return <StaticPreview color={this.props.color} onRetry={this.props.onRetry} />
    return this.props.children
  }
}

export function ScenePreview(props: SceneProps) {
  const [preview, setPreview] = useState(() => ({ Scene: createScene(), attempt: 0 }))
  const CarScene = preview.Scene
  return (
    <PreviewBoundary
      color={props.color}
      key={preview.attempt}
      onRetry={() =>
        // A new lazy component discards React's cached import rejection, without
        // reloading the page or discarding the enquiry and configuration state.
        setPreview((previous) => ({ Scene: createScene(), attempt: previous.attempt + 1 }))
      }
    >
      <Suspense
        fallback={
          <div className="poster-loading model-loading">
            <StaticPreview color={props.color} />
          </div>
        }
      >
        <CarScene {...props} />
      </Suspense>
    </PreviewBoundary>
  )
}
