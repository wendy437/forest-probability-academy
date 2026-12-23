# AI 協作總覽

> 115-1 程式設計與統計軟體　期末專題　第 05 組　操作者：許伃萱
> 本頁整理本專題使用 AI 的方式與證據位置（課程指引第 6 章、附錄 B）。各項細節以連結的原始紀錄為準；「人類判斷」欄由本人填寫。

## 1. 使用的 AI 工具

| 工具 | 模型或版本 | 用途 | 費用或外部 API |
|---|---|---|---|
| Claude Code（VS Code 擴充套件） | Claude Opus 5.5（`claude-opus-5-5`） | 規劃、實作 R／Python／網站、測試、文件整理、執行 sim-validation skill | Claude 訂閱方案（付費）；未使用外部 API |
| Claude 對話（claude.ai） | Claude Fable 5.2 | 題目發想、多顧問討論、規劃審查；圖片生成提示、角色圖去白底；成果影片的網站操作錄製、字幕與逐字稿整理、剪接 | Claude 訂閱方案（付費）；未使用外部 API |

網站與程式執行時**不呼叫任何 AI 或外部服務**；AI 只用在開發過程。

## 2. 協作流程

[[insert:ai_workflow]]

- 流程依指引第 6 章：Define → Plan → Review → Code → Test → Reflect，每一步對應 commit，對照表見 [AI agent 流程與 commit 對照](agent_workflow.md)。
- 橘色框是本人的決策點：題目與範圍、批准計畫、採納審查意見、安裝套件／刪除檔案／網路傳送前的確認、試玩回饋與統計結論、push 與交件。
- 2026-12-20 起本人授權 Claude Code「連續作業模式」：每完成一個步驟自行 commit；安裝套件、刪除檔案或無法解決的錯誤仍須停下來問本人（見 [決策日誌](meeting_notes.md)）。

## 3. AI skill：sim-validation（模擬結果驗證）

- 定義檔：[SKILL.md](../.claude/skills/sim-validation/SKILL.md)；腳本 `python/cross_validate.py`、`python/forest_prob/validate.py`。
- 用途：R 模擬完成後檢查欄位、範圍，並與 Python 以不同方法算出的精確值交叉驗證；**只檢查、不宣告統計結論正確，失敗立即停止**。
- 使用案例（一般、邊界、異常）與每次的輸出報告：[skill 使用紀錄](skill_usage.md)。

## 4. 證據清單

| 項目 | 內容 | 位置 |
|---|---|---|
| AI 使用紀錄 | 每階段一筆：工具與任務、輸入與回應、人類判斷、驗證與修正、公開處理 | [ai_log](ai_log.md) |
| agent 流程 | 各階段做了什麼、人工決策點、commit | [agent_workflow](agent_workflow.md) |
| skill 使用 | sim-validation 三個案例的報告 | [skill_usage](skill_usage.md) |
| vibe coding | 第 1 關原型以自然語言迭代的紀錄 | [vibe_coding](vibe_coding.md) |
| 提示品質 | 修訂前後的提示評分 | [prompt_quality](prompt_quality.md) |
| 除錯紀錄 | AI 產出的錯誤與修正（真實發生的才記錄） | [debug_log](debug_log.md) |
| 測試報告 | pytest、R 檢查、交叉驗證的實際輸出 | [test_report](test_report.md) |
| AI 審查 | 審查發現、處理結果與未處理理由 | [AI 審查摘要](../AIReview/summary.md)、[規劃審查（Claude 對話）](../AIReview/review_claude_chat.md) |
| 對話紀錄 | Claude Code 對話的去識別化版本 | [階段 0：專題規劃](transcripts/stage0_planning.md)（GitHub 原始檔）、[階段 1 起：開發過程](transcripts/stage1_development.md) |

## 5. 驗證 AI 產出的方式

- **兩種語言、兩種方法**：R 用模擬，Python 用精確分數、窮舉或排容原理；兩邊差距必須在 4 個標準誤內（SE = 0 時完全相等），不調整容差。
- **自動測試**：pytest 檢查 Python 計算、交叉驗證、網站連結與檔名、沒有帳密；node 實際執行每一關的網頁程式。
- **可重現**：R 固定種子 115007，重跑後 csv 的 SHA-256 必須相同（[重跑紀錄](rerun_log.md)）。
- **人工判斷**：試玩、統計結論與各筆紀錄的人類判斷欄由本人確認後填寫。

## 6. 公開處理

- 對話紀錄由 `python/export_transcript.py` 匯出：刪除 email、本機使用者名稱與路徑、系統自動附加內容；**不輸出 AI 的隱藏思考內容**；工具執行只留一行摘要。
- 不公開的項目：個人反思、試用者同意書（受限，交給教師私密收件區，列在 manifest）。
