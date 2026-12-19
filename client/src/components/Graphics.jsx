import { Component, lazy, Suspense, useRef, useEffect, useState } from 'react'
const Desert = lazy(() => import('../three/Desert'))
const Orbit = lazy(() => import('../three/Orbit'))
let available
export function supportsGL() {
  if (available !== undefined) return available
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    available = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    available = false
  }
  return available
}
class SafeCanvas extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function Graphics({ orbit = false, paused, ...props }) {
  const el = useRef()
  const [inView, observe] = useState(false),
    [loaded, load] = useState(false),
    [failed, fail] = useState(false)
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      observe(entry.isIntersecting)
      if (entry.isIntersecting) load(true)
    })
    watcher.observe(el.current)
    return () => watcher.disconnect()
  }, [])
  const Scene = orbit ? Orbit : Desert
  return (
    <div className={orbit ? 'orbit' : 'scene'} ref={el} aria-hidden="true">
      {loaded && !failed && supportsGL() && (
        <SafeCanvas>
          <Suspense fallback={null}>
            <Scene {...props} fail={() => fail(true)} enabled={inView && !paused} />
          </Suspense>
        </SafeCanvas>
      )}
    </div>
  )
}
