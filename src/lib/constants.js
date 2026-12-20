// Daftar ID agen dalam urutan tampilan (3 baris belakang + 2 baris depan)
export const AGENT_IDS = ['sekretaris', 'riset', 'skrip', 'produksi', 'arsip']

// Status yang valid
export const VALID_STATUSES = ['idle', 'working', 'waiting_acc']

// Warna untuk setiap status (dipakai untuk lampu, monitor, dan badge)
export const STATUS_COLORS = {
  idle: '#10b981',      // hijau
  working: '#3b82f6',   // biru
  waiting_acc: '#f97316' // oranye
}

// Warna aksen per agen (baju avatar, bukan lampu)
export const AGENT_ACCENTS = {
  sekretaris: '#8B5CF6',  // ungu
  riset: '#EC4899',       // pink
  skrip: '#EAB308',       // kuning emas
  produksi: '#A16207',    // cokelat
  arsip: '#94A3B8'        // abu kebiruan
}

// Interval polling (ms)
export const POLL_INTERVAL_MS = 2000

// Timeout request (ms)
export const REQUEST_TIMEOUT_MS = 5000

// Kode error yang dikenal
export const ERROR_CODES = {
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  INVALID_JSON: 'INVALID_JSON',
  READ_FAILED: 'READ_FAILED',
  NETWORK_ERROR: 'NETWORK_ERROR'
}

// Posisi meja (x, z): baris belakang z=-2, baris depan z=1.5
export const DESK_POSITIONS = {
  sekretaris: [-3, -2],
  riset: [0, -2],
  skrip: [3, -2],
  produksi: [-1.5, 1.5],
  arsip: [1.5, 1.5]
}

// Kamera awal
export const CAMERA_START = {
  position: [8, 8, 8],
  target: [0, 0.8, -0.3]
}

// Batas OrbitControls
export const CONTROLS_LIMITS = {
  target: [0, 0.8, -0.3],
  minDistance: 6,
  maxDistance: 20,
  maxPolarAngle: Math.PI / 2 - 0.08
}
