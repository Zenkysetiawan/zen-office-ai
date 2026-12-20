import { Html } from '@react-three/drei'
import Avatar from './Avatar.jsx'
import { STATUS_COLORS, AGENT_ACCENTS } from '../lib/constants.js'

function AgentDesk({ agent, position, onClick, isSelected }) {
  const [x, z] = position
  const lightColor = STATUS_COLORS[agent.status] || STATUS_COLORS.idle
  const accentColor = AGENT_ACCENTS[agent.id] || '#6b7280'

  return (
    <group position={[x, 0, z]} onClick={onClick}>
      {/* Meja */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#4b5563" />
      </mesh>

      {/* Kursi */}
      <mesh position={[0, 0.25, 0.5]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.1]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0, 0.5, 0.5]} castShadow>
        <boxGeometry args={[0.5, 0.05, 0.5]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      {/* Monitor */}
      <mesh position={[0, 0.65, -0.2]} castShadow>
        <boxGeometry args={[0.5, 0.35, 0.05]} />
        <meshStandardMaterial color="#1f2937" emissive={lightColor} emissiveIntensity={0.3} />
      </mesh>

      {/* Lampu indikator meja */}
      <mesh position={[-0.6, 0.45, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color={lightColor} emissive={lightColor} emissiveIntensity={0.8} />
      </mesh>

      {/* Avatar */}
      <Avatar agentId={agent.id} />

      {/* Label nama dengan garis aksen */}
      <Html position={[0, 1.5, 0]} center>
        <div style={{ pointerEvents: 'none', textAlign: 'center' }}>
          <div
            style={{
              color: 'white',
              fontSize: '14px',
              fontWeight: 'bold',
              padding: '4px 8px',
              background: 'rgba(0,0,0,0.7)',
              borderRadius: '4px',
              whiteSpace: 'nowrap',
              maxWidth: '200px',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {agent.name || agent.id}
          </div>
          <div
            style={{
              width: '40px',
              height: '2px',
              background: accentColor,
              margin: '4px auto 0'
            }}
          />
        </div>
      </Html>

      {/* Penanda terpilih */}
      {isSelected && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.4, 32]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
      )}
    </group>
  )
}

export default AgentDesk
