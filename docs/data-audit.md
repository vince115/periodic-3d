# 元素資料與照片盤點

盤點日期：2026-12-17。照片的作者與授權逐筆對照 Wikimedia Commons 當天的紀錄。本文件不是法律意見。

重新核對：

```bash
node scripts/audit-element-images.mjs
```

## 元素資料

118 個元素都有名稱、符號、中文名稱、注音、同音字、原子量、分類、週期、區塊、電子排布、電子殼層與簡介。空白欄位都有原因：

| 欄位 | 空白數 | 原因 |
| --- | ---: | --- |
| 族（`group`） | 28 | La–Yb、Ac–No 不屬於任何一族（README「慣例與限制」） |
| 原子量不確定度 | 34 | 沒有標準原子量，顯示最穩定同位素的質量數 |
| 照片 | 23 | 見下文；每一個都有說明文字 |

109–118 號的分類與電子排布是理論預測，資料與畫面都有標示。

## 缺少照片的 23 個元素

| 類型 | 元素 | 數量 |
| --- | --- | ---: |
| 可取得實物照片 | He、Po | 2 |
| 只能提供科學示意圖或間接影像 | Rn、Fm、Rf、Db、Sg、Nh、Mc、Ts | 8 |
| 沒有可靠素材 | Fr、Md、No、Lr、Bh、Hs、Mt、Ds、Rg、Cn、Fl、Lv、Og | 13 |

範圍：Commons 上各元素分類的點陣圖；He、Po、Rn、Fr、Fm 另外搜尋檔名。沒有查詢其他圖庫。

**可取得實物照片**

| 元素 | 候選 | 授權 | 採用前要確認 |
| --- | --- | --- | --- |
| He | [Helium-glow.jpg](https://commons.wikimedia.org/wiki/File:Helium-glow.jpg)，通電發光的氦氣安瓿 | CC BY 3.0 | 無。已看過圖片，內容與說明相符 |
| Po | [Polonium on brass sheet.jpg](https://commons.wikimedia.org/wiki/File:Polonium_on_brass_sheet.jpg)，安瓿內鍍在黃銅片上的釙 | CC BY 4.0 | 內容只有上傳者的說明，沒有其他來源佐證；鍍層本身難以辨認 |

**只能提供示意圖或間接影像**

| 元素 | Commons 上的素材 |
| --- | --- |
| Rn | [Radon spectrum.png](https://commons.wikimedia.org/wiki/File:Radon_spectrum.png)：拉塞福 1908 年拍攝的光譜（公有領域）；[Radon-222 tube cropped.png](https://commons.wikimedia.org/wiki/File:Radon-222_tube_cropped.png)：發光的是硫化鋅螢幕，不是氡（CC BY-SA 4.0） |
| Fm | 鐨鐿合金照片（鐨僅約 4×10⁻⁵%，先前已排除）；鐨、鑀等元素的層析沖提曲線（公有領域） |
| Rf、Sg | 同位素衰變圖（公有領域） |
| Db、Nh、Ts | 衰變圖或衰變鏈（CC BY-SA 4.0、CC BY 4.0、CC BY-SA 4.0） |
| Mc | 美國能源部的核反應模擬圖（公有領域，先前已排除） |

**沒有可靠素材**：只有人物、紀念碑、礦石、展示櫃或通用的電子殼層圖。本站的 3D 原子殼層已經提供後者。

建議：He 可以補上；Po 先找到佐證；其餘維持目前的說明文字。不使用 AI 生成的圖片。

## 現有的 95 張照片

- 95 張都能在 Commons 找到，授權、授權連結與限制欄位和紀錄一致；檔案尺寸也與紀錄相符。
- 網站在每張照片下方顯示作者（連到來源頁）、授權（連到條款）與 Wikimedia Commons。

| 授權 | 張數 | 公開展示 | 商業使用 | 條件 |
| --- | ---: | --- | --- | --- |
| CC BY-SA 2.0 de／2.5／3.0／3.0 de／4.0 | 41 | 可 | 可 | 署名；改作須以相同或相容條款釋出 |
| Free Art License（FAL） | 24 | 可 | 可 | 署名；改作須以相同條款釋出 |
| Public domain | 16 | 可 | 可 | 多數沒有；例外見下表 |
| CC BY 2.0／2.5／3.0／4.0 | 13 | 可 | 可 | 署名 |
| Attribution（LANL） | 1 | 可 | 可 | 須附指定聲明全文 |

沒有任何一張是 NC（非商業）或 ND（禁止改作）授權。

### 需要注意的照片

| 元素 | 情況 | 處理 |
| --- | --- | --- |
| Pu（94） | LANL 要求每份副本都附上指定聲明；網站原本只顯示「Attribution」 | 已補：照片下方連到 `/third-party-notices.txt` 的聲明全文 |
| Gd（64） | CC BY-SA 3.0，但 Commons 沒有記錄作者或來源，無法完整署名 | 建議另找署名清楚的照片替換 |
| Pm（61） | 因 1969 年出版時未附著作權聲明而在美國屬公有領域；Commons 註明在德國不是 | 依服務地區由 Owner 判斷是否保留 |
| Np（93） | Commons 標為美國政府作品，作者卻是由承包商營運的 LANL，條款可能與 Pu 相同 | LANL 聲明已註明也適用於這張 |
| C、Hg、U（6、80、92） | 美國政府作品，沒有記錄個人作者 | 保留「未具名」並連到來源頁 |

## 這次修正

- 五筆作者欄位：鋁（重複的「Unknown author」，改為說明頁寫明的授權者 images-of-elements.com）、銫（夾帶電子郵件地址）、鋯、錼、鉲（多餘的標點或檔名）。
- 清理規則集中在 `scripts/commons-text.mjs`。抓取腳本遇到殘留的 HTML、CSS、網址或電子郵件會停止，不會寫入。
- `tests/element-images.test.ts` 檢查：欄位是純文字、授權名稱與連結相符、需要署名的授權都有作者（Gd 為已知例外）、檔案與資料一一對應。
