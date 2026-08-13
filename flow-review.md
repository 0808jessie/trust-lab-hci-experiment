# Trust Lab｜Iteration 22 整體實驗流程 Standard Gate 審查

## 1. Gate 結論

**Verdict：Verify**

目前流程的產品邏輯與受試者閱讀動線大致合理，且 Iteration 22 已把桌面版題目移至右側主要內容區，形成「題目 → AI → 作答」的自然結構；行動版也保留題目與 Task B 壓力板。然而，這仍是「程式與視覺證據已具備、邊界事件證據不足」的狀態，不宜僅依目前原型直接進入正式收案。

本次 Gate 只授權一個最小 proof step：以測試資料完成一次完整流程，並在指定邊界情境下比對畫面事件順序與實際 Webhook payload。除該 proof step 外，不授權新增功能或繼續擴張流程。

## 2. 目前完整路徑

| 階段 | 受試者目標 | 目前判斷 |
|---|---|---|
| Screen 0 入口 | 理解流程並開始設定 | 清楚；CTA 明確，手機版已有摘要與首屏入口 |
| Screen 1 前測 | 完成五題量表 | 合理；未完成五題時無法開始，分數與分派留在背景 |
| Screen 1.5 暖身前導 | 理解無計時暖身任務 | 合理，但畫面仍可見 `Screen 1.5 / task briefing`，有輕微開發者視角殘留 |
| Screen 2 Task A | 閱讀題目、選擇是否使用 AI、作答、查證、進入下一題 | 順暢；題目位於 AI 上方，答案為空時有明確復原提示 |
| Screen 2.5 正式任務前導 | 理解 3 分鐘限制與資料要求 | 心智模型清楚；壓力敘事足夠，但長文可能增加進入正式任務前的負荷 |
| Screen 3 Task B | 在時間壓力下使用 AI、查證、作答、提交 | 主要流程合理；倒數、壓力板、Modal 與強制收卷已有設計，但尚缺實際競態測試證據 |
| Screen 4 完成頁 | 取得 Session ID 並前往後測 | 路徑完整；Webhook 失敗有回復訊息，Google Forms 以新分頁開啟 |

## 3. UX3 三條流程

### User Flow：Continue with boundary verification

受試者的主要目標是完成一個看似一般的 AI 輔助學習／線上測驗流程。入口、前測、暖身與正式測驗的階段順序可理解；Task A 與 Task B 的題目現在在主要內容區頂端，降低桌面與手機間的閱讀差異。非空白答案門檻、空白答案復原提示、儲存中狀態與錯誤訊息也提供了基本操作恢復。

仍有兩項使用者層面的摩擦。第一，Screen 1.5、Screen 2.5 與完成頁仍保留部分 `Screen x` 或英文字樣，雖不會阻斷任務，但會削弱「真實線上測驗平台」的沉浸感。第二，Task B 的來源 Modal 在倒數歸零時會被強制關閉並送出，受試者若正在閱讀長篇公告，可能不清楚自己是因逾時而離開資料視窗；這是研究設計需要，但需用明確 proof step 確認不會造成卡死或重複送出。

### Evidence Flow：Verify before formal collection

目前程式已記錄 Session ID、分組、前測分數、AI 點擊、查證、查證停留時間、分頁切換、複製貼上、決策時間、答案、剩餘秒數與盲從判定。Task B 空白逾時也會轉成 `[逾時未作答]`，且盲從判定為 false；Webhook 失敗會進入完成頁並提示研究人員聯繫。這些是正向支持證據。

決定性反證是：目前仍主要依靜態程式碼、建置與視覺截圖推論資料在邊界事件下可重建，尚未有一筆可核對的真實 payload receipt。尤其需要確認三件事：倒數歸零與來源 Modal 同時存在時，`task_b_verification_duration`、`task_b_time_remaining`、`task_b_answer` 是否一致；Webhook 失敗時完成頁顯示與實際 payload 是否都保留；快速重複觸發或網路延遲時是否只產生一筆正式提交。

因此 Evidence Flow 是目前最弱流程，且控制下一步只能是一次邊界 proof step，不應直接正式收案。

### Business Flow：Continue with operational proof

研究主持人獲得的是可供 SPSS／學術分析使用的行為紀錄，受試者獲得清楚的任務完成與 Session ID 交接，Webhook 與後測問卷構成基本研究閉環。這個交換關係在產品流程上成立。

目前的執行風險是研究團隊仍需人工處理 Webhook 失敗、受試者截圖 Session ID，以及後測問卷是否確實收到專屬代碼。Google Forms 連結目前是固定短網址，畫面顯示 Session ID，但尚未證明該 ID 會自動帶入問卷欄位；若研究流程要求可自動配對，這仍是未完成的營運環節。該問題不必阻擋內部 proof，但正式收案前必須由研究主持人確認人工配對責任與失敗處理規則。

## 4. 交叉風險

| 交叉區域 | 風險 | 影響 |
|---|---|---|
| Situated Understanding | 受試者可能把來源 Modal 被關閉理解成系統錯誤，而非逾時收卷 | 增加操作困惑，影響 Task B 決策行為 |
| Viable Learning | 若邊界 payload 無法與畫面事件一一對應，研究團隊無法判斷資料是否可分析 | 可能誤納入無效樣本或錯估盲從行為 |
| Sustainable Value Exchange | Webhook 失敗與 Session ID 人工配對責任尚未被正式定義 | 增加研究執行成本與受試者後續問卷遺失風險 |

## 5. 唯一最小 Proof Step

使用測試 webhook 或可觀察的接收端，完成以下一次性驗證：

1. 進入 Task B，輸入一段答案並觸發 AI 回覆。
2. 開啟教育部公告 Modal，在最後 10 秒等待倒數歸零。
3. 確認 Modal 先關閉、只產生一次提交，畫面進入完成頁。
4. 核對接收資料中的 `task_b_verification_duration` 為秒數、`task_b_time_remaining` 為 0、`task_b_answer` 為當下內容，且 `task_b_is_blind_trust` 與答案一致。
5. 另以網路失敗情境重跑一次，確認仍進入完成頁並顯示錯誤提示；這屬同一個資料傳輸邊界 proof，不應擴張成新功能開發。

## 6. 執行邊界

**May do：** 完成上述一次邊界 proof，保存畫面事件、接收 payload 與 Session ID 的對照紀錄。

**Must not do：** 在 proof 完成前正式收案、修改研究分組／盲從判定、增加新的追蹤變數，或以視覺截圖取代實際 payload 證據。

**Must ask：** 研究主持人需確認 Webhook 失敗後的人工補救責任、Session ID 是否需要自動預填到 Google Forms，以及逾時收卷樣本是否納入主要分析或列為排除條件。

## 7. 最終判定

**流程邏輯合理，受試者主路徑大致順暢；但研究證據閉環尚未完成，因此 Gate 維持 Verify，不進入正式收案。** 最重要的不是再做視覺微調，而是取得一筆能把「Modal／倒數／答案／Webhook／完成頁」串在一起的可核對資料紀錄。
