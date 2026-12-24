# 成員與分工

本組為一人一組，成員：**許伃萱**。依課程指引第 7 章，「1 人組以自我檢核及外部同學試跑補足交叉檢查」。

| 工作角色 | 負責人 | 主要產出 | 交叉檢查方式 | 證據 |
|---|---|---|---|---|
| 問題與統計設計 | 許伃萱 | 研究問題、指標、四關推導 | Claude 對話規劃審查；理論值由 Python 獨立重算 | `proposal.md`、`PLAN.md`、`AIReview/` |
| 資料與程式實作 | 許伃萱（Claude Code 協助產生程式，本人閱讀與決定） | R 模擬、Python 驗證、網站 | pytest、R 與 Python 交叉驗證、skill `sim-validation` | `test_report.md`、`skill_usage.md` |
| 測試與 AI 協作 | 許伃萱 | 測試計畫、skill 文件、prompt 與除錯紀錄 | 外部同學獨立重跑 | `ai_log.md`、`debug_log.md`、`rerun_log.md` |
| 整合與溝通 | 許伃萱 | 網站、報告、簡報、影片、授權清單 | 交件前交叉確認：同學 A 獨立重跑 R 模擬並回饋、另一位同學用手機試玩線上版並留下前後測數字；未另請同學逐項核對書面報告與簡報 | `rerun_log.md`、`user_testing.md`、`final_check.md` |

外部協助者（不公開學號與聯絡方式）：

| 協助者 | 日期 | 協助內容 | 紀錄 |
|---|---|---|---|
| 同學 A（外部同學，非本專題作者） | 2026-12-23 | 獨立重跑：下載 commit `80c82c4` 的 ZIP，在 Ubuntu 24.04.5 LTS、R 4.3.3 執行 `renv::restore()` 與 `run_all.R`，第 1 關結果與 README 預期一致（未執行 Python 部分）；試用後提供文字意見 | `rerun_log.md`、`user_testing.md` |
| 試用者 P2（同學） | 2026-12-23 | 用手機在上傳的網站從頭玩到總結頁，傳來總結頁截圖（前後測數字由本人轉錄） | `user_testing.md` |
