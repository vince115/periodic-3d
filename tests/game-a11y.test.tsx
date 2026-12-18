import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { PeriodicTableGame } from "@/components/game/PeriodicTableGame";
import { ELEMENTS } from "@/data/elements";
import { getGridPosition } from "@/lib/element-layout";

afterEach(() => localStorage.clear());

const css = readFileSync("src/app/globals.css", "utf8");
/** Declarations of the first rule whose selector list is exactly `selector`. */
const rule = (selector: string) => css.match(new RegExp(`(?:^|\\n)${selector.replace(/[[\]().*]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";

const cardElement = () =>
  ELEMENTS.find((e) => e.symbol === within(screen.getByTestId("game-card")).getByTestId("game-card-symbol").textContent)!;
const cellOf = (n: number) => {
  const { row, column } = getGridPosition(ELEMENTS.find((e) => e.number === n)!);
  return screen.getByRole("button", { name: `第 ${row} 列第 ${column} 行的空格` });
};

function setup() {
  const user = userEvent.setup();
  render(<PeriodicTableGame random={() => 0} now={() => 0} />);
  return user;
}

it("keeps a focused board cell clear of the sticky card", () => {
  expect(rule("[data-game-board] button")).toMatch(/scroll-margin-bottom:\s*\d/);
});

it("miss text uses a theme colour readable in both themes", () => {
  expect(rule(".game-feedback[data-miss]")).toMatch(/color:\s*var\(--miss-text\)/);
  expect(rule(":root")).toMatch(/--miss-text:/);
  expect(rule(':root[data-theme="light"]')).toMatch(/--miss-text:\s*#dc2626/);
});

it("moves focus with each screen", async () => {
  const user = setup();
  expect(document.activeElement).toBe(document.body); // opening the page does not steal focus
  await user.click(screen.getByRole("button", { name: "開始，共 10 張" }));
  expect(document.activeElement).toHaveAttribute("data-pos");
  while (screen.queryByTestId("game-card")) await user.click(cellOf(cardElement().number));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "完成！" }));
  await user.click(screen.getByRole("button", { name: "換範圍" }));
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "選擇挑戰範圍" }));
  await user.click(screen.getByRole("button", { name: "開始，共 10 張" }));
  await user.click(screen.getByRole("button", { name: "跳過" }));
  while (screen.queryByTestId("game-card")) await user.click(cellOf(cardElement().number));
  await user.click(screen.getByRole("button", { name: "再玩一次" }));
  expect(document.activeElement).toHaveAttribute("data-pos");
});

it("announces the card in hand", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: "開始，共 10 張" }));
  const first = cardElement();
  expect(screen.getByRole("status")).toHaveTextContent(`第一張：${first.nameZh}`);
  await user.click(screen.getByRole("button", { name: "跳過" }));
  const second = cardElement();
  expect(screen.getByRole("status")).toHaveTextContent(`下一張：${second.nameZh}`);
  await user.click(cellOf(second.number));
  expect(screen.getByRole("status")).toHaveTextContent(`放對了：${second.nameZh}。下一張：${cardElement().nameZh}`);
});
