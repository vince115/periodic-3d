"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { ChemicalElement } from "@/types/element";

interface GameCardProps {
  element: ChemicalElement;
  remaining: number;
  onSkip: () => void;
  /** A mouse drag of the card ended at this screen point. */
  onDrop: (x: number, y: number) => void;
}

/**
 * The card in hand. Tapping or clicking a board cell places it; a mouse can also drag it.
 * Touch never drags, so scrolling the board on a phone cannot drop a card by accident.
 */
export function GameCard({ element, remaining, onSkip, onDrop }: GameCardProps) {
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => () => stopDrag.current?.(), []);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button")) return;
    event.preventDefault(); // no text selection while dragging
    const move = (e: PointerEvent) => setGhost({ x: e.clientX, y: e.clientY });
    const up = (e: PointerEvent) => {
      stop();
      onDrop(e.clientX, e.clientY);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      stopDrag.current = null;
      setGhost(null);
    };
    stopDrag.current?.();
    stopDrag.current = stop;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    setGhost({ x: event.clientX, y: event.clientY });
  };

  return (
    <div className="game-card" data-testid="game-card" data-dragging={ghost ? "" : undefined} onPointerDown={startDrag}>
      <div className="game-card__face">
        <p className="game-card__name">{element.nameZh}</p>
        <p className="game-card__bopomofo">{element.nameZhBopomofo}</p>
        <p className="game-card__symbol" data-testid="game-card-symbol">
          {element.symbol}
        </p>
        <p className="game-card__english" lang="en">
          {element.name}
        </p>
      </div>
      <div className="game-card__side">
        <span className="game-card__remaining">剩 {remaining} 張</span>
        <button type="button" className="game-secondary" onClick={onSkip}>
          跳過
        </button>
      </div>
      {ghost && (
        <span aria-hidden className="game-drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          {element.symbol}
        </span>
      )}
    </div>
  );
}
