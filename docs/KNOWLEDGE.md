# uk-flight-uk261 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）
- **核心定位**：`UK261 Flight Claim Letter`（slug：`uk-flight-uk261`），**(A) 類硬法規／硬格式地區限定 App**，地區代碼 `GB`（`data-region="GB"`）。
- **核心價值**：「Determines exact UK261/EU261 statutory flight delay/cancellation payout (£220/£350/£520 by distance and delay hours) and generates a formal airline claim letter without paying 35% claim-agency fees.」
- **品味與授權**：嚴格遵守 `TASTE.md` 無印良品式實體工具極簡美學、零廉價 emoji、等寬數字防抖動、100% 本機零上傳、離線單檔完整可用；首版標記為 `v001 · Beta`，僅提供目標地區英文（`en-GB`）UI。

## 💡 給人看的技術真相與決策依據
- **為什麼保留 `en-GB` 單語於 Beta 期，而清單仍填齊 18 語？**：英國航空賠償法規高度依賴當地法律術語（如 `retained EU law`、`SI 2019/278`、`CAA ADR`、`MCOL`），且交給航空公司的索賠信必須是道地英式英文。Beta 期集中把 `en-GB` 邏輯與信件品質打磨到極致，等轉正時再補齊 18 語外籍居民輔助介面；同時 `tools/directory-names.json` 先填齊 18 語簡短名稱，讓 `webApps` 公開清單可一次收錄。
- **為什麼內建離線經緯度表，而不是呼叫外部機場 API？**：為守住零外部依賴與 `offline.html` 斷網可用，內建 110+ 座英國／EEA／長途主要機場經緯度與 `uk`/`eea`/`other` 區域標記，依 Article 7(4) 大圓距離（Haversine）自動判讀並正確處理「英國／EEA 境內超過 1,500 km 航線（如 LGW–TFS）上限為 £350 而非 £520」的法規細節；未知機場仍可直接手動選級距。
- **為什麼只用 `localStorage.getItem/setItem/removeItem`？**：`tools/history.mjs` 封存歷史單檔時會將這三個方法重寫為版本隔離前綴，並禁止裸用 `localStorage.clear()` 等方法以防誤清他版資料。

## ⭐ 核心決策與踩坑解法
- **無孤兒控件 ID**：`verify.mjs` 會掃描 `index.html` 中所有帶 `id` 的 `<button>` / `<select>` / `<input>` 是否在 JS 被引用；成組切換鈕統一用 `data-group` / `data-val` 與 `.seg-btn` 綁定，不加無用 `id`。
- **離線 HTML 零多餘連結**：`offline.html` 除 `#feedback` 外不得含任何 `href=` 或 `src=`，故信件與說明內不放 `mailto:` 或外部超連結。

## 📥 近期收件區
- 2026-12-26：完成初版建置與法規引擎設計（UK261 £220/£260/£350/£520、EU261 €250/€300/€400/€600、*Jet2 v Huzar* & *Lipton v BA CityFlyer* [2024] UKSC 24）。
- 2027-01-01（`v004`）：完成 A 軌 `calculator-kit` 1.1.0 同位取代（`LAW_META` + `reviewDue: 2027-04-01` 黃條預警、19 筆獨立 Oracle、2,100 組三方對拍、修正 `agencyFeeSaved` IEEE-754 浮點誤差 `£330: 115→116`、`£350: 122→123`）；另踩到 `p03Logic.compare` 將 enum 字串 `"unknown"` 誤判為 Kleene UNKNOWN 之母版坑，本案以 `lookup.exact`（`reasonFlags`）安全繞過，待共用庫修復。
