import { getStore } from '@netlify/blobs'
import { cloudflareCaptain } from '../../src/wordwave/cloudflare.ts'
import { play } from '../../src/wordwave/api.ts'

export default async function handler(request: Request) {
  const store = getStore({ name: 'wordwave-rooms', consistency: 'strong' })
  // Report only the outcome of an ordinary game request. No extra model call,
  // provider response body, credentials, or clue choices leave the function.
  let outcome = 'local'
  const choose = cloudflareCaptain(process.env.CLOUDFLARE_ACCOUNT_ID,
    process.env.CLOUDFLARE_API_TOKEN, fetch, status => {
      outcome = status === 'pending' ? 'unavailable' : status
    })
  const response = await play(request, {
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
  }, choose)
  if (response.ok && request.headers.get('X-Wordwave-Diagnostics') === '1') {
    response.headers.set('X-Wordwave-Rerank', choose ? outcome : 'disabled')
  }
  return response
}
