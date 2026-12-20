import { AGENT_IDS, VALID_STATUSES } from './constants.js'

// Validasi ketat updated_at: pola ISO-8601 + rentang kalender benar
function validateTimestamp(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null

  // Pola ISO-8601: YYYY-MM-DDTHH:mm[:ss[.sss]][Z|±HH:mm]
  const re = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/
  const m = re.exec(trimmed)
  if (!m) return null

  const year = parseInt(m[1], 10)
  const month = parseInt(m[2], 10)
  const day = parseInt(m[3], 10)
  const hour = parseInt(m[4], 10)
  const minute = parseInt(m[5], 10)
  const second = m[6] ? parseInt(m[6], 10) : 0

  // Rentang bulan
  if (month < 1 || month > 12) return null

  // Hari per bulan
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0)
  const daysInMonth = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (day < 1 || day > daysInMonth[month - 1]) return null

  // Rentang jam, menit, detik
  if (hour < 0 || hour > 23) return null
  if (minute < 0 || minute > 59) return null
  if (second < 0 || second > 59) return null

  // Validasi zona waktu (jika ada)
  if (m[7] && m[7] !== 'Z') {
    const tzMatch = /([+-])(\d{2}):?(\d{2})/.exec(m[7])
    if (tzMatch) {
      const tzHour = parseInt(tzMatch[2], 10)
      const tzMin = parseInt(tzMatch[3], 10)
      if (tzHour < 0 || tzHour > 23 || tzMin < 0 || tzMin > 59) return null
    }
  }

  // Bentuk Date untuk jaga-jaga NaN
  const d = new Date(trimmed)
  if (isNaN(d.getTime())) return null

  return trimmed
}

// Normalisasi satu agen
function normalizeAgent(id, raw) {
  // hasData: true hanya jika raw adalah objek valid (bukan null, array, primitif)
  const hasData = raw != null && typeof raw === 'object' && !Array.isArray(raw)

  if (!hasData) {
    return {
      id,
      name: null,
      role: null,
      status: 'idle',
      current_task: null,
      last_output: null,
      updated_at: null,
      hasData: false
    }
  }

  // Ambil field, jaga tipe
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name : null
  const role = typeof raw.role === 'string' && raw.role.trim() ? raw.role : null
  const status = VALID_STATUSES.includes(raw.status) ? raw.status : 'idle'
  const current_task = typeof raw.current_task === 'string' && raw.current_task.trim() ? raw.current_task : null
  const last_output = typeof raw.last_output === 'string' && raw.last_output.trim() ? raw.last_output : null
  const updated_at = validateTimestamp(raw.updated_at)

  return { id, name, role, status, current_task, last_output, updated_at, hasData: true }
}

// Fungsi utama: selalu mengembalikan array 5 agen
export function normalizeState(raw) {
  // Cek apakah raw.agents adalah objek valid
  const agentsObj =
    raw != null && typeof raw === 'object' && !Array.isArray(raw) &&
    raw.agents != null && typeof raw.agents === 'object' && !Array.isArray(raw.agents)
      ? raw.agents
      : {}

  return AGENT_IDS.map(id => normalizeAgent(id, agentsObj[id]))
}
