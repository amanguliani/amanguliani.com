import type { Rooms, Row } from './api.ts'

// Vite and tests use the same optimistic concurrency contract as Netlify.
export class MemoryRooms implements Rooms {
  private rows = new Map<string, Row>()
  collisions = 0

  async read(code: string) {
    const row = this.rows.get(code)
    return row ? { row: structuredClone(row), etag: String(row.revision) } : null
  }

  async save(code: string, row: Row, etag?: string) {
    if (this.rows.get(code)?.revision.toString() !== etag) {
      this.collisions++
      return false
    }
    this.rows.set(code, structuredClone(row))
    return true
  }
}
