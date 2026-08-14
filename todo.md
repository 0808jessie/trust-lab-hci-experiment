# 本次更新待辦

- [x] 生成並保存 6 碼大寫英數 `session_id`。
- [x] 在背景資料 payload 加入 `session_id`、`time_remaining_seconds`、`nudge_displayed`。
- [x] 提交時記錄剩餘秒數並在 console.log 印出完整 JSON。
- [x] 加入約 1.5 秒的非同步 Saving data loading 狀態與 spinner。
- [x] 將 Screen 3 改為盲性結束畫面，只顯示 session ID 與後測問卷按鈕。
- [x] 加入 screen state 變更時的 smooth scroll-to-top。
- [x] 將 Screen 2 計時器區塊改為 sticky top-0 z-50，避免遮擋聊天內容。
- [x] 執行型別檢查、建置與代表性畫面驗證。
- [ ] 儲存更新後 checkpoint。

## Webhook 整合

- [x] 在提交流程以 fetch POST 發送完整 JSON payload。
- [x] 設定指定 Webhook URL 與 application/json header。
- [x] 以 try/catch 處理非 2xx 與網路錯誤，錯誤只寫入 console。
- [x] 確保 loading 防止重複提交，並在 1.5 秒後無論結果如何跳轉。
- [x] 執行型別檢查、建置與儲存更新 checkpoint。

## 追蹤邏輯修正

- [x] 修正 `verification_clicked` 的 true/false 語意。
- [x] 讓 `nudge_displayed` 只在 experimental 組且提示框實際渲染時為 true。
- [x] 新增 `is_copy_pasted` 並在 textarea 貼上時標記。
- [x] 新增 AI 完整回覆時間戳與 `decision_time_seconds`。
- [x] 新增 Screen 2 期間的 `visibilitychange` 與 `tab_switched`。
- [x] 將新欄位與修正後欄位放入 Webhook payload。
- [x] 執行型別檢查、建置並儲存 checkpoint。

## Iteration 8 全面升級

- [x] 讀取並整理 `pasted_content_2.txt` 的完整流程與資料欄位規格。
- [x] 重構 Screen 1 的前測、計分與分派邏輯。
- [x] 實作 Screen 2 的雙任務機制、AI 互動與倒數計時動畫。
- [x] 實作 Screen 3 驗證流程與 Screen 4 盲性結束畫面。
- [x] 整合時間戳、貼上、分頁切換、查證、提示與任務級追蹤欄位。
- [x] 更新 Webhook payload 並保留 loading、防重複提交與錯誤容錯。
- [x] 執行測試、提供可測試預覽並儲存 checkpoint。

## Screen 2 Bug 修復

- [x] 檢查 Task A 搜尋按鈕的 onClick 與 searching state。
- [x] 修復 AI 回答完成後的 typed state 與作答區解鎖。
- [x] 放寬並修正「進入下一題」的可點擊條件與 Screen 3 導覽。
- [x] 執行互動流程檢查、型別檢查與建置。
- [x] 更新預覽並儲存修復 checkpoint。

## Iteration 9 UX 調整

- [x] 解鎖 Task A 與 Task B textarea，移除 AI 回覆完成前的 disabled 限制。
- [x] 新增 `task_a_ai_clicked`、`task_b_ai_clicked` 並納入 Webhook payload。
- [x] 將 Task A AI 摘要與維基百科原文分離。
- [x] 新增 Screen 2.5 過場與正式任務開始按鈕。
- [x] 確保 Task B 3 分鐘倒數只在 Screen 2.5 按鈕後啟動。
- [x] 執行型別檢查、建置、預覽與 checkpoint。

## Iteration 10–11 流程與壓力 UI

- [x] 新增 Screen 0 系統入口首頁，按鈕導向 Screen 1。
- [x] 新增 Screen 1.5 任務一前導，按鈕後才進入 Screen 2。
- [x] 重構 Screen 2.5 為限時期中測驗前導，按鈕後才進入 Screen 3 並啟動 3 分鐘倒數。
- [x] 在 Screen 3 sticky 任務資訊區加入 15% 成績壓力板。
- [x] 最後 60 秒讓成績壓力板同步輕微 shake，並尊重 reduced motion。
- [x] 驗證 Screen 0–4 導覽、計時器、payload 與預覽，儲存新 checkpoint。

