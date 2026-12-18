import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import GamePage, { metadata } from "@/app/game/page";

it("the game page has its heading, the range picker and a canonical address", () => {
  render(<GamePage />);
  expect(screen.getByRole("heading", { level: 1, name: "週期表遊戲" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "開始，共 10 張" })).toBeInTheDocument();
  expect(String(metadata.alternates?.canonical)).toMatch(/\/game$/);
});
