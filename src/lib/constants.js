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
