import { useEffect, useState, useRef } from 'react'
import { normalizeState } from '../lib/normalizeState.js'
import { POLL_INTERVAL_MS, REQUEST_TIMEOUT_MS, ERROR_CODES } from '../lib/constants.js'

export function useOfficeState() {
  const [agents, setAgents] = useState([])
  const [status, setStatus] = useState('error')
  const [errorCode, setErrorCode] = useState(null)
  const [lastSuccessAt, setLastSuccessAt] = useState(null)
  const lastValidData = useRef(null)

  useEffect(() => {
    let cancelled = false
    let timeoutId = null
    let pollTimeoutId = null

    async function fetchData() {
      if (cancelled) return

      const controller = new AbortController()
      let timedOut = false

      timeoutId = setTimeout(() => {
        timedOut = true
        controller.abort()
      }, REQUEST_TIMEOUT_MS)

      try {
        const res = await fetch('/api/office-state', { signal: controller.signal })
        clearTimeout(timeoutId)
        timeoutId = null

        if (cancelled) return

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          const code = body.error
          const knownCodes = Object.values(ERROR_CODES)
          const finalCode = knownCodes.includes(code) ? code : ERROR_CODES.NETWORK_ERROR

          if (finalCode === ERROR_CODES.FILE_NOT_FOUND) {
            // FILE_NOT_FOUND: hapus data lama
            const defaultAgents = normalizeState({})
            if (!cancelled) {
              setAgents(defaultAgents)
              setStatus('error')
              setErrorCode(finalCode)
              lastValidData.current = null
            }
          } else {
            // Error lain: pakai data lama
            if (!cancelled) {
              const prevStatus = status === 'live' || status === 'stale' ? 'stale' : 'error'
              setStatus(prevStatus)
              setErrorCode(finalCode)
            }
          }
        } else {
          const raw = await res.json()
          if (cancelled) return

          const normalized = normalizeState(raw)
          lastValidData.current = normalized
          setAgents(normalized)
          setStatus('live')
          setErrorCode(null)
          setLastSuccessAt(new Date())
        }
      } catch (err) {
        clearTimeout(timeoutId)
        timeoutId = null

        if (cancelled) return
        if (err.name === 'AbortError' && timedOut) {
          // Timeout: NETWORK_ERROR
          if (!cancelled) {
            const prevStatus = status === 'live' || status === 'stale' ? 'stale' : 'error'
            setStatus(prevStatus)
            setErrorCode(ERROR_CODES.NETWORK_ERROR)
          }
        } else if (err.name === 'AbortError') {
          // Pembatalan disengaja: abaikan
          return
        } else {
          // Error lain
          if (!cancelled) {
            const prevStatus = status === 'live' || status === 'stale' ? 'stale' : 'error'
            setStatus(prevStatus)
            setErrorCode(ERROR_CODES.NETWORK_ERROR)
          }
        }
      } finally {
        if (timeoutId) clearTimeout(timeoutId)
        if (!cancelled) {
          pollTimeoutId = setTimeout(fetchData, POLL_INTERVAL_MS)
        }
      }
    }

    fetchData()

    return () => {
      cancelled = true
      if (timeoutId) clearTimeout(timeoutId)
      if (pollTimeoutId) clearTimeout(pollTimeoutId)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { agents, status, errorCode, lastSuccessAt }
}