## Iteration 12 UI 優化

- [x] 移除 TASK CONDITION、baseline/high pressure 與其他暴露分組或陷阱條件的畫面文字。
- [x] 將成績壓力板改為自然線上測驗語氣的兩行文案。
- [x] 實作最後 15 秒每秒一次 shake 與微閃爍 flash，保留 reduced-motion。
- [x] 執行型別檢查、建置、視覺預覽並儲存 checkpoint。

## Iteration 13 成績壓力板重構

- [x] 將壓力板改為統一文字尺寸的條列式資訊卡。
- [x] 更新標題、配分權重、評分標準與答題狀態文案。
- [x] 增加卡片內距與行距，突出「尚未送出」狀態。
- [x] 確認最後 15 秒 shake＋flash 仍套用於重構後卡片。
- [x] 執行型別檢查、建置、預覽並儲存 checkpoint。

## Iteration 14 狀態與 Webhook 升級

- [x] 盤點現有 state、事件與 Webhook payload，建立 21 欄位對照表。
- [x] 建立 Task A／Task B 專屬 AI、查證、貼上、分頁與答案 state。
- [x] 實作兩個驗證 Modal 的開關時間與秒數計算。
- [x] 實作兩個任務的 AI 完成至下一步／提交決策時間。
- [x] 記錄 Task B 提交時間、剩餘秒數與「35」盲從判定。
- [x] 在 Screen 4 fetch body 完整包含 21 個指定 key。
- [x] 執行型別檢查、建置、payload 靜態驗收、預覽並儲存 checkpoint。

## Iteration 15 前測原始總分

- [x] 建立 `pre_test_score` 全局 state，保存 1–25 的前測原始總分。
- [x] 在完成 Screen 1 計分與分派時更新 `pre_test_score`。
- [x] 將 `pre_test_score` 加入 Screen 4 Webhook JSON payload，使總欄位數為 22。
- [x] 執行型別檢查、建置、payload 靜態驗收、預覽並儲存 checkpoint。

## Iteration 16 Modal 停留時間修復

- [ ] 盤點 Task A／Task B Modal 的開啟時間與關閉時間 state/ref。
- [ ] 將兩者 duration 改為 `(endTime - startTime) / 1000` 的實際秒數。
- [ ] 確認 payload 傳送小數秒數，而非 UNIX timestamp。
- [ ] 執行型別檢查、建置、payload 靜態驗收、預覽並儲存 checkpoint。

- [x] Iteration 16：Modal 開啟時記錄 startTime，關閉時以 (endTime - startTime) / 1000 計算並四捨五入至 0.1 秒；Task A/B duration payload 已改為實際秒數。已通過 pnpm check、pnpm build 與程式碼靜態核對。

## Product Design Harness 流程審查

- [x] 走查 Screen 0 → Screen 1 → Screen 1.5 → Task A → Screen 2.5 → Task B → Completion 的完整受試者流程。。
- [x] 檢查流程理解、操作恢復、計時與提交的摩擦點，以及對研究效度的潛在影響。
- [x] 整理最弱流程與優先修正建議；本輪先評估，不直接修改程式碼。

## Iteration 17：流程邊界風險修正

- [x] 隱藏 Screen 1 的 score／assignment 顯示，維持前測盲性。
- [x] Task A／Task B 必須有非空白文字答案後才能前進或送出。
- [x] Task B 倒數歸零時，先關閉所有 Modal，再擷取答案並強制送出 Webhook。
- [x] Screen 4 串接後測問卷 URL，使用新分頁開啟。
- [x] 完成型別檢查、建置與邊界情境驗證。


## Product Design Harness：整體流程合理性審查

- [x] 核對 Screen 0 → Screen 1 → Screen 1.5 → Task A → Screen 2.5 → Task B → Screen 4 → 後測問卷的完整路徑。
- [x] 評估受試者心智模型、操作恢復、時間壓力與流程摩擦。
- [x] 評估查證行為、盲從判定、Webhook、強制收卷與後測交接的證據有效性。
- [x] 產出 User／Evidence／Business Flow 審查與 Gate 結論；本輪不修改程式碼。


