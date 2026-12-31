import type { PreviewServer, ViteDevServer } from 'vite'
import { play } from './src/wordwave/api.ts'
import { MemoryRooms } from './src/wordwave/memory.ts'

export function wordwaveLocal(server: ViteDevServer | PreviewServer) {
  const rooms = new MemoryRooms()
  server.middlewares.use('/api/game', async (req, res, next) => {
    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 1200) break
      }
      const response = await play(new Request('http://localhost/api/game', {
        method: req.method,
        headers: { 'Content-Type': req.headers['content-type'] ?? '' },
        body: req.method === 'POST' ? body : undefined,
      }), rooms)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    } catch (error) {
      next(error)
    }
  })
}
