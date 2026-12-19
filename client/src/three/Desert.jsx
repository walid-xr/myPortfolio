import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Vector2, DoubleSide, AdditiveBlending } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { meshVertex, meshFragment, particlesVertex, particlesFragment } from './terrain'
import Sky from './Sky'

gsap.registerPlugin(ScrollTrigger)
const mark =
  'M1 3h14l4 26L32 3h12l4 26L61 3h15L53 47H39l-4-24-12 24H9zM107 3l-6 12H84c-12 0-18 20-5 20h14l-6 12H76C44 47 61 3 85 3zM97 35h12v12H97z'
function sand(count) {
  const ctx = document.createElement('canvas').getContext('2d')
  const logo = new Path2D(mark)
  const position = new Float32Array(count * 3),
    target = new Float32Array(count * 3),
    salt = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    let x, y
    do {
      x = Math.random() * 112
      y = Math.random() * 50
    } while (!ctx.isPointInPath(logo, x, y))
    target.set([x / 112 - 0.5, (25 - y) / 112, (Math.random() - 0.5) * 0.083], i * 3)
    position.set([Math.random(), Math.random() ** 2.8, Math.floor(Math.random() * 5)], i * 3)
    salt[i] = Math.random()
  }
  return { position, target, salt }
}
function Field({ small, transform, onReady, enabled }) {
  const points = useMemo(() => sand(small ? 6800 : 21000), [small])
  const values = useMemo(
    () => ({
      aim: { value: new Vector2() },
      time: { value: 0 },
      aspect: { value: 1 },
      markFrame: { value: new Vector2() },
      progress: { value: 0 },
      gather: { value: 0 },
      ratio: { value: 1 },
      intro: { value: 1 },
    }),
    [],
  )
  const layers = useMemo(
    () => Array.from({ length: 5 }, (_, i) => ({ ...values, indexDune: { value: i } })),
    [values],
  )
  const mouse = useRef(new Vector2()),
    scroll = useRef(0),
    ready = useRef(false)
  useEffect(() => {
    function move(e) {
      mouse.current.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    }
    window.addEventListener('pointermove', move)
    const st = ScrollTrigger.create({
      trigger: '#home',
      start: 'top top',
      end: 'top -100%',
      onUpdate: (self) => (scroll.current = self.progress),
    })
    return () => {
      window.removeEventListener('pointermove', move)
      st.kill()
    }
  }, [])
  useFrame(({ camera, size, gl, setDpr }, delta) => {
    if (!enabled) return
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    const dt = Math.min(delta, 0.055)
    const v = values
    v.time.value += dt
    v.intro.value = Math.max(0, v.intro.value - dt * 1.28)
    v.aspect.value = size.width / size.height
    // Horizontal center and width within the panorama, which is cropped on smaller screens.
    if (innerWidth <= 720) v.markFrame.value.set(0.67, 0.45)
    else if (innerWidth <= 940) v.markFrame.value.set(0.77, 0.34)
    else v.markFrame.value.set(0.72, 0.45)
    v.aim.value.lerp(mouse.current, 1 - Math.exp(-3 * dt))
    v.ratio.value = gl.getPixelRatio()
    v.progress.value += (scroll.current - v.progress.value) * (1 - Math.exp(-9 * dt))
    const progress = v.progress.value
    const destination = transform ? 1 : Math.max(0, Math.min(1, (progress - 0.02) * 4))
    v.gather.value += (destination - v.gather.value) * (1 - Math.exp(-6 * dt))
    gl.domElement.style.backgroundColor = 'rgba(8,8,8,' + v.gather.value * 0.96 + ')'
    camera.position.set(
      0.015 * v.aim.value.x + 0.115 * progress,
      0.008 * v.aim.value.y - 0.32 * progress,
      2 - 0.36 * progress,
    )
    if (delta > 0.08 && v.time.value > 1.4 && gl.getPixelRatio() > 1) setDpr(1)
  })
  return (
    <>
      {layers.map((uniforms, i) => (
        <mesh key={i} frustumCulled={false}>
          <planeGeometry args={[1, 1, small ? 160 : 280, small ? 54 : 100]} />
          <shaderMaterial
            args={[
              { vertexShader: meshVertex, fragmentShader: meshFragment, uniforms, side: DoubleSide },
            ]}
          />
        </mesh>
      ))}
      <points frustumCulled={false}>
        <bufferGeometry>
          {Object.entries(points).map(([name, array]) => (
            <bufferAttribute
              key={name}
              attach={'attributes-' + name}
              args={[array, name === 'salt' ? 1 : 3]}
            />
          ))}
        </bufferGeometry>
        <shaderMaterial
          args={[
            {
              transparent: true,
              depthWrite: false,
              blending: AdditiveBlending,
              uniforms: values,
              vertexShader: particlesVertex,
              fragmentShader: particlesFragment,
            },
          ]}
        />
      </points>
    </>
  )
}
export default function Desert({ transform, enabled, fail }) {
  const [ready, setReady] = useState(false)
  const small = matchMedia('(max-width: 800px)').matches
  return (
    <div className={'live-scene ' + (ready ? 'ready' : '')}>
      <Sky />
      <Canvas
        frameloop={enabled ? 'always' : 'never'}
        dpr={[1, small ? 1.1 : 1.6]}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 2], fov: 28.0725, near: 0.1, far: 10 }}
        onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', fail, { once: true })}
      >
        <Field small={small} enabled={enabled} transform={transform} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  )
}
