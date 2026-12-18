import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { GameCard } from "@/components/game/GameCard";
import { ELEMENTS } from "@/data/elements";

const iron = ELEMENTS.find((e) => e.symbol === "Fe")!;

it("looks like a playing card: the symbol in two corners, hidden from screen readers", () => {
  render(<GameCard element={iron} remaining={5} onSkip={vi.fn()} onDrop={vi.fn()} />);
  const card = screen.getByTestId("game-card");
  const corners = card.querySelectorAll(".game-card__corner");
  expect(corners).toHaveLength(2);
  for (const corner of corners) {
    expect(corner).toHaveAttribute("aria-hidden", "true");
    expect(corner).toHaveTextContent("Fe");
  }
  expect(within(card).getByText("鐵")).toBeInTheDocument();
  expect(within(card).getByText(iron.nameZhBopomofo)).toBeInTheDocument();
  expect(within(card).getByText("Iron")).toBeInTheDocument();
  expect(card).not.toHaveTextContent("26"); // no atomic number on the card
});

it("stacks the cards still under it in the deck", () => {
  const { rerender } = render(<GameCard element={iron} remaining={5} onSkip={vi.fn()} onDrop={vi.fn()} />);
  const deck = screen.getByTestId("game-deck");
  expect(deck).toHaveAttribute("data-stack", "2");
  rerender(<GameCard element={iron} remaining={2} onSkip={vi.fn()} onDrop={vi.fn()} />);
  expect(deck).toHaveAttribute("data-stack", "1");
  rerender(<GameCard element={iron} remaining={1} onSkip={vi.fn()} onDrop={vi.fn()} />);
  expect(deck).toHaveAttribute("data-stack", "0");
});
