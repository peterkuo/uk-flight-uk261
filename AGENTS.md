# uk-flight-uk261 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes uk-flight-uk261`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及穩定性／煙霧測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。
- 明確同意 Git 與 GH 後才依共用流程存檔並發布。乾淨的 `main` 使用共用入口 `node ../webapp-kit/tools/publish-app.mjs uk-flight-uk261 --publish --queue`（避免搶 `webApps` 鎖），或視授權執行 `node tools/publish.mjs`。

## 本專案特有需求與地區定位

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）：`GB`（英國 UK261 法定航班延誤與取消賠償試算與正式航空公司索賠信生成器，附 EU261 € 切換對照）。公開清單 `webApps` 須標記 `data-region="GB"`。
- **Beta 單語系例外（v001 · Beta）**：依 `languages.md` 與 `publishing.md`，Beta 期介面與「？」說明僅提供目標地區英文 `en`（採用 `en-GB` 英式拼字與英國航空消費法規術語：UK261、SI 2019/278、CAA ADR、MCOL），暫不顯示多語系切換選單；`tools/directory-names.json` 仍完整填齊 18 語系簡短公開名稱並註明適用地區（UK）。待日後拍板 `Beta → 正式版` 時，須補齊全 18 語系 UI 與通過 5 角色黑盒假人驗貨（Persona QA）。
- **免責與隱私底線**：主畫面與「？」清楚標示「僅供本機試算與信件草擬參考，非正式法律意見」及依據法條（UK261 / SI 2019/278 & Regulation (EC) 261/2004）。所有輸入資料（姓名、訂位代號 PNR、航班號、聯絡方式）100% 留存本機，分享連結（`#`）嚴禁夾帶任何個資。
- **版本儲存與歷史隔離規範**：全站僅使用 `localStorage.getItem` / `setItem` / `removeItem`（包在 `try/catch` 並帶 `schemaVersion`），確保 `tools/history.mjs` 封存單檔隔離規則相容；`offline.html` 除了 `#feedback` 外嚴禁包含任何 `href=` 或 `src=`。
