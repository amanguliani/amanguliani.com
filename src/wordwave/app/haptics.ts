import type { View } from '../game/engine.ts'

const patterns = {
  clue: [35, 55, 35],
  correct: [20],
  turn: [95],
  timeout: [70, 55, 70, 55, 70],
  gameOver: [50, 60, 50, 60, 150],
}

// A single server update can both finish a turn and deal the next AI clue.
// Give the ending priority and never replay events on chat or presence syncs.
export function hapticEvent(previous: View, next: View): keyof typeof patterns | undefined {
  if (previous.code !== next.code || next.revision <= previous.revision) return
  const newGame = previous.gameNumber !== next.gameNumber
  if (next.phase === 'end') {
    if (newGame || previous.phase !== 'end') return 'gameOver'
    return
  }
  if (next.phase !== 'round') return
  if (!newGame && next.history.length > previous.history.length) {
    return next.history.at(-1)?.reason === 'timeout' ? 'timeout' : 'turn'
  }
  if (next.turn?.clue && (newGame || !previous.turn?.clue)) return 'clue'
  if (!newGame && next.revealed.length > previous.revealed.length) return 'correct'
}

export function vibrate(event: keyof typeof patterns | 'off') {
  if (document.hidden || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(event === 'off' ? 0 : patterns[event])
  } catch {
    // Device policy may block feedback. Gameplay should still continue.
  }
}
