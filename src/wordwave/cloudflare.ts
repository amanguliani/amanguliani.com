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
type Outcome = 'pending' | 'accepted' | 'invalid' | 'empty' | 'truncated' | 'missing' | 'error' | `http-${number}`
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
        temperature:0, max_tokens:64, chat_template_kwargs:{enable_thinking:false},
      }),
    })
    if (!response.ok) {
      report?.(`http-${response.status}`)
      console.warn('Wordwave Workers AI fallback', response.status)
      return 0
    }
    type Completion = {choices?:{message?:{content?:unknown},finish_reason?:string}[],response?:unknown}
    const data = await response.json() as Completion & {success?:boolean, result?:Completion}
    const result = data?.result ?? data
    const choice = result?.choices?.[0]
    const answer = choice?.message?.content ?? result?.response
    const value = typeof answer==='number' || typeof answer==='string' ? String(answer).trim() : ''
    const failure = data?.success===false ? 'error' :
      choice?.finish_reason==='length' ? 'truncated' :
      answer==null ? 'missing' : answer==='' ? 'empty' :
      !/^[0-9]$/.test(value) || Number(value)>=board.options.length ? 'invalid' : undefined
    if (failure) {
      report?.(failure)
      console.warn('Wordwave Workers AI fallback', failure)
      return 0
    }
    report?.('accepted')
    console.info('Wordwave Workers AI choice accepted')
    return Number(value)
  }
}
