import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { PeriodicTableGame } from "@/components/game/PeriodicTableGame";
import { ELEMENTS } from "@/data/elements";
import { getGridPosition } from "@/lib/element-layout";

afterEach(() => {
  localStorage.clear();
  Reflect.deleteProperty(document, "elementFromPoint");
});

function setup() {
  let t = 0;
  const user = userEvent.setup();
  render(<PeriodicTableGame random={() => 0} now={() => (t += 1000)} />);
  return user;
}

const bySymbol = (symbol: string) => ELEMENTS.find((e) => e.symbol === symbol)!;
const byNumber = (n: number) => ELEMENTS.find((e) => e.number === n)!;
const emptyLabel = (n: number) => {
  const { row, column } = getGridPosition(byNumber(n));
  return `第 ${row} 列第 ${column} 行的空格`;
};
const card = () => screen.getByTestId("game-card");
const cardElement = () => bySymbol(within(card()).getByTestId("game-card-symbol").textContent!);
const emptyCell = (n: number) => screen.getByRole("button", { name: emptyLabel(n) });
const status = () => screen.getByRole("status");

async function start(user: ReturnType<typeof userEvent.setup>, count = 10) {
  await user.click(screen.getByRole("button", { name: `開始，共 ${count} 張` }));
}

async function placeAll(user: ReturnType<typeof userEvent.setup>) {
  while (screen.queryByTestId("game-card")) await user.click(emptyCell(cardElement().number));
}

it("plays a round by clicking cells", async () => {
  const user = setup();
  await user.click(screen.getByRole("radio", { name: "第 1–2 週期（10）" }));
  await start(user);
  for (let i = 0; i < 10; i++) {
    const element = cardElement();
    await user.click(emptyCell(element.number));
    if (i === 9) break; // the last card ends the round and the results replace the board
    expect(screen.getByRole("button", { name: `${element.number} 號元素 ${element.nameZh}` })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  }
  expect(screen.getByRole("heading", { name: "完成！" })).toBeInTheDocument();
  expect(screen.getByText("放錯 0 次")).toBeInTheDocument();
});

it("a wrong cell keeps the card and says so", async () => {
  const user = setup();
  await start(user);
  const element = cardElement();
  const wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((n) => n !== element.number)!;
  await user.click(emptyCell(wrong));
  expect(cardElement()).toBe(element);
  expect(status()).toHaveTextContent("位置不對");
  expect(emptyCell(wrong)).toHaveAttribute("data-miss");
  await user.click(emptyCell(element.number));
  expect(status()).toHaveTextContent(`放對了：${element.nameZh}`);
});

it("unplaced cells reveal nothing", async () => {
  const user = setup();
  await user.click(screen.getByRole("tab", { name: "依分類" }));
  await user.click(screen.getByRole("checkbox", { name: "鹵素（6）" }));
  await start(user, 6);
  const halogen = emptyCell(9); // F
  const other = emptyCell(8); // O
  for (const cell of [halogen, other]) expect(cell.getAttribute("aria-label")).toMatch(/^第 \d+ 列第 \d+ 行的空格$/);
  expect(halogen.className).toBe(other.className);
  expect(halogen.title).toBe(other.title);
  expect(halogen.textContent).toBe(other.textContent);
  expect(halogen.getAttributeNames().sort()).toEqual(other.getAttributeNames().sort());
  // A cell outside the range is a wrong answer, not a disabled one.
  await user.click(other);
  expect(status()).toHaveTextContent("位置不對");
});

it("placed cells ignore clicks", async () => {
  const user = setup();
  await start(user);
  const first = cardElement();
  await user.click(emptyCell(first.number));
  const next = cardElement();
  await user.click(screen.getByRole("button", { name: `${first.number} 號元素 ${first.nameZh}` }));
  expect(cardElement()).toBe(next);
  expect(status()).toHaveTextContent(`放對了：${first.nameZh}`);
  await placeAll(user);
  expect(screen.getByText("放錯 0 次")).toBeInTheDocument();
});

it("keyboard can play", async () => {
  const user = setup();
  await start(user);
  const target = getGridPosition(cardElement());
  const before = cardElement();
  for (let i = 0; i < 10 && !document.activeElement?.hasAttribute("data-pos"); i++) await user.tab();
  for (let i = 0; i < 40; i++) {
    const [row, column] = document.activeElement!.getAttribute("data-pos")!.split("-").map(Number);
    if (row === target.row && column === target.column) break;
    if (row !== target.row) await user.keyboard(row < target.row ? "{ArrowDown}" : "{ArrowUp}");
    else await user.keyboard(column < target.column ? "{ArrowRight}" : "{ArrowLeft}");
  }
  await user.keyboard("{Enter}");
  expect(cardElement()).not.toBe(before);
  expect(screen.getByText("剩 9 張")).toBeInTheDocument();
});

it("skip keeps the count and the card comes back", async () => {
  const user = setup();
  await start(user);
  const first = cardElement();
  await user.click(screen.getByRole("button", { name: "跳過" }));
  expect(screen.getByText("剩 10 張")).toBeInTheDocument();
  expect(cardElement()).not.toBe(first);
  for (let i = 0; i < 9; i++) await user.click(emptyCell(cardElement().number));
  const last = cardElement();
  await user.click(screen.getByRole("button", { name: "跳過" }));
  expect(cardElement()).toBe(last);
  expect(screen.getByText("剩 1 張")).toBeInTheDocument();
});

it("a mouse can drag the card onto a cell", async () => {
  const user = setup();
  await start(user);
  const element = cardElement();
  const target = emptyCell(element.number);
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => target });
  fireEvent.pointerDown(card(), { pointerType: "mouse", button: 0, clientX: 5, clientY: 5 });
  fireEvent.pointerUp(window, { pointerType: "mouse", clientX: 50, clientY: 50 });
  expect(status()).toHaveTextContent(`放對了：${element.nameZh}`);
});

it("touch never drags", async () => {
  const user = setup();
  await start(user);
  const element = cardElement();
  const target = emptyCell(element.number);
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => target });
  fireEvent.pointerDown(card(), { pointerType: "touch", clientX: 5, clientY: 5 });
  fireEvent.pointerUp(window, { pointerType: "touch", clientX: 50, clientY: 50 });
  expect(cardElement()).toBe(element);
  expect(status()).toHaveTextContent(`第一張：${element.nameZh}`); // no placement, right or wrong
});

it("results list the hardest elements and replay keeps the range", async () => {
  const user = setup();
  await start(user);
  const element = cardElement();
  const wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((n) => n !== element.number)!;
  await user.click(emptyCell(wrong));
  await user.click(emptyCell(wrong));
  await placeAll(user);
  expect(screen.getByText("放錯 2 次")).toBeInTheDocument();
  const hardest = screen.getByRole("list", { name: "最常放錯" });
  expect(within(hardest).getByText(new RegExp(element.nameZh))).toHaveTextContent("2 次");

  await user.click(screen.getByRole("button", { name: "再玩一次" }));
  expect(screen.getByText("剩 10 張")).toBeInTheDocument();
  await placeAll(user);
  expect(screen.getByText("全部一次就放對")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "換範圍" }));
  expect(screen.getByRole("heading", { name: "選擇挑戰範圍" })).toBeInTheDocument();
});
