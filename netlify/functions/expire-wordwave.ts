import { getStore } from '@netlify/blobs'
import { ttl } from '../../src/wordwave/api.ts'

export const config = { schedule: '17 * * * *' }

export default async function cleanup() {
  const store = getStore({ name: 'wordwave-rooms', consistency: 'strong' })
  // Allow in-flight moves to finish after the API stops accepting new moves.
  const cutoff = Date.now() - ttl - 60_000
  for await (const { blobs } of store.list({ paginate: true })) {
    for (let i = 0; i < blobs.length; i += 10) {
      await Promise.all(blobs.slice(i, i + 10).map(async ({ key }) => {
        const entry = await store.getMetadata(key)
        if (Number(entry?.metadata.updated) < cutoff) await store.delete(key)
      }))
    }
  }
}
