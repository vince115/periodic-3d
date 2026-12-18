/**
 * One round of the game: the deck, the cards placed so far and the mistakes.
 * Every board cell is the home of one element, so placing the card in hand on
 * cell n is right exactly when n is that card.
 */

export interface Session {
  /** deck[0] is the card in hand. */
  deck: number[];
  placed: number[];
  /** Wrong placements per card. */
  mistakes: Record<number, number>;
  startedAt: number;
  finishedAt: number | null;
  /** The cell of the latest wrong placement (for the board to flash); cleared by the next action. */
  lastMiss: number | null;
}

export type SessionAction = { type: "place"; cell: number; now: number } | { type: "skip" };

export interface SessionSummary {
  elapsedMs: number;
  totalMistakes: number;
  worst: { number: number; count: number }[];
}

const WORST_SHOWN = 5;

/** Fisher–Yates; returns a new array. */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function startSession(numbers: readonly number[], random: () => number, now: number): Session {
  return { deck: shuffle(numbers, random), placed: [], mistakes: {}, startedAt: now, finishedAt: null, lastMiss: null };
}

export function sessionReducer(session: Session, action: SessionAction): Session {
  if (session.finishedAt !== null) return session;
  const [card, ...rest] = session.deck;
  if (action.type === "skip") {
    return { ...session, deck: rest.length > 0 ? [...rest, card] : session.deck, lastMiss: null };
  }
  if (session.placed.includes(action.cell)) return session;
  if (action.cell === card) {
    return {
      ...session,
      deck: rest,
      placed: [...session.placed, card],
      finishedAt: rest.length === 0 ? action.now : null,
      lastMiss: null,
    };
  }
  return {
    ...session,
    mistakes: { ...session.mistakes, [card]: (session.mistakes[card] ?? 0) + 1 },
    lastMiss: action.cell,
  };
}

export function summarize(session: Session): SessionSummary {
  const counts = Object.entries(session.mistakes)
    .map(([number, count]) => ({ number: Number(number), count }))
    .filter(({ count }) => count > 0);
  return {
    elapsedMs: (session.finishedAt ?? session.startedAt) - session.startedAt,
    totalMistakes: counts.reduce((sum, { count }) => sum + count, 0),
    worst: counts.sort((a, b) => b.count - a.count || a.number - b.number).slice(0, WORST_SHOWN),
  };
}
