# 部署：Cloudflare Workers Static Assets

全站為靜態匯出（`output: "export"`），由 Cloudflare Workers Static Assets 提供 `out/`。沒有 Worker 程式（`wrangler.jsonc` 沒有 `main`），不使用 OpenNext、SSR、KV、D1 或 R2，靜態檔案的請求不計費。

正式網址：<https://periodic.nanguado.com>

這是綁在 Worker `periodic-3d` 上的 Cloudflare 自訂網域（nanguado.com 由 Cloudflare 代管 DNS，紀錄與 HTTPS 憑證由 Cloudflare 自動建立）。原本的 <https://periodic-3d.vince115.workers.dev> 仍可開啟，內容相同；canonical、sitemap 與社群預覽都指向自訂網域，搜尋引擎會以它為準。

## 自動部署

`.github/workflows/deploy.yml`：

1. PR 只跑 `ci`（檢查、建置、Wrangler dry-run，以及在本機 Cloudflare 執行環境掃描建置結果），不部署。
2. `main` 的 commit 在自己的 `ci` 成功後才會部署。
3. 一次只部署一個版本，不中途取消。部署前比較線上的 `version.json`：只有線上 commit 的後代才能上線，舊 commit 不會覆蓋新版本。
4. 建置的工作沒有憑證；Token 只出現在 Wrangler 的步驟。
5. 部署後等網站回應新的 commit，再掃描全站連結、118 個元素頁與 404。失敗時 workflow 會失敗，但不會自動回滾。
6. 每次執行的 Summary 記錄 commit、新的與被取代的 Cloudflare version ID。

新版本是逐一到達 Cloudflare 各節點的。為了不讓還拿到舊頁面的訪客缺檔，`scripts/release.mjs prepare` 會把前一版的雜湊檔一起上傳（只保留一版）。

### 首次設定（Repository Owner）

1. 建立 Token：[Cloudflare → Account API tokens](https://dash.cloudflare.com/?to=/:account/api-tokens) → Create Token → Custom。
   - 權限只選 **Account → Workers Scripts → Edit**，不加 KV、R2、D1、DNS 或 Zone 權限。
   - Account Resources 只選部署用的這個帳號；建議設定到期日。
   - 這個權限涵蓋帳號內所有 Workers，無法只限 `periodic-3d`，所以不要與其他專案共用同一個 Token。
2. 把 Token 存成環境的 secret（指令會提示輸入，不會留在 shell 紀錄）：

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --env cloudflare-production --repo vince115/periodic-3d
   ```

3. 開啟自動部署：

   ```bash
   gh variable set CLOUDFLARE_DEPLOY --body on --repo vince115/periodic-3d
   ```

4. 手動執行一次並看結果：

   ```bash
   gh workflow run deploy.yml --repo vince115/periodic-3d --ref main
   ```

環境 `cloudflare-production` 只允許 `main` 使用；變數 `CLOUDFLARE_ACCOUNT_ID` 已設定（不是機密）。`CLOUDFLARE_DEPLOY` 不是 `on` 時，workflow 會略過，不會失敗。

## 手動部署

```bash
npm ci
npm ci --prefix tools/deploy     # Wrangler 有自己的 lockfile，不進入網站相依套件
npm run deploy                   # 檢查、建置、部署、等待生效、掃描線上網站
```

只接受乾淨且等於 `origin/main` 的工作目錄，使用本機的 Wrangler 登入狀態（`tools/deploy/node_modules/.bin/wrangler login`）。憑證不可放進儲存庫。

只掃描線上網站：`npm run site:check`。查詢線上是哪個 commit：<https://periodic.nanguado.com/version.json>。

## 網址規則

| 請求 | 回應 |
| --- | --- |
| `/3d`、`/stories/elements/26` | 200，對應同名的 `.html` |
| `/3d/`、`/3d.html` | 307 轉到 `/3d` |
| 不存在的路徑 | 404，內容為 `404.html` |

回應標頭設定於 `public/_headers`。

## 免費方案限制

每個版本最多 20,000 個檔案，單檔最大 25 MiB。

## 回滾 runbook

什麼時候回滾：部署後的掃描失敗且重跑仍失敗，或網站有使用者看得到的錯誤。

1. 先暫停自動部署，避免修正前又有新版本上線：

   ```bash
   gh variable set CLOUDFLARE_DEPLOY --body off --repo vince115/periodic-3d
   ```

2. 找出要回去的版本。deploy 的 Summary 有「Replaced version」，也可以列出最近的部署（Message 是 commit）：

   ```bash
   tools/deploy/node_modules/.bin/wrangler deployments list
   ```

3. 回滾並確認：

   ```bash
   tools/deploy/node_modules/.bin/wrangler rollback <version-id>
   npm run site:check
   ```

   `version.json` 應顯示該版本的 commit。也可在 Cloudflare Dashboard → Workers → periodic-3d → Deployments 操作。

4. 用 revert PR 修正 `main`，再把 `CLOUDFLARE_DEPLOY` 設回 `on`。修正的 commit 是線上版本的後代，所以會正常部署；若要重新部署目前的 `main`，手動執行 deploy workflow。

回滾只切換靜態檔案版本，沒有資料庫或其他狀態需要處理。

## 開發限制

靜態匯出不支援 Server Actions、伺服器端 API、middleware、`next.config` 的重新導向與 `next/image` 自動最佳化。需要這些功能時先調整部署架構；新增照片前請先壓縮。
