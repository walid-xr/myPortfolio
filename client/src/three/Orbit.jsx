import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useRef } from 'react'
import { logos } from '../config/skills'

const ring = Array.from({ length: 91 }, (_, i) => [
  2.38 * Math.cos((i * Math.PI) / 45),
  0,
  2.38 * Math.sin((i * Math.PI) / 45),
])
function System({ items, select, active }) {
  const group = useRef()
  useFrame(({ pointer }, dt) => {
    group.current.rotation.y += Math.min(dt, 0.06) * (0.21 + pointer.x * 0.27)
    group.current.rotation.x += (0.39 + pointer.y * 0.32 - group.current.rotation.x) * 0.04
  })
  return (
    <group ref={group} rotation={[0.36, 0, 0.25]}>
      <Line points={ring} color="#516239" lineWidth={1} />
      <Line points={ring} rotation={[1, 0, 0]} color="#333d25" lineWidth={1} />
      <mesh>
        <icosahedronGeometry args={[0.88, 1]} />
        <meshBasicMaterial color="#a3ff12" wireframe />
      </mesh>
      {items.map((key, i) => {
        const a = (i * 2 * Math.PI) / items.length
        return (
          <Icon
            key={key}
            name={key}
            position={[Math.cos(a) * 2.38, 0, Math.sin(a) * 2.38]}
            current={i === active}
            onSelect={() => select(i)}
          />
        )
      })}
    </group>
  )
}
import { useTexture } from '@react-three/drei'
function Icon({ name, current, position, onSelect }) {
  const map = useTexture('/icons/' + (logos[name] || 'code') + '.svg')
  return (
    <sprite position={position} onClick={onSelect} scale={current ? [0.85, 0.85, 1] : [0.62, 0.62, 1]}>
      <spriteMaterial map={map} color={current ? '#a3ff12' : '#efefef'} />
    </sprite>
  )
}
export default function Orbit({ enabled, fail, ...props }) {
  return (
    <Canvas
      dpr={[1, 1.35]}
      frameloop={enabled ? 'always' : 'never'}
      camera={{ position: [0, 0, 7.8], fov: 44 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', fail, { once: true })}
    >
      <System {...props} />
    </Canvas>
  )
}
