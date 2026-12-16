# 部署：Cloudflare Workers Static Assets

全站為靜態匯出（`output: "export"`），由 Cloudflare Workers Static Assets 提供 `out/`。沒有 Worker 程式（`wrangler.jsonc` 沒有 `main`），不使用 OpenNext、SSR、KV、D1 或 R2，靜態檔案的請求不計費。

正式網址：<https://periodic-3d.vince115.workers.dev>

## 部署步驟

```bash
npm ci
npm ci --prefix tools/deploy     # Wrangler 有自己的 lockfile，不進入網站相依套件
npm run check                    # 資料、型別、ESLint、測試，並建置 out/
npm run deploy:check             # dry-run，只驗證設定
npm run deploy                   # 上傳 out/ 並上線
npm run site:check -- https://periodic-3d.vince115.workers.dev  # 掃描線上全站連結、118 個元素頁與 404
```

- 只從 `main` 的最新 commit 部署，並先確認 CI 通過。
- 部署使用本機的 Wrangler 登入狀態（`tools/deploy/node_modules/.bin/wrangler login`）。憑證不可放進儲存庫。
- CI（`.github/workflows/ci.yml`）只做檢查與 dry-run，不部署，也沒有任何 Secrets。
- 新版本需要一段時間才會到達所有節點，剛部署完可能短暫讀到舊頁面或缺檔；稍等後再掃描。

## 網址規則

| 請求 | 回應 |
| --- | --- |
| `/3d`、`/stories/elements/26` | 200，對應同名的 `.html` |
| `/3d/`、`/3d.html` | 307 轉到 `/3d` |
| 不存在的路徑 | 404，內容為 `404.html` |

回應標頭設定於 `public/_headers`。

## 免費方案限制

每個版本最多 20,000 個檔案，單檔最大 25 MiB。

## 回滾

```bash
tools/deploy/node_modules/.bin/wrangler deployments list
tools/deploy/node_modules/.bin/wrangler rollback <version-id>
```

再以 revert PR 修正 `main`。

## 開發限制

靜態匯出不支援 Server Actions、伺服器端 API、middleware、`next.config` 的重新導向與 `next/image` 自動最佳化。需要這些功能時先調整部署架構；新增照片前請先壓縮。
