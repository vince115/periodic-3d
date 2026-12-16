# SEO

共用程式在 `src/lib/seo.ts`。正式網址只有一個來源：`package.json` 的 `homepage`；更換網域時改這裡，canonical、Open Graph、sitemap 與 robots.txt 都會跟著更新（另需修改 `deploy.yml` 的環境網址與文件）。

| 項目 | 做法 |
| --- | --- |
| title、description、canonical | 每頁以 `pageMetadata()` 設定，131 頁皆不重複 |
| Open Graph、Twitter Card | 同上；全站共用 `/og.png`，建置時由 `src/app/og.png/route.tsx` 產生 |
| `sitemap.xml` | 所有頁面；不寫 `lastModified`，因為沒有可靠的逐頁日期 |
| `robots.txt` | 允許全部，並指向 sitemap |
| 結構化資料 | 首頁 `WebSite`，其餘頁面 `BreadcrumbList` |

不做的項目與原因：

- **hreflang**：網站只有繁體中文（`lang="zh-Hant-TW"`），沒有其他語系版本可以互指。
- **WebApplication**：Google 的軟體應用程式摘要需要評分或評論，本站沒有，也不捏造。
- **Article 作者**：故事沒有具名作者，因此不加 `Article` 標記。
- **元素照片作為預覽圖**：照片各有授權與姓名標示條件，預覽圖無法附上標示。

`npm run site:check` 會檢查以上項目；CI 對建置結果執行，部署後再對正式網址執行。
