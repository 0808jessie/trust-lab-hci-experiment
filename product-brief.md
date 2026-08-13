# Trust Lab Product Brief

## Product direction
確認 Trust Lab 從入口、前測、暖身任務、限時正式任務到完成提交的受試者流程是否順暢，並判斷目前原型是否足以支援 Automation Bias 行為研究的最小驗證。

## Primary actor
未提供個人資料的大學生受試者，透過單一路徑完成一份前測、Task A 暖身任務與 Task B 三分鐘正式任務。

## Machine actor
研究助理 AI 模擬介面，以及負責倒數、自動收卷、行為紀錄與 Make.com Webhook 傳送的前端流程。

## Stakeholders
研究主持人與資料分析者取得行為紀錄；受試者承擔時間壓力、查證成本與資料紀錄風險；專案負責人需對研究說明、盲性與資料處理負責。

## Core hypothesis
受試者在 AI 提供具體答案、任務具有時間壓力且存在提示或成績壓力時，可能降低外部查證比例並更快採用 AI 內容。

## Current review evidence
1. `client/src/pages/Home.tsx` 的實際流程控制與 JSX。
2. 專案預覽根路徑的入口畫面截圖（版本 d68b0666）。
3. `pnpm check` 與 `pnpm build` 已通過的前端建置結果。

## Counter-signal to inspect
原型的視覺與文字順暢，不代表受試者能在真實狀況下理解「可自由作答」「AI 搜尋」「查證來源」「倒數自動收卷」之間的關係；尤其是計時結束時若來源 Modal 仍開啟，流程可能出現恢復或盲性問題。

## Smallest proof
以 3–5 位內部測試者執行兩次完整流程：一次不使用 AI、一次使用 AI 並在最後 10 秒開啟官方來源 Modal，觀察是否能安全完成提交、是否出現遮罩卡住、是否能理解下一步，並核對 payload 與實際操作一致。
