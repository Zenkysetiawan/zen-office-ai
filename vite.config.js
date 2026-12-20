import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import fs from 'node:fs/promises'
import path from 'node:path'

// Path file state: default = file Hermes asli, bisa diganti lewat OFFICE_STATE_PATH untuk pengujian
const STATE_FILE = path.resolve(
  process.env.OFFICE_STATE_PATH || 'D:/hermes-agent/office-workspace/office_state.json'
)

function officeStatePlugin() {
  return {
    name: 'office-state-api',
    configureServer(server) {
      // Middleware tanpa mount: bandingkan pathname persis
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0]
        if (pathname !== '/api/office-state') return next()

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Content-Type-Options', 'nosniff')

        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Allow', 'GET')
          return res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }))
        }

        try {
          const text = await fs.readFile(STATE_FILE, 'utf-8')
          const raw = text.replace(/^\uFEFF/, '') // buang BOM
          JSON.parse(raw) // cek sintaks saja
          if (res.writableEnded || res.destroyed) return
          res.statusCode = 200
          res.end(raw)
        } catch (err) {
          if (res.writableEnded || res.destroyed) return
          if (err.code === 'ENOENT') {
            res.statusCode = 404
            res.end(JSON.stringify({ error: 'FILE_NOT_FOUND' }))
          } else if (err instanceof SyntaxError) {
            res.statusCode = 422
            res.end(JSON.stringify({ error: 'INVALID_JSON' }))
          } else {
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'READ_FAILED' }))
          }
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), officeStatePlugin()],
  server: {
    port: 5173,
    strictPort: true,
  },
})
