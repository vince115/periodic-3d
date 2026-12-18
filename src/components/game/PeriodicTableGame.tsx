"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
  const root = useRef<HTMLDivElement>(null);
  /** Set when the player moves to another screen, so focus follows instead of dropping to the page. */
  const screenChanged = useRef(false);
  const screen = !session ? "pick" : session.finishedAt === null ? "play" : "results";

  useEffect(() => {
    if (!screenChanged.current) return;
    screenChanged.current = false;
    root.current
      ?.querySelector<HTMLElement>("[data-focus-target], [data-game-board] [tabindex='0']")
      ?.focus();
  }, [screen, session?.startedAt]);

  if (!inBrowser) return <p className="game-loading">載入中…</p>;

  const announce = (text: string) =>
    // A no-break space makes a repeated message a change, so screen readers say it again.
    setAnnouncement((previous) => (previous === text ? `${text}\u00a0` : text));
  const nameOf = (n: number) => byNumber(n).nameZh;

  const begin = (next: GameRange) => {
    const started = startSession(elementsInRange(next, ELEMENTS), random, now());
    saveRange(next);
    setRange(next);
    setSession(started);
    announce(`第一張：${nameOf(started.deck[0])}`);
    screenChanged.current = true;
  };

  if (!session || !range) {
    return (
      <div ref={root}>
        <RangePicker initial={range ?? loadRange()} onStart={begin} />
      </div>
    );
  }

  if (session.finishedAt !== null) {
    return (
      <div ref={root}>
        <GameResults
          summary={summarize(session)}
          onReplay={() => begin(range)}
          onChangeRange={() => {
            setSession(null);
            screenChanged.current = true;
          }}
        />
      </div>
    );
  }

  const card = session.deck[0];
  const place = (cell: number) => {
    if (session.placed.includes(cell)) return;
    const next = sessionReducer(session, { type: "place", cell, now: now() });
    if (cell !== card) announce("位置不對");
    else if (next.finishedAt !== null) announce(`放對了：${nameOf(card)}`);
    else announce(`放對了：${nameOf(card)}。下一張：${nameOf(next.deck[0])}`);
    if (next.finishedAt !== null) screenChanged.current = true;
    setSession(next);
  };

  return (
    <div className="game-play" ref={root}>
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
            const next = sessionReducer(session, { type: "skip" });
            announce(`下一張：${nameOf(next.deck[0])}`);
            setSession(next);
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
