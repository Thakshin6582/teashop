import { Canvas } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'

function FloatingLeaf({ position, rotation, scale, reduceMotion }) {
  return (
    <Float speed={reduceMotion ? 0 : 1.2} rotationIntensity={reduceMotion ? 0 : 0.8} floatIntensity={reduceMotion ? 0 : 0.65} floatingRange={[-0.18, 0.18]}>
      <mesh position={position} rotation={rotation} scale={scale}>
        <sphereGeometry args={[0.23, 24, 16]} />
        <meshStandardMaterial color="#9eaa78" roughness={0.42} />
      </mesh>
      <mesh position={[position[0], position[1], position[2] + 0.01]} rotation={[0, 0, rotation[2] + Math.PI / 2]} scale={[scale[0] * 0.85, scale[1] * 0.1, scale[2] * 1.02]}>
        <cylinderGeometry args={[0.006, 0.006, 0.35, 8]} />
        <meshStandardMaterial color="#e3d8b8" />
      </mesh>
    </Float>
  )
}

function Scene({ reduceMotion }) {
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 5]} intensity={2.8} />
      <pointLight position={[-3, 1, 2]} color="#ff9a3e" intensity={28} />
      <group position={[0, -0.06, 0]}>
        <FloatingLeaf position={[-1.18, 0.52, 0.2]} rotation={[0.35, 0.5, 0.5]} scale={[1.1, 0.18, 0.22]} reduceMotion={reduceMotion} />
        <FloatingLeaf position={[1.18, 0.28, -0.1]} rotation={[0.2, 0.8, -0.8]} scale={[0.92, 0.16, 0.18]} reduceMotion={reduceMotion} />
        <FloatingLeaf position={[-0.18, 1.45, -0.4]} rotation={[0.4, -0.4, -0.3]} scale={[0.78, 0.14, 0.16]} reduceMotion={reduceMotion} />
        <FloatingLeaf position={[0.42, -0.82, 0.1]} rotation={[0.25, 0.2, 0.8]} scale={[0.72, 0.14, 0.16]} reduceMotion={reduceMotion} />
      </group>
    </>
  )
}

export default function Tea3DModel() {
  const reduceMotion = useReducedMotion()
  return (
    <div className="hero-model" aria-label="Floating tea leaves">
      <Canvas camera={{ position: [0, 0.3, 5.2], fov: 34 }} dpr={[1, 1.3]} frameloop={reduceMotion ? 'demand' : 'always'}>
        <Scene reduceMotion={reduceMotion} />
      </Canvas>
      <span className="model-caption">A little ritual, just for you</span>
    </div>
  )
}
