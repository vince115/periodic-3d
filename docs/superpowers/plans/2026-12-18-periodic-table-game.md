# 週期表遊戲 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `/game` 做一個「抽元素卡、放到週期表正確格子」的遊戲，並讓左側選單的「週期表遊戲」連過去。

**Architecture:** 純邏輯放在 `src/lib/game/`（範圍、牌局 reducer、儲存），不依賴 React；畫面放在 `src/components/game/`，只把操作轉成 reducer 動作。棋盤上每一格就是某個元素的「家」，所以「放牌」等於「點了第 n 號元素的格子」，正確與否就是 `n === 目前的牌`。

**Tech Stack:** Next.js 16.5.2 App Router 靜態匯出、React 19.2、TypeScript、Tailwind 4 與 `src/app/globals.css`、Vitest 5 + Testing Library（jsdom）。

**Spec:** `docs/superpowers/specs/2026-12-18-periodic-table-game-design.md`

## Global Constraints

- 寫 Next.js 程式前先讀 `node_modules/next/dist/docs/` 的相關頁（AGENTS.md）。
- 不新增相依套件；不 import three.js 或 `src/components/three-d/`。
- 首頁、`/3d`、`/stories` 與元素頁的初始 JavaScript 不得變大（用 scratchpad 的 `bundle.mjs` 比較前後）。
- 所有使用者看得到的文字是繁體中文；`tests/language-guard.test.ts` 會擋下簡體字。
- 卡片顯示中文名、注音、元素符號、英文名；**不顯示原子序與分類顏色**。
- 尚未放牌的格子外觀完全相同（空框、無文字、都可放）；只有已放好的格子不能再放。
- 放錯：牌留在手上、該元素放錯次數 +1；不透露正確位置。
- 自訂範圍至少 5 個元素。localStorage 鍵 `periodic-3d:game-range`；讀取失敗或不合法時用預設範圍「第 1–2 週期」。
- 尊重 `prefers-reduced-motion`；深色、淺色主題都要正常；375 px 寬時卡片固定在畫面下方，棋盤可左右捲動。
- 每個 commit 結尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。

## Review Focus

1. **最後一張牌放對**：牌堆變空時必須進入結算，不能停在沒有牌的進行中狀態（Task 2 測試）。
2. **只剩一張時按跳過**：抽到同一張，不算錯、不當掉（Task 2 測試）。
3. **localStorage 有壞資料或被停用**（無痕模式丟例外）：頁面照常開啟並用預設範圍（Task 1、Task 3 測試）。
4. **點已放好的格子或系列標示格**：什麼都不發生，不算錯（Task 4 測試）。
5. **捲動棋盤時**不能觸發放牌：只在 `click` 放牌，不在 `pointerdown`；拖曳只限 `pointerType === "mouse"`（Task 4 測試）。

---

### Task 1: 範圍與儲存

**Files:**
- Create: `src/lib/game/range.ts`
- Test: `tests/game-range.test.ts`

**Interfaces:**
- Produces:
  - `type GameRange = { kind: "period"; upTo: PeriodLimit } | { kind: "category"; ids: ElementCategoryId[] } | { kind: "custom"; numbers: number[] }`
  - `type PeriodLimit = 2 | 3 | 4 | 5 | 6 | 7`；`PERIOD_LIMITS: readonly PeriodLimit[]`（依序 2–7）
  - `DEFAULT_RANGE: GameRange = { kind: "period", upTo: 2 }`；`MIN_CUSTOM = 5`；`RANGE_STORAGE_KEY = "periodic-3d:game-range"`
  - `elementsInRange(range: GameRange, elements: readonly ChemicalElement[]): number[]`：原子序由小到大、不重複。依週期用 `period <= upTo`；依分類用 `categoryTags` 任一 id 在清單中（與圖例一致）；自訂直接取清單內存在的原子序。
  - `rangeProblem(range: GameRange): string | null`：不能開始時回傳原因（「請至少選一個分類」「請至少選 5 個元素」），可以開始時回傳 null。
  - `boardRows(range: GameRange): number[]`：棋盤要畫的列（`element-layout.ts` 的列號）。依週期：`1..upTo`，`upTo >= 6` 加 `LANTHANIDE_ROW`，`upTo === 7` 加 `ACTINIDE_ROW`；其他：1–7、9、10 全部。
  - `parseRange(raw: string | null): GameRange | null`、`serializeRange(range: GameRange): string`

- [ ] **Step 1: 寫測試** `tests/game-range.test.ts`

