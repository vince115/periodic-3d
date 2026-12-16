# 授權盤點

盤點日期：2026-12-17，條款讀自各來源的官方頁面。本文件整理事實與選項，不是法律意見。

網站隨附的聲明：[`/third-party-notices.txt`](https://periodic-3d.vince115.workers.dev/third-party-notices.txt)，建置時自動產生，頁尾「授權聲明」可開啟。

## 原創與第三方

| 內容 | 位置 | 歸屬 |
| --- | --- | --- |
| 程式碼、樣式、測試、腳本 | `src/`、`scripts/`、`tests/`、`.github/` | 原創（含 AI 協作） |
| 導讀、故事、元素簡介、照片說明 | `src/content/`、`data-sources/elements-zh-tw.json`、`element-image-curation.json` | 原創文字，參考文獻只作引用 |
| 分類規則與文件 | `data-sources/element-classification.json`、`docs/` | 原創整理 |
| 元素照片 | `public/images/elements/` | **第三方**，逐張授權 |
| 化學資料 | `data-sources/` 其餘檔案，以及由它們產生的 `public/data/elements.json` 部分欄位 | **第三方**，見下表 |
| 字型、套件 | 建置時下載；`third-party/` 是其授權全文 | **第三方** |

目前沒有 `LICENSE` 檔。公開在 GitHub 上只讓他人可以瀏覽與 fork，不等於允許使用、修改或散布原創內容。

## 化學資料

| 來源 | 用途 | 條款 | 公開展示 | 商業使用 |
| --- | --- | --- | --- | --- |
| [國家教育研究院 化學名詞-化學元素](https://data.gov.tw/dataset/14843) | 注音、同音字 | [政府資料開放授權條款第 1 版](https://data.gov.tw/license) | 可 | 可。須依指定格式標示，未標示視為自始未取得授權 |
| [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/) | 符號、名稱、分類、電子排布 | [NCBI 政策](https://www.ncbi.nlm.nih.gov/home/about/policies/)：政府製作的資訊屬公有領域，請註明來源；PubChem 也含第三方提供的資料 | 可 | 大致可；第三方提供的部分依其條款 |
| [CIAAW](https://www.ciaaw.org/) | 原子量、質量數 | 頁面標示「© CIAAW」，沒有寫明再利用條款 | 未明示 | 未明示 |
| [NIST ASD（SRD 78）](https://physics.nist.gov/PhysRefData/ASD/index.html) | 只用於交叉核對 | 「All rights reserved」；[NIST 說明](https://www.nist.gov/srd/public-law)未經許可不得重製 | 網站沒有直接展示 | 需 NIST 許可 |
| [教育部《重編國語辭典修訂本》](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/respub/dict_reviseddict_download.html) | 只用於交叉核對 | CC BY-ND 3.0 臺灣 | 可 | 可，但不得改作 |

單一的原子量或電子排布是科學事實，一般認為事實本身不受著作權保護，但整批收錄資料庫內容是另一個問題，各地規定也不同。需要留意的是 **repo 內的兩個原始檔**：

- `nist-asd-ground-configurations.json`：收錄 110 個元素的資料，而 NIST 保留所有權利。
- `moedict-element-readings.json`：只摘錄讀音，而該授權禁止改作。

兩者都只供建置時核對，不會送到瀏覽器。要降低風險，可以從 repo 移除原始檔，只保留核對結果；代價是失去自動交叉核對。

## 照片

95 張全部允許公開展示與商業使用，條件是署名；其中 65 張（CC BY-SA、FAL）要求改作沿用相同或相容條款。逐張結果與三個注意事項（Gd、Pm、Pu）見 [data-audit.md](data-audit.md)。

這些照片**不能**納入本專案的程式碼授權：CC BY-SA 與 FAL 的照片不能改以 MIT 或 Apache-2.0 釋出。

## 字型

| 字型 | 授權 | 說明 |
| --- | --- | --- |
| Geist Mono | SIL OFL 1.1 | 網站自行提供字型檔，須附授權全文（已附） |
| Lato | SIL OFL 1.1 | 同上；「Lato」為保留名稱，修改後不得沿用 |

可商用；不得單獨販售字型檔。

## 套件

| 範圍 | 授權 |
| --- | --- |
| 送到瀏覽器的程式（React、Next.js、Three.js、React Three Fiber、lucide-react 等） | MIT、ISC、BSD-3-Clause、Apache-2.0；須附著作權聲明（已附） |
| 只在建置或測試時使用 | 以 MIT、Apache-2.0、ISC、BSD 為主；另有 MPL-2.0、LGPL-3.0（sharp 的 libvips）、CC-BY-4.0（caniuse-lite）等。沒有隨網站散布 |

沒有 GPL 或 AGPL 套件。現有套件不限制本專案選擇哪一種授權。

「Buy Me a Coffee」是該服務的商標；頁尾按鈕是自行繪製、模仿其樣式的連結。任何程式碼授權都不包含商標使用權。

## 這次補上的缺口

- **套件授權聲明**：原本建置出的 JavaScript 不含 MIT 等授權要求的聲明。
- **國家教育研究院的標示**：注音與同音字原本沒有依條款標示。
- **鈽照片的 LANL 聲明**：照片下方的「Attribution」現在連到聲明全文。

## 程式碼授權方案（由 Owner 決定）

| | MIT | Apache-2.0 | 保留所有權利 |
| --- | --- | --- | --- |
| 他人使用、修改、散布、商用 | 可 | 可 | 不可，需個別同意 |
| 他人的義務 | 保留著作權與授權聲明 | 同左，並標明修改過的檔案、保留 NOTICE | — |
| 專利授權 | 沒有明文 | 有；提起專利訴訟則終止 | 無 |
| 商標 | 沒有明文 | 明文排除 | 無 |
| 他人的衍生版本可否閉源 | 可 | 可 | — |
| 收回 | 已散布的版本無法收回 | 同左 | 之後仍可改為開源 |
| 適合 | 希望被廣泛使用，條文最短 | 希望有明確的專利與貢獻條款 | 尚未決定，或想保留商業選擇 |

無論選哪一種，都還要決定兩件事：

1. **文章與簡介**是否一起授權。MIT 與 Apache-2.0 是為程式設計的；文字常另用 CC BY 4.0、CC BY-SA 4.0，或保留所有權利。
2. **排除第三方素材**。建議在 `LICENSE` 旁寫明：「`public/images/`、`third-party/` 與 `data-sources/` 的第三方資料不在此授權範圍，見 docs/licenses.md」。

在 Owner 決定之前，不加入 `LICENSE`，現況等同保留所有權利。
