"use client";

import { useState, useSyncExternalStore } from "react";
import { ELEMENTS } from "@/data/elements";
import { boardRows, elementsInRange, type GameRange } from "@/lib/game/range";
import { sessionReducer, startSession, summarize, type Session } from "@/lib/game/session";
import { loadRange, saveRange } from "@/lib/game/storage";
import { cellAtPoint, GameBoard } from "./GameBoard";
import { GameCard } from "./GameCard";
import { GameResults } from "./GameResults";
import { RangePicker } from "./RangePicker";

interface PeriodicTableGameProps {
  random?: () => number;
  now?: () => number;
}

const noSubscription = () => () => {};
const byNumber = (n: number) => ELEMENTS.find((e) => e.number === n)!;

/** The whole game: choose a range, place the cards, see the results. */
export function PeriodicTableGame({ random = Math.random, now = Date.now }: PeriodicTableGameProps) {
  // The saved range lives in this browser only, so the game renders after hydration.
  const inBrowser = useSyncExternalStore(noSubscription, () => true, () => false);
  const [range, setRange] = useState<GameRange | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [announcement, setAnnouncement] = useState("");

  if (!inBrowser) return <p className="game-loading">載入中…</p>;

  const begin = (next: GameRange) => {
    saveRange(next);
    setRange(next);
    setSession(startSession(elementsInRange(next, ELEMENTS), random, now()));
    setAnnouncement("");
  };

  if (!session || !range) return <RangePicker initial={range ?? loadRange()} onStart={begin} />;

  if (session.finishedAt !== null) {
    return (
      <GameResults summary={summarize(session)} onReplay={() => begin(range)} onChangeRange={() => setSession(null)} />
    );
  }

  const card = session.deck[0];
  const place = (cell: number) => {
    if (session.placed.includes(cell)) return;
    const text = cell === card ? `放對了：${byNumber(card).nameZh}` : "位置不對";
    // A no-break space makes a repeated message a change, so screen readers say it again.
    setAnnouncement((previous) => (previous === text ? `${text}\u00a0` : text));
    setSession(sessionReducer(session, { type: "place", cell, now: now() }));
  };

  return (
    <div className="game-play">
      <GameBoard
        rows={boardRows(range)}
        placed={new Set(session.placed)}
        missCell={session.lastMiss}
        onPlace={place}
      />
      <div className="game-play__hand">
        <p role="status" className="game-feedback" data-miss={session.lastMiss !== null || undefined}>
          {announcement}
        </p>
        <GameCard
          element={byNumber(card)}
          remaining={session.deck.length}
          onSkip={() => {
            setAnnouncement("");
            setSession(sessionReducer(session, { type: "skip" }));
          }}
          onDrop={(x, y) => {
            const cell = cellAtPoint(x, y);
            if (cell !== null) place(cell);
          }}
        />
      </div>
    </div>
  );
}
