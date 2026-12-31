import type { CaptainChoice } from './game/engine.ts'

const model = '@cf/google/gemma-4-26b-a4b-it'
const instructions = [
  'Choose a clue for a word association game. Return ONLY the zero-based option index as a single digit.',
  'Each option lists a clue and its intended cards. Think like a human guesser.',
  'Reject ambiguity with the black card first, then opposing cards, then neutrals.',
  'Prefer natural specific links to every intended card, then more targets. Option 0 wins ties.',
  'hi means Roman Hindi, mix means Hindi and English. Consider Indian cultural references.',
  'For pictures, use visible details in the tags.',
].join(' ')

// Runs only in the server function. No room identifiers, player input or chat.
type Outcome = 'pending' | 'accepted' | 'invalid' | `http-${number}`
export function cloudflareCaptain(account?:string, token?:string, send=fetch,
  report?:(outcome:Outcome)=>void): CaptainChoice | undefined {
  account=account?.trim()
  if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token?.trim()) return
  return async board => {
    report?.('pending')
    const response = await send(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
      method:'POST',
      headers:{Authorization:`Bearer ${token.trim()}`, 'Content-Type':'application/json'},
      signal:AbortSignal.timeout(2500),
      body:JSON.stringify({
        messages:[{role:'system',content:instructions},{role:'user',content:JSON.stringify(board)}],
        temperature:0, max_tokens:16,
      }),
    })
    if (!response.ok) {
      report?.(`http-${response.status}`)
      console.warn('Wordwave Workers AI fallback', response.status)
      return 0
    }
    const data = await response.json() as {
      success?:boolean, result?:{choices?:{message?:{content?:unknown}}[], response?:unknown}
    }
    const answer = data?.result?.choices?.[0]?.message?.content ?? data?.result?.response
    if (data?.success !== true || typeof answer !== 'string' ||
        !/^[0-9]$/.test(answer.trim()) || Number(answer)>=board.options.length) {
      report?.('invalid')
      console.warn('Wordwave Workers AI fallback, invalid choice')
      return 0
    }
    report?.('accepted')
    console.info('Wordwave Workers AI choice accepted')
    return Number(answer)
  }
}