```ts
it("period limits give 10, 18, 36, 54, 86 and 118 elements", () => {
  expect(PERIOD_LIMITS.map((upTo) => elementsInRange({ kind: "period", upTo }, ELEMENTS).length))
    .toEqual([10, 18, 36, 54, 86, 118]);
});
it("categories count as the legend does", () => {
  const n = (ids: ElementCategoryId[]) => elementsInRange({ kind: "category", ids }, ELEMENTS).length;
  expect(n(["transition-metal"])).toBe(40);       // Lu、Lr 也算
  expect(n(["post-transition-metal"])).toBe(12);  // Po 也算
  expect(n(["halogen"])).toBe(6);
  expect(n(["noble-gas"])).toBe(7);
  expect(n(["lanthanide"])).toBe(15);
});
it("a union of categories has no duplicates", () => {
  const list = elementsInRange({ kind: "category", ids: ["transition-metal", "lanthanide"] }, ELEMENTS);
  expect(new Set(list).size).toBe(list.length);
});
it("explains why a range cannot start", () => {
  expect(rangeProblem({ kind: "category", ids: [] })).toBe("請至少選一個分類");
  expect(rangeProblem({ kind: "custom", numbers: [1, 2, 3, 4] })).toBe("請至少選 5 個元素");
  expect(rangeProblem({ kind: "custom", numbers: [1, 2, 3, 4, 5] })).toBeNull();
});
it("draws only the rows a period range needs", () => {
  expect(boardRows({ kind: "period", upTo: 3 })).toEqual([1, 2, 3]);
  expect(boardRows({ kind: "period", upTo: 6 })).toEqual([1, 2, 3, 4, 5, 6, 9]);
  expect(boardRows({ kind: "category", ids: ["halogen"] })).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10]);
});
it("reads back what it stored and rejects anything else", () => {
  for (const range of [DEFAULT_RANGE, { kind: "category", ids: ["halogen", "noble-gas"] }, { kind: "custom", numbers: [1, 6, 7, 8, 26] }] as GameRange[]) {
    expect(parseRange(serializeRange(range))).toEqual(range);
  }
  for (const raw of [null, "", "{", "[]", '{"kind":"period","upTo":9}', '{"kind":"category","ids":["dragon"]}',
    '{"kind":"custom","numbers":[1,2,3,4]}', '{"kind":"custom","numbers":[0,1,2,3,4]}', '{"kind":"custom","numbers":[1,1,2,3,4]}']) {
    expect(parseRange(raw), String(raw)).toBeNull();
  }
});
```

- [ ] **Step 2: 執行，確認失敗**：`npx vitest run tests/game-range.test.ts`，預期因模組不存在而失敗。
- [ ] **Step 3: 實作 `src/lib/game/range.ts`**：`parseRange` 用 `try`／`catch` 包住 `JSON.parse`；自訂清單要求整數、1–118、不重複、至少 5 個；分類 id 必須在 `ELEMENT_CATEGORY_IDS` 內且至少一個。
- [ ] **Step 4: 執行，確認通過**：同上指令，6 個測試全過。
- [ ] **Step 5: Commit**：`feat(game): challenge ranges`

### Task 2: 牌局 reducer

