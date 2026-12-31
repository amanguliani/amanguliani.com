import { getStore } from '@netlify/blobs'
import { cloudflareCaptain } from '../../src/wordwave/cloudflare.ts'
import { play } from '../../src/wordwave/api.ts'

export default function handler(request: Request) {
  const store = getStore({ name: 'wordwave-rooms', consistency: 'strong' })
  return play(request, {
    async read(code) {
      const result = await store.getWithMetadata(code, { type: 'json' })
      if (!result) return null
      if (!result.etag) throw new Error('Missing room version')
      return { row: result.data, etag: result.etag }
    },
    async save(code, row, etag) {
      const result = await store.setJSON(code, row, {
        metadata: { updated: row.updated },
        ...(etag ? { onlyIfMatch: etag } : { onlyIfNew: true }),
      })
      return result.modified
    },
  }, cloudflareCaptain(process.env.CLOUDFLARE_ACCOUNT_ID, process.env.CLOUDFLARE_API_TOKEN))
}