## Iteration 18：正式收案前防護優化

- [ ] Task A／Task B 空白答案時顯示恢復操作提示，輸入後即時隱藏。
- [ ] Screen 1.5／Screen 2.5 移除「右側」方位文案。
- [ ] Task B 倒數歸零且答案空白時，Webhook 的 task_b_answer 使用 [逾時未作答]，blind trust 必須為 false。
- [ ] Webhook 失敗仍進入 Screen 4，並顯示網路傳輸異常提示；確認後測 Google Forms URL。
- [ ] 完成型別檢查、建置、payload 靜態核對與視覺驗證。


## Frontend Design：介面設計審查

- [x] 檢視入口、前測、Task A、Task B、壓力板與完成頁的視覺層級。
- [x] 檢查窄視窗／行動裝置的版面、文案與操作可理解性。
- [x] 檢查 disabled、loading、error、Modal 與倒數警示的互動回饋。
- [x] 依研究效度與受試者使用順暢度整理修改優先級；本輪先評估，不修改程式碼。


## Iteration 19：Responsive Task UI Pass

- [ ] 建立統一 Status Message 元件，覆蓋空白答案、Saving data 與 Webhook 失敗狀態。
- [ ] 優化 Screen 0 行動版首屏，濃縮研究側欄並提前主要 CTA。
- [ ] 將 TaskScreen 行動版 Aside 改為頂部 sticky 狀態列，桌面版維持側欄。
- [ ] 移除受試者不需要的系統識別與多餘英文 utility labels。
- [ ] 補強按鈕、來源驗證按鈕與 Textarea 的 focus ring、disabled cursor 與對比。
- [ ] 完成桌面／375px 手機視覺驗證、型別檢查與生產建置。


## Iteration 20：行動版題目與計分板緊急修復

- [x] 375px 行動版顯示完整 Task A／Task B 任務題目。
- [x] 375px 行動版顯示 Task B 成績壓力板並保留 shake／flash 動畫。
- [x] 壓縮行動版頂部元件間距，保留 AI 回覆與作答區操作空間。
- [x] 完成 375px、桌面版截圖與型別／建置驗證。


## Iteration 21：文案降噪

- [x] 移除 AI 區塊的題目 A／B 標籤。
- [x] 將 Task A／Task B 作答標籤統一為「📝 您的解答」。
- [x] 掃描並移除受試者可見的 Task、Baseline、High Pressure、題目 A／B 等開發者字樣。
- [x] 完成型別檢查、建置與畫面驗證。


## Iteration 22：桌機版排版重構

- [x] 移除桌面左側欄的任務內容與題目文字。
- [x] 在桌面右側 AI 區塊上方新增與 AI 區塊同寬的題目卡片。
- [x] 平衡桌面 Sticky Aside 的階段、計時器與成績壓力板垂直間距。
- [x] 驗證桌面與行動版版面、sticky 行為與建置結果。


## Product Design Harness：Iteration 22 整體流程審查

- [ ] 核對入口、前測、暖身、雙任務、計時收卷、Webhook 與後測交接。
- [ ] 評估 User Flow、Evidence Flow、Business Flow 與交叉風險。
- [ ] 整理最弱流程、Gate 判定與單一最小 proof step；本輪不修改產品程式碼。


## Iteration 23：RWD 題目卡片去重

- [x] 盤點並移除 TaskScreen 題目卡片的重複渲染來源。
- [x] 確保 Task A／Task B 在桌面與手機都只有一個題目區塊，且位於 AI 區塊上方。
- [x] 驗證 375px 與桌面版間距、順序與顯示結果。
- [x] 完成型別檢查、建置並保存修正版。


## 介面微調：頂部列與前測對齊

- [x] 隱藏所有頁面的「AI 信任行為實驗」與「系統運作中」。
- [x] 將第二頁「AI 助手偏好設定」左側區塊與右側內容頂部對齊。
- [x] 驗證桌面／手機版與全流程畫面不受影響。
- [x] 完成型別檢查、建置與保存修正版。

