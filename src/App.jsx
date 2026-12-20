import { Canvas } from '@react-three/fiber'
import { useState, useRef } from 'react'
import { useOfficeState } from './hooks/useOfficeState.js'
import OfficeScene from './scene/OfficeScene.jsx'
import AgentDesk from './scene/AgentDesk.jsx'
import ResetCameraButton from './ui/ResetCameraButton.jsx'
import { DESK_POSITIONS, CAMERA_START } from './lib/constants.js'

function App() {
  const { agents, status, errorCode } = useOfficeState()
  const [selectedAgentId, setSelectedAgentId] = useState(null)
  const controlsRef = useRef()

  const handleDeskClick = (e, agentId) => {
    e.stopPropagation()
    setSelectedAgentId((prev) => (prev === agentId ? null : agentId))
  }

  const handleCanvasClick = () => {
    setSelectedAgentId(null)
  }

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.target.set(...CAMERA_START.target)
      controlsRef.current.object.position.set(...CAMERA_START.position)
      controlsRef.current.update()
    }
  }

  return (
    <div className="w-screen h-screen bg-gray-900">
      {/* Canvas 3D */}
      <Canvas
        camera={{ position: CAMERA_START.position, fov: 45 }}
        shadows
        onClick={handleCanvasClick}
      >
        <OfficeScene controlsRef={controlsRef} />
        {agents.map((agent) => (
          <AgentDesk
            key={agent.id}
            agent={agent}
            position={DESK_POSITIONS[agent.id]}
            onClick={(e) => handleDeskClick(e, agent.id)}
            isSelected={selectedAgentId === agent.id}
          />
        ))}
      </Canvas>

      {/* Tombol Reset */}
      <ResetCameraButton onReset={handleResetCamera} />

      {/* Badge status sementara (HUD penuh di Tahap 5) */}
      <div className="fixed top-4 left-4 px-4 py-2 bg-gray-800 text-white rounded shadow-lg">
        <div className="text-sm">
          Status:{' '}
          <span
            className={
              status === 'live'
                ? 'text-green-400 font-bold'
                : status === 'stale'
                ? 'text-yellow-400 font-bold'
                : 'text-red-400 font-bold'
            }
          >
            {status.toUpperCase()}
          </span>
        </div>
        {errorCode && <div className="text-xs text-red-300 mt-1">{errorCode}</div>}
      </div>
    </div>
  )
}

export default App