**Files:**
- Create: `src/lib/game/session.ts`
- Test: `tests/game-session.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `elementsInRange` 產生的原子序清單。
- Produces:
  - `shuffle<T>(items: readonly T[], random: () => number): T[]`（Fisher–Yates，回傳新陣列）
  - `type Session = { deck: number[]; placed: number[]; mistakes: Record<number, number>; startedAt: number; finishedAt: number | null; lastMiss: number | null }`。`deck[0]` 是手上的牌；`lastMiss` 是最近一次放錯的格子（給畫面閃紅），下一個動作清除。
  - `startSession(numbers: readonly number[], random: () => number, now: number): Session`
  - `type SessionAction = { type: "place"; cell: number; now: number } | { type: "skip" }`
  - `sessionReducer(session: Session, action: SessionAction): Session`
    - `place`：`cell` 已在 `placed` 或牌局已結束 → 原樣回傳（同一個物件）。`cell === deck[0]` → 移到 `placed`，`deck` 去掉第一張；`deck` 變空時 `finishedAt = now`。否則 `mistakes[deck[0]] += 1`、`lastMiss = cell`。
    - `skip`：`deck[0]` 移到最後；只有一張時不變（但仍清除 `lastMiss`）；不改 `mistakes`。
  - `summarize(session: Session): { elapsedMs: number; totalMistakes: number; worst: { number: number; count: number }[] }`：`worst` 只含次數 > 0 的元素，次數多的在前、同次數原子序小的在前，最多 5 個。

- [ ] **Step 1: 寫測試** `tests/game-session.test.ts`

```ts
const fixed = () => 0.5;
it("shuffle keeps every item exactly once", () => {
  const out = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], Math.random);
  expect([...out].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
it("a right card moves to the board; the last one ends the round", () => {
  let s = startSession([1, 2], fixed, 1000);
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 2000 });
  expect(s.placed).toHaveLength(1);
  expect(s.finishedAt).toBeNull();
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 5000 });
  expect(s.deck).toEqual([]);
  expect(s.finishedAt).toBe(5000);
  expect(summarize(s).elapsedMs).toBe(4000);
});
it("a wrong cell keeps the card in hand and counts a mistake", () => {
  let s = startSession([1, 2, 3], fixed, 0);
  const card = s.deck[0];
  const wrong = [1, 2, 3].find((n) => n !== card)!;
  s = sessionReducer(s, { type: "place", cell: wrong, now: 1 });
  s = sessionReducer(s, { type: "place", cell: 118, now: 2 }); // 範圍外的格子也算放錯
  expect(s.deck[0]).toBe(card);
  expect(s.mistakes[card]).toBe(2);
  expect(s.lastMiss).toBe(118);
});
it("a filled cell or a finished round ignores the click", () => {
  let s = startSession([1, 2], fixed, 0);
  s = sessionReducer(s, { type: "place", cell: s.deck[0], now: 1 });
  expect(sessionReducer(s, { type: "place", cell: s.placed[0], now: 2 })).toBe(s);
});
it("skip moves the card to the bottom; with one card left it stays", () => {
  let s = startSession([1, 2, 3], fixed, 0);
  const [first, ...rest] = s.deck;
  s = sessionReducer(s, { type: "skip" });
  expect(s.deck).toEqual([...rest, first]);
  const single = { ...startSession([7], fixed, 0) };
  expect(sessionReducer(single, { type: "skip" }).deck).toEqual([7]);
  expect(summarize(s).totalMistakes).toBe(0);
});
it("worst lists at most five, most mistakes first", () => {
  const s = { ...startSession([1], fixed, 0), finishedAt: 10, mistakes: { 8: 1, 3: 4, 5: 4, 9: 2, 11: 1, 12: 3, 13: 0 } };
  expect(summarize(s).worst).toEqual([
    { number: 3, count: 4 }, { number: 5, count: 4 }, { number: 12, count: 3 }, { number: 9, count: 2 }, { number: 8, count: 1 },
  ]);
});
```

- [ ] **Step 2: 執行，確認失敗**：`npx vitest run tests/game-session.test.ts`
- [ ] **Step 3: 實作 `src/lib/game/session.ts`**
- [ ] **Step 4: 執行，確認通過**：6 個測試全過。
- [ ] **Step 5: Commit**：`feat(game): card deck and round state`

### Task 3: 選範圍畫面

**Files:**
- Create: `src/components/game/RangePicker.tsx`、`src/lib/game/storage.ts`
- Modify: `src/app/globals.css`（`.game-*` 樣式區塊）
- Test: `tests/game-range-picker.test.tsx`

**Interfaces:**
- Consumes: Task 1 全部。
- Produces:
  - `loadRange(): GameRange`、`saveRange(range: GameRange): void`（`storage.ts`；讀寫都包在 `try` 裡，例外時 `loadRange` 回傳 `DEFAULT_RANGE`、`saveRange` 什麼都不做）
  - `<RangePicker initial={GameRange} onStart={(range: GameRange) => void} />`

畫面：三個分頁按鈕「依週期／依分類／自訂」（`role="tablist"`）。
- 依週期：單選，標籤依序「第 1–2 週期（10）」「到第 3 週期（18）」「到第 4 週期（36）」「到第 5 週期（54）」「到第 6 週期（86）」「全部（118）」。
- 依分類：核取方塊，標籤是分類中文名加數量，例如「過渡金屬（40）」，顏色點沿用 `categoryStyle`。
- 自訂：週期表，每格顯示符號與中文名、`aria-pressed` 表示是否選取；上方顯示「已選 N 個」與「清除」。
- 底部「開始，共 N 張」按鈕；`rangeProblem` 不為 null 時停用，並在旁邊顯示原因。

- [ ] **Step 1: 寫測試** `tests/game-range-picker.test.tsx`
  - `starts with the given range and reports the card count`：`initial` 為到第 3 週期，按鈕名稱為「開始，共 18 張」，按下後 `onStart` 收到 `{ kind: "period", upTo: 3 }`。
  - `category tab combines the chosen categories`：切到「依分類」，勾「鹵素（6）」「稀有氣體（7）」，按鈕為「開始，共 13 張」。
  - `custom needs five elements`：切到「自訂」，點 H、He、Li、Be 四格後按鈕停用且顯示「請至少選 5 個元素」；再點 B 後可按，`onStart` 收到 `{ kind: "custom", numbers: [1, 2, 3, 4, 5] }`。
  - `storage falls back when it fails`：`vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); })` 時 `loadRange()` 等於 `DEFAULT_RANGE`；`setItem` 丟例外時 `saveRange` 不丟例外。
- [ ] **Step 2: 執行，確認失敗**：`npx vitest run tests/game-range-picker.test.tsx`
- [ ] **Step 3: 實作 `storage.ts`、`RangePicker.tsx` 與樣式**
- [ ] **Step 4: 執行，確認通過**
- [ ] **Step 5: Commit**：`feat(game): choose the challenge range`

### Task 4: 棋盤、卡片與一局的進行

**Files:**
- Create: `src/components/game/GameBoard.tsx`、`src/components/game/GameCard.tsx`、`src/components/game/PeriodicTableGame.tsx`、`src/components/game/GameResults.tsx`
- Modify: `src/app/globals.css`
- Test: `tests/game-play.test.tsx`

**Interfaces:**
- Consumes: Task 1 `boardRows`、`elementsInRange`；Task 2 全部；Task 3 `RangePicker`、`loadRange`、`saveRange`；`src/lib/element-layout.ts` 的 `getGridPosition`、`SERIES_PLACEHOLDERS`、`findNeighbor`、`GRID_COLUMNS`；`categoryStyle`。
- Produces:
  - `<PeriodicTableGame random?={() => number} now?={() => number} />`：整個遊戲（選範圍 → 進行中 → 結算），預設 `Math.random`、`Date.now`。測試注入固定值。
  - `<GameBoard rows={number[]} placed={ReadonlySet<number>} missCell={number | null} onPlace={(cell: number) => void} />`
  - `<GameCard element={ChemicalElement} remaining={number} onSkip={() => void} />`
  - `<GameResults summary={ReturnType<typeof summarize>} onReplay={() => void} onChangeRange={() => void} />`

棋盤規則：
- 畫 `rows` 內所有元素的家格。每格是 `<button>`，`aria-label` 未放時為「第 R 列第 C 行的空格」（鑭系列寫「鑭系第 C 格」，錒系列寫「錒系第 C 格」），放好後為「N 號元素 中文名」。未放的格子不帶任何元素資訊（class、data 屬性、title 都不行）。
- 已放好的格子用 `aria-disabled="true"`（不用 `disabled`，鍵盤仍能經過），顯示分類顏色、符號、原子序。
- 系列標示格（57–71、89–103）照 2D 表畫出，不能點。
- 鍵盤：roving tabindex，方向鍵用 `findNeighbor`，Enter／空白鍵觸發 `click`。
- 放牌只在 `click` 事件。滑鼠拖曳：卡片 `pointerdown` 且 `pointerType === "mouse"` 時開始，`pointerup` 時用 `document.elementFromPoint` 找到格子再呼叫 `onPlace`。
- `missCell` 對應的格子加 `data-miss`，CSS 閃紅；`prefers-reduced-motion` 時只換顏色。
- 一個 `aria-live="polite"` 區塊宣告結果：「放對了：鐵」「位置不對」。

卡片：中文名（大字）、注音、符號、英文名；「剩 N 張」；「跳過」按鈕。卡片在 375 px 寬時 `position: sticky; bottom: 0`。

遊戲容器：開始時 `saveRange(range)`；結算畫面「再玩一次」用同一範圍重新洗牌，「換範圍」回到選範圍。

- [ ] **Step 1: 寫測試** `tests/game-play.test.tsx`（注入 `random = () => 0`、`now` 依序遞增）
  - `plays a round by clicking cells`：選「第 1–2 週期」開始；反覆讀出卡片上的符號，點 `aria-label` 對應那一格（以 `getGridPosition` 算出列行）；10 張放完後出現結算，標題「完成！」，放錯 0 次。
  - `a wrong cell keeps the card and says so`：點錯一格後卡片上的中文名不變、`aria-live` 區塊顯示「位置不對」、該格有 `data-miss`。
  - `unplaced cells reveal nothing`：以鹵素開始，任取一個鹵素的家格與一個非鹵素的家格，兩者的 `className`、`title`、`textContent` 相同，且 `aria-label` 都是「第 R 列第 C 行的空格」格式。
  - `placed cells ignore clicks`：放對一張後再點那格，放錯次數不變。
  - `keyboard can play`：Tab 進入棋盤，方向鍵移到正確格子按 Enter，卡片換成下一張。
  - `skip keeps the count and the card comes back`：按「跳過」後「剩 N 張」不變，卡片換成另一張；只剩一張時按跳過，卡片不變。
  - `touch never drags`：在卡片上觸發 `pointerdown`（`pointerType: "touch"`）再在某格 `pointerup`，不算放牌也不算錯。
  - `results list the hardest elements and replay keeps the range`：結算顯示放錯最多的元素；按「再玩一次」直接回到同範圍的新一局；按「換範圍」回到選範圍。
- [ ] **Step 2: 執行，確認失敗**：`npx vitest run tests/game-play.test.tsx`
- [ ] **Step 3: 實作四個元件與樣式**
- [ ] **Step 4: 執行，確認通過**
- [ ] **Step 5: Commit**：`feat(game): play a round on the periodic table`

### Task 5: 頁面、選單與 SEO

**Files:**
- Create: `src/app/game/page.tsx`、`src/app/game/layout.tsx`
- Modify: `src/data/navigation.ts`、`src/app/sitemap.ts`、`tests/app-shell.test.tsx:47-60`
- Test: `tests/game-page.test.tsx`

**Interfaces:**
- Consumes: Task 4 `PeriodicTableGame`；`pageMetadata`、`breadcrumbJsonLd`、`JsonLd`、`AppShell`。
- Produces: 路徑 `/game`。

- `layout.tsx`：`<AppShell activeNavId="periodic-table-game"><main className="game-main">{children}</main></AppShell>`（參考 `src/app/stories/layout.tsx`）。
- `page.tsx`：`metadata = pageMetadata({ title: "週期表遊戲｜Periodic 3D", description: "抽出元素卡，放到週期表上正確的位置。可依週期、分類或自選元素決定挑戰範圍。", path: "/game" })`；頁面有 `<h1>週期表遊戲</h1>`、一句說明、`breadcrumbJsonLd([{ name: "週期表遊戲", path: "/game" }])` 與 `<PeriodicTableGame />`。
- `navigation.ts`：該項改 `href: "/game"`、`status: "available"`。`NavItem` 的 `coming-soon` 型別保留，供之後的項目使用。
- `sitemap.ts`：清單加入 `"/game"`（放在 `STORIES_HOME` 前）。
- `tests/app-shell.test.tsx`：原本「週期表遊戲是即將推出」的斷言改為「週期表遊戲是連到 `/game` 的連結」，並把測試名稱改成 `marks the current page and links every item`。

- [ ] **Step 1: 寫測試** `tests/game-page.test.tsx`：render `GamePage`，有 `h1`「週期表遊戲」與「開始，共 10 張」按鈕；`metadata.alternates.canonical` 以 `/game` 結尾。另修改 `tests/app-shell.test.tsx` 如上。
- [ ] **Step 2: 執行，確認失敗**：`npx vitest run tests/game-page.test.tsx tests/app-shell.test.tsx`
- [ ] **Step 3: 實作頁面、選單、sitemap**
- [ ] **Step 4: 執行全部檢查**：`npm run check` 通過，建置頁數從 138 變 139。
- [ ] **Step 5: Commit**：`feat(game): /game page and menu link`

### Task 6: 驗收與上線

- [ ] **Step 1: 本機全站檢查**：用 preview server `static-site` 提供 `out/`，執行 `npm run site:check -- http://localhost:8788`，預期「247 addresses, 132 pages (132 in the sitemap) … 0 problems」。
- [ ] **Step 2: Bundle 比較**：`node <scratchpad>/bundle.mjs out`，`/`、`/3d`、`/stories`、`/stories/elements/79`、`/stories/categories/halogen` 的 JS gzip 與合併前（206.0／206.0／188.5／188.3／173.8 KB）相同；記下 `/game` 的數字。
- [ ] **Step 3: 瀏覽器實測**：1280×800 用拖曳、點格子、鍵盤各玩一局（第 1–2 週期）；375×812 用點選玩一局（鹵素），確認卡片固定在下方、棋盤可捲動、捲動時不誤放；淺色主題看一次；主控台沒有錯誤。
- [ ] **Step 4: Push、開 PR、等 CI，通過後合併**（PR 內容結尾加 `🤖 Generated with [Claude Code](https://claude.com/claude-code)`）。
- [ ] **Step 5: 線上驗收**：合併後等 GitHub 的 deploy workflow 完成；確認 `version.json` 的 commit、`site:check` 線上 0 問題，並在線上桌面與手機尺寸各玩一局。
