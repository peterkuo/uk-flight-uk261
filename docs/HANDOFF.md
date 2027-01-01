# 專案交接（uk-flight-uk261）

## 目標與使用情境
- **產品定位**：**(A) 類硬法規／硬格式地區限定 App**，地區代碼 `GB`（`data-region="GB"`）。
- **核心價值**：為英國（GB）航空旅客依 UK261（SI 2019/278 保留之 Regulation (EC) No 261/2004）與可選 EU261（€）精算航班延誤／取消法定賠償（£220 / £350 / £520，含 >3,500 km 延誤 3–4 小時減半為 £260 與取消通知／改簽門檻），並即時產生可複製／下載 `.txt` 的正式英式英文航空公司索賠信，協助旅客拿回 100% 賠償，免付 35% 索賠代辦費。
- **目前版號與階段**：`v001 · Beta`（授權方案 B 自動化產線建置）。

## 使用者已確認的偏好、專案例外及原因
- **Beta 單語系例外**：依使用者授權與 `languages.md`、`publishing.md`，Beta 版介面與「？」說明僅提供英國當地英文 `en`（`en-GB` 拼字與英國航空消費法規術語），主頁不顯示語言選單。`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註適用英國（UK）。待日後轉正時補齊 18 語系 UI 並執行 5 角色黑盒假人驗貨（Persona QA）。
- **分享歸類（R053）**：本工具屬計算＋生成器，主頁卡片右上提供 `Share` 按鈕，僅分享匿名計算參數於 `#` 片段與估算摘要，嚴格排除姓名、PNR、航班號與聯絡方式。
- **免責聲明**：主結果卡與「？」說明頁清楚標註「僅供本機參考，非正式法律意見」與引用法條（SI 2019/278、Reg (EC) 261/2004、*Jet2 v Huzar*、*Lipton v BA CityFlyer* [2024] UKSC 24）。

## 檔案分工、資料保存、版本與快取機制
- `claim-engine.js`：純靜態無依賴計算引擎（離線 110+ 機場經緯度字典與 Haversine 大圓距離、UK261/EU261 賠償邏輯、英式正式索賠信模板）。
- `app.js` / `index.html` / `style.css`：80/20 無印極簡介面、Top Layer `#toast`（`popover="manual"`）含 Reset 4 秒 Undo、`localStorage`（`uk-flight-uk261.state.v1`，`schemaVersion: 1`，包在 `try/catch`）。
- `version.js`：`const RELEASE = 'v001';`；畫面頂部顯示 `v001 · Beta by TaiOne`（不可點擊純文字）。
- `sw.js`：雙軌快取（`browser` 自動查版／`manual` 安裝版僅於「？」手動更新），預快取含 `./claim-engine.js` 等全部本機資源。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 由 `node tools/offline.mjs`（透過 `prepare-preview.mjs`）自動內嵌 `style.css`、`version.js`、`locales.js`、`claim-engine.js`、`app.js` 與 MIT `LICENSE`，並保留 `#feedback` 連結；已確認無任何多餘 `href`/`src` 或網路請求。
- `icons/app-{180,192,512}.png` 由自製 `tools/icons.mjs` 透過 `node:zlib` 繪製原創航空索賠卡極簡圖示，無外部素材。

