# AI agent 流程與 commit 對照

> 依課程指引第 6 章：Define → Plan → Review → Code → Test → Reflect。
> 每步對應 commit 前綴：`define:`、`plan:`、`review:`、`feat:`、`test:`、`fix:`、`reflect:`（另有 `vibe:`、`docs:`、`chore:`、`release:`）。
> ★ 表示人工決策點。

## 階段 0：規劃（2026-12-17）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Define | 本人寫下題目、四關、技術限制與資料夾規定，要求先只做規劃 | ★ 題目、範圍與技術限制由本人訂定 | — | `ai_log.md` 第 1 筆 |
| Plan | Claude Code 產生 PLAN v0.1（結構、理論值、分工、測試、順序） | — | — | `ai_log.md` 第 1 筆 |
| Review | 本人決定六項待決事項；Claude 對話審查 v0.2 提出四點；Claude Code 對照課程指引提出 21 項落差 | ★ 六項決定；★ 審查意見全部採納；★ 21 項採納並調整（首頁版面、前後測、第 4 關改可選等） | — | `AIReview/review_claude_chat.md`、`requirements_checklist.md`、`meeting_notes.md` |
| Reflect | 定案 PLAN v1.0 | ★ 本人確認後 commit | `0d73401` | `PLAN.md` |

說明：v0.1～v0.3 的中間版本沒有分別 commit，全部包含在 `0d73401` 中；各版本的修改內容記在 `ai_log.md` 第 1 筆之一～之三。之後的階段改為每步各自 commit。

## 階段 1：環境與共用骨架（2026-12-17）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Plan | 依 PLAN 第 10 節列出階段 1 工作 | ★ 本人授權「一次做完再停」，並規定哪些操作要先問 | — | `meeting_notes.md` ④ |
| Code | 建立 site 骨架、測試、R 共用函式、renv、skill 文件、文件範本、對話匯出程式 | ★ 本人同意安裝 pytest、markdown、renv | （待 commit） | `ai_log.md` 第 2 筆 |
| Test | 執行 pytest（見 `test_report.md` T01–T03） | — | （待 commit） | `test_report.md` |
| Reflect | （階段結束時填寫） | | | |

## 反思範本（每個切片結束時填寫）

```
- 修正紀錄：
- 通過條件與結果：
- 剩餘限制：
- 下次工作：
```
