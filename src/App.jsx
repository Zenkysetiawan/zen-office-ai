import { useOfficeState } from './hooks/useOfficeState.js'

function App() {
  const { agents, status, errorCode, lastSuccessAt } = useOfficeState()

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Virtual AI Office 3D</h1>

      {/* Status koneksi */}
      <div className="mb-6 p-4 bg-gray-800 rounded">
        <div className="flex gap-4 items-center">
          <div>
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
          {errorCode && (
            <div className="text-red-300">
              Error: <span className="font-mono">{errorCode}</span>
            </div>
          )}
          {lastSuccessAt && (
            <div className="text-gray-400 text-sm">
              Terakhir sukses: {lastSuccessAt.toLocaleTimeString('id-ID')}
            </div>
          )}
        </div>
        {errorCode === 'FILE_NOT_FOUND' && (
          <div className="mt-2 text-yellow-300">File state tidak ditemukan</div>
        )}
        {errorCode === 'INVALID_JSON' && (
          <div className="mt-2 text-yellow-300">Data sedang tidak terbaca, memakai data terakhir</div>
        )}
        {errorCode === 'READ_FAILED' && (
          <div className="mt-2 text-yellow-300">Gagal membaca file state</div>
        )}
        {errorCode === 'NETWORK_ERROR' && (
          <div className="mt-2 text-yellow-300">Tidak bisa terhubung ke server lokal</div>
        )}
      </div>

      {/* Daftar agen */}
      <div className="space-y-3">
        {agents.map((agent) => (
          <div key={agent.id} className="p-4 bg-gray-800 rounded">
            <div className="font-bold text-lg">
              {agent.id} — {agent.name || agent.id}
            </div>
            <div className="text-sm text-gray-400 mt-1">Role: {agent.role || '—'}</div>
            <div className="mt-2 flex gap-6 text-sm">
              <div>
                Status:{' '}
                <span
                  className={
                    agent.status === 'working'
                      ? 'text-blue-400 font-semibold'
                      : agent.status === 'waiting_acc'
                      ? 'text-orange-400 font-semibold'
                      : 'text-green-400 font-semibold'
                  }
                >
                  {agent.status}
                </span>
              </div>
              <div>hasData: {agent.hasData ? 'true' : 'false'}</div>
            </div>
            {agent.hasData ? (
              <>
                <div className="mt-2 text-sm">
                  <span className="text-gray-400">Tugas saat ini:</span>{' '}
                  {agent.current_task || '—'}
                </div>
                <div className="mt-1 text-sm">
                  <span className="text-gray-400">Output terakhir:</span>{' '}
                  {agent.last_output || '—'}
                </div>
                <div className="mt-1 text-sm">
                  <span className="text-gray-400">Updated:</span>{' '}
                  {agent.updated_at || 'Belum ada aktivitas'}
                </div>
              </>
            ) : (
              <div className="mt-2 text-yellow-300 italic">Belum ada data</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