## 本次更新的通用偏好與範本同步狀態
- 2026-12-26：依最新 `webapp-kit` 規範（`AGENTS.md`、`design.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`）建置 `uk-flight-uk261`，保留 `.webapp-kit` 與 `docs/WEBAPP-RULES.md`。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local 測試清單**：已執行 `node tools/catalog.mjs --add uk-flight-uk261 "UK261 Flight Claim Letter"` 登記；執行 `node tools/catalog.mjs --refresh` 時因本機連線 `peterkuo.github.io:443` 逾時（`UND_ERR_CONNECT_TIMEOUT`）未能完成線上差異刷新，待網路可連通 `github.io` 時再補跑刷新。
- **GitHub 公開目錄（`webApps` 投遞佇列）**：已透過 `node tools/publish-app.mjs uk-flight-uk261 --publish --queue`（並於文件更新後以 `--sync --queue` 同步最新 commit）原子投遞至 `directory_queue`（`id: 185`），待 `webApps` 專屬窗口執行 `flush` 合併收錄；公開清單應標記為 **(A) 類硬地區限定、`data-region="GB"`** 與 **`Beta`** 標籤。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs uk-flight-uk261
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs uk-flight-uk261
node C:\projects\webApp\webapp-kit\tools\publish-app.mjs uk-flight-uk261 --publish --queue
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/uk-flight-uk261`（Public，`main` 分支根目錄）
- 正式網址：`https://peterkuo.github.io/uk-flight-uk261/`
- Pages 部署查證：首次推送 commit `f8338991d14d4a9a4658def990c08ff67a01f8af` 已由 GitHub API 確認 `pages/builds/latest` `status: "built"`、`deployments/8855491990/statuses` `state: "success"`（`https_enforced: true`）。因本機執行環境對 `peterkuo.github.io:443` 連線逾時，實際 HTTP GET 線上首頁畫面待外部／實機瀏覽器開站複驗。
- 公開清單地區標記：`(A)` 類硬地區限定、`data-region="GB"`、`v001 · Beta`

## 已測項目與結果、實機待測項目
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，已產生並比對 `offline.html`）。
- `node --test tools/verify.mjs`：19/19 PASS（涵蓋離線單檔一致性與零多餘外部連結、快捷鍵 `Ctrl+S`/`⌘S`、SW 雙軌快取隔離、GoatCounter 隱私隔離、18 語系 `directory-names.json`、無孤兒控件 ID、UK261/EU261 £220/£260/£350/£520 與 €250/€400/€600、Haversine 機場大圓距離與英式索賠信生成測試）。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs uk-flight-uk261`：PASS（0 error, 0 warn）。
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs uk-flight-uk261`：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）。
- Headless Edge CDP 端對端驗證：PASS（`1280x800` 桌機與 `390x844` 手機無溢位、全控件 `elementFromPoint` 無遮擋、手機按鈕 ≥ 44×44px；Example/EU261/50% 3–4h/Cancellation/Reset+Undo/`localStorage` 還原/`?` 說明視窗/`file://offline.html` 全數通過）。
- 實機待測：外部瀏覽器開啟 `https://peterkuo.github.io/uk-flight-uk261/` 線上驗證、iPhone Safari / Android Chrome 加入主畫面後圖示名稱與離線獨立開啟實測。

## 已知限制與下一步
- Beta 期僅提供 `en-GB` 單語介面；轉正前須補齊 18 語系 UI 並通過 Persona QA。
- 內建機場字典涵蓋 110+ 座主要英國、EEA 與長途機場；未收錄航點仍可手動點選距離級距（`≤ 1,500 km` / `1,500–3,500` / `> 3,500 km`）並自填航線名稱。
- 現行 `gh` OAuth Token 權限僅含 `gist, read:org, repo`（無 `workflow` scope），故首版未納入 `.github/workflows/verify.yml` 以確保可順利推送至 GitHub；本機已跑完完整 `verify.mjs`、`stability-lint` 與 `stability-smoke`。日後若補充 `workflow` 權限可再補回 GitHub Actions 工作流程。
- 實機待測：iPhone Safari / Android Chrome 加入主畫面後圖示名稱與離線獨立開啟實測。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- 2026-12-29 v003 本機候選修正 UK-FLIGHT-UK261-P1-001 無效航點沿用既有信件航線與級距 / UK-FLIGHT-UK261-P3-001 說明缺少作品目錄入口。原例、恢復、離線與工具檢查見 T3 wave2 回條。未提交、未發布，待獨立複驗。

