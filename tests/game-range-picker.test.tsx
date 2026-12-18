import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { RangePicker } from "@/components/game/RangePicker";
import { DEFAULT_RANGE, RANGE_STORAGE_KEY } from "@/lib/game/range";
import { loadRange, saveRange } from "@/lib/game/storage";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it("starts with the given range and reports the card count", async () => {
  const onStart = vi.fn();
  render(
    <RangePicker initial={{ kind: "period", upTo: 3 }} onStart={onStart} />,
  );
  expect(
    screen.getByRole("radio", { name: "到第 3 週期（18）" }),
  ).toBeChecked();
  await userEvent.click(screen.getByRole("button", { name: "開始，共 18 張" }));
  expect(onStart).toHaveBeenCalledWith({ kind: "period", upTo: 3 });
});

it("category tab combines the chosen categories", async () => {
  const onStart = vi.fn();
  render(<RangePicker initial={DEFAULT_RANGE} onStart={onStart} />);
  await userEvent.click(screen.getByRole("tab", { name: "依分類" }));
  expect(screen.getByRole("button", { name: /^開始/ })).toBeDisabled();
  expect(screen.getByText("請至少選一個分類")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("checkbox", { name: "鹵素（6）" }));
  await userEvent.click(
    screen.getByRole("checkbox", { name: "稀有氣體（7）" }),
  );
  await userEvent.click(screen.getByRole("button", { name: "開始，共 13 張" }));
  expect(onStart).toHaveBeenCalledWith({
    kind: "category",
    ids: ["halogen", "noble-gas"],
  });
});

it("custom needs five elements", async () => {
  const onStart = vi.fn();
  render(<RangePicker initial={DEFAULT_RANGE} onStart={onStart} />);
  await userEvent.click(screen.getByRole("tab", { name: "自訂" }));
  for (const n of [1, 2, 3, 4])
    await userEvent.click(
      screen.getByRole("button", { name: new RegExp(`^${n} 號元素`) }),
    );
  expect(screen.getByRole("button", { name: /^1 號元素/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByText("已選 4 個")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^開始/ })).toBeDisabled();
  expect(screen.getByText("請至少選 5 個元素")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /^5 號元素/ }));
  await userEvent.click(screen.getByRole("button", { name: "開始，共 5 張" }));
  expect(onStart).toHaveBeenCalledWith({
    kind: "custom",
    numbers: [1, 2, 3, 4, 5],
  });
});

it("switching tabs keeps each tab's choice", async () => {
  render(
    <RangePicker
      initial={{ kind: "category", ids: ["halogen"] }}
      onStart={vi.fn()}
    />,
  );
  expect(screen.getByRole("tab", { name: "依分類" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await userEvent.click(screen.getByRole("tab", { name: "依週期" }));
  await userEvent.click(screen.getByRole("tab", { name: "依分類" }));
  expect(screen.getByRole("checkbox", { name: "鹵素（6）" })).toBeChecked();
});

it("storage remembers the range and falls back when it fails", () => {
  saveRange({ kind: "period", upTo: 5 });
  expect(localStorage.getItem(RANGE_STORAGE_KEY)).not.toBeNull();
  expect(loadRange()).toEqual({ kind: "period", upTo: 5 });
  localStorage.setItem(RANGE_STORAGE_KEY, "{broken");
  expect(loadRange()).toEqual(DEFAULT_RANGE);
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(loadRange()).toEqual(DEFAULT_RANGE);
  expect(() => saveRange(DEFAULT_RANGE)).not.toThrow();
});
