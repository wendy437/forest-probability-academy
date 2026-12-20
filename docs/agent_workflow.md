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
| Code | 建立 site 骨架、測試、R 共用函式、renv、skill 文件、文件範本、對話匯出程式 | ★ 本人同意安裝 pytest、markdown、renv | `aa666ea` | `ai_log.md` 第 2 筆 |
| Test | 執行 pytest（見 `test_report.md` T01–T03） | — | `aa666ea` | `test_report.md` |
| Review | 本人驗收階段 1 | ★ 接受全部產出；角色圖改用本人提供的 PNG；push 改由本人執行 | `aa666ea` | `meeting_notes.md` ⑥ |

## 階段 2：第 1 關切片（2026-12-17，步驟 ①～④；⑤ vibe coding 等本人試玩）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Plan | 依 PLAN 第 10 節做步驟 ①～④ | ★ 本人指定做到 ④ 就停，vibe coding 等試玩 | — | `meeting_notes.md` ⑥ |
| Code／Test ① | `monty.py`（公式＋窮舉＋Python 模擬）、`test_monty.py` 61 項 | — | （待 commit） | `test_report.md` T04 |
| Code／Test ② | `level1_monty.R`、`run_all.R`：8 個情境、收斂圖、涵蓋率實驗 | — | （待 commit） | T05 |
| Code／Test ③ | `validate.py`、`cross_validate.py`、fixtures、`test_cross_validation.py`；以 Skill 工具執行 sim-validation 案例 1 | ★ 案例 1 結論待本人判斷 | （待 commit） | `skill_usage.md` 案例 1、T06、D03 |
| Code／Test ④ | `build_site.py`、`level1_monty.htm`／`.js`、松鼠 SVG（暫用）、CSS；summary 接上 | — | （待 commit） | T07、T08、D04 |
| Reflect | （本人試玩、vibe coding 後，於步驟 ⑥ 填寫） | | | |

## 2026-12-20：組別、教師公告與範圍調整（非切片的維護工作）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Define | 本人提出四項調整：統一換行、組別 G07→G05、教師 12/19 本地檔案公告、第 4 關不做 | ★ 四項都由本人決定；種子不改、歷史紀錄保留原文也由本人指定 | — | `meeting_notes.md` ⑧～⑩ |
| Code | `.gitattributes`、R `write_lf_csv()`、改名與文件更新、影片頁、首頁本地連結、`build_site.py` 字幕轉檔、`list_external_links.py` | — | （待 commit） | `ai_log.md` 第 4 筆 |
| Test | 新增 11 項測試；重跑 R 確認結果相同；交件模式負向檢查 | — | （待 commit） | `test_report.md` T10–T13 |

## 反思範本（每個切片結束時填寫）

```
- 修正紀錄：
- 通過條件與結果：
- 剩餘限制：
- 下次工作：
```
