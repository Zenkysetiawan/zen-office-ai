import { useRef } from 'react'
import { AGENT_ACCENTS } from '../lib/constants.js'

// Avatar low-poly statis (animasi di Tahap 4)
function Avatar({ agentId }) {
  const headRef = useRef()
  const color = AGENT_ACCENTS[agentId] || '#6b7280'

  return (
    <group position={[0, 0.9, 0]}>
      {/* Kepala (mesh tersendiri untuk animasi nanti) */}
      <mesh ref={headRef} position={[0, 0.65, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#f4a460" />
      </mesh>

      {/* Badan */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.3, 0.4, 0.2]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Lengan kiri */}
      <mesh position={[-0.2, 0.3, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Lengan kanan */}
      <mesh position={[0.2, 0.3, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}

export default Avatar
