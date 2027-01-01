// Keep human clues intact for display. Only comparisons and bot lookups
// ignore capitalization and one-word punctuation.
export function clueWord(text:string){
  return text.trim().toLowerCase().replace(/[-‑.'’]/g,'');
}
