# AGENTS.md

本文件為 AI 智能體（AI Agents）在理解與維護本項目時提供開發指引、架構規範與內容編寫標準。

---

## 1. 專案概述 (Project Overview)

本專案是基於 **Astro (SSG 靜態站點生成)** 構建的個人技術與知識博客 (`blog.sandlada.com`)。

- **核心技術棧**：
  - **框架**：[Astro](https://astro.build/) (`output: "static"`, `trailingSlash: "always"`)
  - **樣式系統**：Tailwind CSS v4 + Material Design 3 (`@sandlada/material-design-css`)
  - **UI 組件**：`@material/web` (Web Components) + `@sandlada/mdc` + 自研 Astro 模組
  - **內容格式**：MDX / Markdown，位於 `src/content/articles/`
  - **定址模式**：文章路由為 `/article/<nanoid-id>/`（基於唯一 ID 定址，而非檔名 Slug）

---

## 2. 常用命令 (Commands)

```sh
# 安裝相依套件
npm install

# 啟動本地開發伺服器 (預設 http://localhost:4321)
npm run dev

# 靜態打包構建 (產物輸出至 dist/)
npm run build

# 預覽打包產物
npm run preview

# 執行 Astro 類型與內容 Schema 檢查
npx astro check

# 產生全新 nanoid（用於新文章的 id 欄位）
npm run guid

# 打包 runtime theme 相關 vendor 依賴
npm run bundle:vendor    # 同時打包 dc 與 mcu
npm run bundle:dc        # 打包 document-context
npm run bundle:mcu       # 打包 material-color-utilities
```

---

## 3. 文章系統與編寫規範 (Articles & Content System)

### 3.1 檔案存放位置與格式

- **路徑**：`src/content/articles/` 及其子目錄。
- **格式**：推薦使用 `.mdx`（亦支援 `.md`）。
- **目錄結構規範**：
  - **純文字單檔案**：僅適用於無代碼、無本地圖片/多媒體資源的極簡純文字文章：`src/content/articles/<category>/<article-name>.mdx`。
  - **資料夾包裹（強制規範）**：**凡是有代碼需求、或圖文混排（附帶多圖/媒體資源）的文章，必須使用資料夾包裹**，即 `src/content/articles/<category>/<article-name>/index.mdx`。所有關聯圖片、資源及對應的代碼檔案均置於該目錄下相對引用。

### 3.2 Metadata Schema 規範 (`src/content.config.ts`)

所有文章均需在 Frontmatter 中提供完整的 Metadata，定義於 `src/content.config.ts` 中的 `ArticleSchema`。

#### 欄位定義說明

| 欄位          | 類型                                   | 必填/預設            | 說明                                                                                                                                                                                                                                                                                                                                                                                         |
| :------------ | :------------------------------------- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                               | **必填** (readonly)  | 文章唯一識別碼（使用 `npm run guid` 產生的 nanoid）                                                                                                                                                                                                                                                                                                                                          |
| `category`    | `string[]`                             | **必填** (readonly)  | 邏輯分類層級（例如 `["programming", "litjs"]` 或 `["general"]`）                                                                                                                                                                                                                                                                                                                             |
| `order`       | `number`                               | 選填（預設 `1`）     | 排序權重，數值越小越靠前。插入排序時推薦二分浮點數（如 `1.25`, `1.5`）                                                                                                                                                                                                                                                                                                                       |
| `related`     | `string[]`                             | 選填（預設 `[]`）    | 站內相關文章的 `id` 清單                                                                                                                                                                                                                                                                                                                                                                     |
| `references`  | `Array<{ id?: string, url?: string }>` | 選填（預設 `[]`）    | 引用資料來源，每項需包含內部 `id` 或外部 `url`                                                                                                                                                                                                                                                                                                                                               |
| `hasOverview` | `boolean`                              | 選填（預設 `false`） | 是否啟用文章概述模組                                                                                                                                                                                                                                                                                                                                                                         |
| `overview`    | `string \| null`                       | 選填（預設 `null`）  | 文章概述內容。**若 `hasOverview: true`，此欄位必填且不可為空字串**                                                                                                                                                                                                                                                                                                                           |
| `status`      | `object`                               | **必填**             | 發布狀態控制：<br>• `isDraft`: `boolean`（預設 `false`）<br>• `isVisible`: `boolean`（預設 `false`）<br>• `isFeatured`: `boolean`（預設 `false`）                                                                                                                                                                                                                                            |
| `meta`        | `object`                               | **必填**             | SEO 與中繼資料：<br>• `title`: `string`（標題）<br>• `description`: `string`（簡述）<br>• `author`: `string`（預設 `'kai-orion'`）<br>• `keywords`: `string[]`（關鍵字陣列）<br>• `createdAt`: `Date`（如 `2026-08-24`）<br>• `publishedAt`: `Date`（發布日期）<br>• `updatedAt`: `Date`（最後更新日期）<br>• `language`: `string`（語言代碼，如 `'zh-TW'`, `'zh-CN'`, `'en'`，預設 `'en'`） |
| `hasCover`    | `boolean`                              | 選填（預設 `false`） | 是否具備封面圖                                                                                                                                                                                                                                                                                                                                                                               |
| `cover`       | `object`                               | **必填**             | 封面圖配置：<br>• `image`: `image() \| null`（相對路徑或 `null`）<br>• `alt`: `string \| null`（替代文字）<br>**若 `hasCover: true`，`cover.image` 必須提供有效圖片路徑**                                                                                                                                                                                                                    |

#### 驗證規則 (`.strict()` & `.refine()`)

1. **嚴格模式 (`strict`)**：Frontmatter 不允許包含未在 Schema 中定義的多餘欄位。
2. **`hasOverview` 規則**：若設為 `true`，`overview` 必須提供且為非空字串。
3. **`hasCover` 規則**：若設為 `true`，`cover.image` 必須指向存在的圖片資源。
4. **`references` 規則**：`references` 陣列中的每一項都必須至少具備 `id` 或 `url` 之一。

### 3.3 文章 Frontmatter 標準範例

```yaml
---
id: "V1StGXR8_Z5jdHi6B-myT"
category: ["programming", "web"]
order: 1

meta:
    title: "文章標題示範"
    description: "這是一篇關於示範文章結構的描述。"
    author: "kai-orion"
    keywords: ["Astro", "MDX", "Material Design"]
    createdAt: 2026-08-24
    publishedAt: 2026-08-24
    updatedAt: 2026-08-24
    language: "zh-TW"

hasOverview: true
overview: "本文介紹本專案的文章規範與架構模式。"

status:
    isDraft: false
    isVisible: true
    isFeatured: false

hasCover: true
cover:
    image: "./cover.png"
    alt: "封面圖片描述"

related: []
references:
    - url: "https://astro.build/"
---

## 1. 第一節標題

內文撰寫於此，可直接使用 Markdown 語法以及 MDX 組件...
```

### 3.4 文章代碼與獨立代碼檔案規範 (Code & Executable Files)

對於包含代碼範例或教學的文章，遵循以下雙重呈現與管理規範：

1. **文章內代碼塊 (In-Article Code Blocks)**：
   - **標明代碼檔案**：代碼塊第一行必須指明其對應的代碼文件，只需給出文件名，不需要給出完整地址。
   - **移除 Import 語句**：在文章的 Markdown/MDX 代碼塊中，**移除 `import ... from ...` 等引用語句**，僅保留最核心的邏輯代碼。
   - **保持焦點**：必要時僅提供關鍵代碼片段（Snippets），聚焦於正在闡述的核心概念，避免冗長樣板代碼干擾讀者。
   - **無分號風格**：語句結尾**不使用分號**。
2. **獨立代碼檔案 (Companion Executable Files)**：
   - **同目錄創建**：除了在文章中以代碼塊呈現核心邏輯外，**必須在文章檔案所在目錄中（即 `index.mdx` 同層級）為文章中的每個代碼需求創建對應的獨立代碼檔案**。
   - **完整可執行**：獨立代碼檔案必須是完整、自包含且可直接運行的代碼。
   - **無分號風格**：語句結尾**不使用分號**。
   - **依賴引入規範（免本地安裝）**：
     - 所有依賴必須透過 `sh` 腳本或 JS CDN（如 `esm.sh`、`jsdelivr.net`、`unpkg.com` 等）以原生 URL import / 載入方式引入。
     - **嚴禁在專案根目錄執行 `npm install` 安裝文章範例的依賴**，確保專案本體的依賴環境純淨。

### 3.5 寫作風格、語氣與內容規範 (Writing Style & Quality Standards)

- **核心基調**：文章採用**冷靜、務實**的語氣。
- **原創性與深度**：文章要求**高度原創性與深度內容**（文章平台品質評定標準包含原創性、深度、標題與內文匹配度）。**拒絕摘抄官方文檔**，拒絕低質量的內容拼湊。
- **敘事視角**：**採用微觀敘事，拒絕宏大敘事**。聚焦具體問題、具體機制與實際落地，不做泛泛而談的空泛概念堆砌。
- **受眾定位與常識過濾**：文章**默認讀者已知曉計算機基礎知識**，**嚴禁反覆說明與鋪墊已被大眾廣泛認知的常識**，直接切入核心技術本質與問題痛點。
- **表達原則**：**語言簡練，少用「的」，拒絕不必要的形容詞**。保持客觀理性、邏輯縝密，注重實用性，避免過度修飾、煽情或浮誇措辭。
- **術語與用詞規範（拒絕中英雙標翻譯）**：**嚴禁使用括號附加英文翻譯進行標註**（例如嚴禁寫成「xxx 是鎖（Lock）」這種贅餘標註）。讀者不需要也不需要文章來翻譯基礎名詞。**要麼通篇直接使用中文（如「xxx 是鎖」），要麼直接使用標準英文術語（如「xxx 是 Lock」）**，二選一，保持俐落乾脆。

### 3.6 LaTeX 數學公式規範 (LaTeX Standards)

- **行內公式 (Inline LaTeX)**：
  - 行內公式使用純數字、純英文字母與標準純 ASCII 符號。
  - **嚴禁在行內使用特殊符號或複雜的 LaTeX 指令**，確保行內文本排版俐落、簡潔且易讀。
- **獨立公式塊 (Block LaTeX)**：
  - 單獨成行的獨立公式塊採用標準正規的 LaTeX 語法編寫。

---

## 4. 系統架構與頁面佈局 (Architecture & Layouts)

### 4.1 三層 Layout 架構

1. **`src/layouts/RootHTMLLayout.astro`**：
   - 最底層 HTML Shell，管理主題（Material 3 動態取色）、Vendor Importmap、字體載入及通用 Slots。
2. **`src/layouts/NavigationablePageLayout.astro`**：
   - 響應式導航框架，根據螢幕斷點自動切換 Navigation Rail（≥1200px）與 Navigation Bar（<1200px）。
3. **`src/layouts/ArticleLayout.astro`**：
   - 文章專屬佈局，處理文章目錄（Outline / Navigator）、封面顏色提取動態主題、結構化資料（JSON-LD）、SEO OpenGraph 以及程式碼區塊樣式。

### 4.2 路由對照 (`src/pages/`)

- `/` (`index.astro`)：首頁（展示最新文章與精選文章）。
- `/articles/` (`articles.astro`)：全部文章列表，具備即時搜尋過濾功能。
- `/article/[id]/` (`article/[id].astro`)：文章詳情頁，由 `getStaticPaths()` 透過 `getCollection('articles')` 靜態生成。

---

## 5. Agent 工作與協同指南 (Agent Guidelines)

1. **新建與編寫文章時**：
   - 先透過 `npm run guid` 獲取一個新的 `nanoid`。
   - **語氣與風格**：文章採用**冷靜、務實**的語氣；**採用微觀敘事，拒絕宏大敘事**；文字**簡練、少用「的」、拒絕不必要的形容詞**，聚焦具體機制、客觀邏輯與技術本質。
   - **原創與深度**：確保內容**高度原創與深度**，標題與內文精準匹配；**拒絕摘抄官網文檔**；**默認讀者具備計算機基礎知識，拒絕反覆鋪墊與解釋大眾已知常識**。
   - **用詞俐落**：**嚴禁在名詞後使用括號附帶英文翻譯**（如「鎖（Lock）」），直接使用中文或直接使用英文術語，拒絕中英雙標贅餘。
   - **LaTeX 規範**：**行內公式**採用純數字、純字母與純 ASCII 符號，不使用特殊符號；**獨立單行公式**採用正規 LaTeX 語法。
   - **目錄形式判斷**：若文章有**代碼需求**或**圖文混排（附帶多圖/媒體資源）**，**必須以資料夾形式創建**（`src/content/articles/<category>/<article-name>/index.mdx`）。
   - **文章代碼規範**：文章內代碼塊第一行必須指明其對應的代碼文件名（不需完整地址），移除 `import from`，僅保留核心代碼與必要片段以保持文章焦點；**代碼不使用分號結尾**。
   - **創建完整可執行代碼檔案**：在文章目錄下創建對應的獨立代碼檔案，依賴需透過 `sh` 或 JS CDN import 引入，**不得在本地安裝依賴**；**代碼不使用分號結尾**。
   - 確保 Frontmatter 嚴格匹配 `src/content.config.ts` 中的規則，避免產生校驗錯誤。
   - **構建驗證豁免**：編寫/修改 MDX 文章時，**無需執行** `npm run build`、`npm run preview`、`npx astro check` 等構建/類型檢查命令；僅在用戶顯式要求或涉及架構、配置、樣式等非內容變更時才需執行。
2. **樣式與主題**：
   - 遵循 Material Design 3 與 Tailwind CSS 規範，善用 Design Tokens（如 `bg-surface`, `text-on-surface`, `headline-large`）。
3. **編碼風格**：
   - 縮進使用 4 個空格 (4 Spaces)。
   - 單引號優先，保持 Unix (LF) 結尾換行。
   - 文章代碼塊與獨立代碼檔案**不使用分號結尾**。