- T3 phase9 v003，本機靜態修正 css-top-gap-double-safe-area、clipboard-missing-execcommand、missing-data-region。網頁與離線測試見 phase9/T3/uk-flight-uk261.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

## 2027-01-01 `v004 · Beta` — A 軌 `calculator-kit` 同位取代完成
- **架構換代**：依 `docs/LAW-SPEC.md`（`R0-VERIFIED`，`reviewDue: 2027-04-01`）獨立撰寫 `tools/calculator-kit/descriptor.json` 與 `tools/oracles/index.json`（19 筆獨立 Oracle、7 筆 R230 probes），編譯產出根目錄 `calc-kit.js`、`calc-descriptor.js` 與 16 份 lockfile-hashed 產物，並保留 `tools/oracles/legacy-claim-engine.baseline.cjs` 作為舊引擎基準。
- **零功能閹割與修復**：完整承接 114 座離線機場 Haversine（含 70 組 UK/EEA >3,500 km 封頂 £350）、正式英式索賠信、T3 wave2 無效航點防護、T3 phase9 clipboard fallback、`origin/main` `d0ab3ee`（`#helpShareApp`，並將 `window.prompt` 改為 `showToast` 以通過 R099）與 `43fed69`（`history/v002.html`、`history/index.json`）。`docs/PARITY-MATRIX.md` 記錄全部 12 項；並透過 `BigInt HALF_UP` 修正舊版 IEEE-754 浮點誤差（`agencyFeeSaved`: `£330: 115→116`、`£350: 122→123`，共 58 筆）。
- **母版踩坑紀錄（待共用庫修復）**：`calculator-kit` `primitives.mjs` 的 `p03Logic.compare` 會把 enum 字串 `"unknown"` 誤當 Kleene 3-valued UNKNOWN（`reason: ["airline","unknown","extraordinary"]` 導致 `invalid-calculation`）。本案在不改動 `webapp-kit` 前提下，於 `descriptor.json` 改用 `lookup.exact`（`params.uk261_2026.reasonFlags`）繞過；`uk-flight-uk261` 尚未在 `audit.mjs` enroll，故未強行 enroll，請共用庫窗口另行修補 `p03Logic.compare`。
- **儲存遷移與版號**：保留 `uk-flight-uk261.state.v1`（`schemaVersion: 1`），`sanitizeState` 會自動以 `haversineKm` 補回舊版缺漏的 `intraUkOrEea`（已於 `file://offline.html` 實測 `EDI→LCA` £700 無損還原）；`sw.js` 補入 `./calc-kit.js`、`./calc-descriptor.js`；`version.js` 進版為 `v004`。
- **雙端與全自動驗收**：
  - `node tools/check-law-spec.mjs uk-flight-uk261 --require-r0-verified`：PASS（`R0-VERIFIED`）
  - `node tools/differential-test.mjs`：19/19 Oracles、2,100 組三方對拍（2,042 matched / 58 legacy float bugs fixed / 0 regressions / 0 unresolved）、70/70 intra-UK/EEA >3,500 km、6/6 mutations caught、migration & rollback PASS
  - `node --test tools/verify.mjs`：20/20 PASS
  - `node tools/verify-calc-app.mjs uk-flight-uk261 --require-law-spec --smoke`：PASS（19 Oracles / 7 R230 checks / `stability-lint --strict` 0 error, 0 warn / `stability-smoke` 8/8 gates）
  - 桌機 `1280×800`（`hdrH: 44px`）與手機 `390×844`（`hdrH: 55px`、全按鈕 `≥44×44px`、`tinyButtons: []`）截圖自評 94/100（0 P0/P1）。
- **公開清單與發布狀態**：合併 `origin/main`（`d0ab3ee` + `43fed69`）後推送 `v004`，並投遞 `directory-queue`（`--sync --queue`）；實機待測仍含 `https://peterkuo.github.io/uk-flight-uk261/` 與 iOS/Android 加入主畫面。
