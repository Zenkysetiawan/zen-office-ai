import { OrbitControls } from '@react-three/drei'
import { CONTROLS_LIMITS } from '../lib/constants.js'

function OfficeScene({ controlsRef }) {
  return (
    <>
      {/* Cahaya */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-5, 8, -3]} intensity={0.3} />

      {/* Lantai 14×10 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>

      {/* Dinding belakang */}
      <mesh position={[0, 2, -5]} receiveShadow>
        <planeGeometry args={[14, 4]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* OrbitControls */}
      <OrbitControls
        ref={controlsRef}
        target={CONTROLS_LIMITS.target}
        minDistance={CONTROLS_LIMITS.minDistance}
        maxDistance={CONTROLS_LIMITS.maxDistance}
        maxPolarAngle={CONTROLS_LIMITS.maxPolarAngle}
        screenSpacePanning={false}
        enableDamping
      />
    </>
  )
}

export default OfficeScene
