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
| Code／Test ① | `monty.py`（公式＋窮舉＋Python 模擬）、`test_monty.py` 61 項 | — | `6ad7791` | `test_report.md` T04 |
| Code／Test ② | `level1_monty.R`、`run_all.R`：8 個情境、收斂圖、涵蓋率實驗 | — | `6ad7791` | T05 |
| Code／Test ③ | `validate.py`、`cross_validate.py`、fixtures、`test_cross_validation.py`；以 Skill 工具執行 sim-validation 案例 1 | ★ 案例 1 結論：本人看過報告，接受結果 | `6ad7791` | `skill_usage.md` 案例 1、T06、D03 |
| Code／Test ④ | `build_site.py`、`level1_monty.htm`／`.js`、松鼠 SVG（暫用）、CSS；summary 接上 | — | `6ad7791` | T07、T08、D04 |
| Reflect | 本人試玩後做了三輪 vibe coding | ★ 每輪由本人試玩後提出修改 | `db5fe74`、`d397b22`、`80c82c4`、`cc77c5f`、`1221762` | `vibe_coding.md` |

## 2026-12-20：組別、教師公告與範圍調整（非切片的維護工作）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Define | 本人提出四項調整：統一換行、組別 G07→G05、教師 12/19 本地檔案公告、第 4 關不做 | ★ 四項都由本人決定；種子不改、歷史紀錄保留原文也由本人指定 | — | `meeting_notes.md` ⑧～⑩ |
| Code | `.gitattributes`、R `write_lf_csv()`、改名與文件更新、影片頁、首頁本地連結、`build_site.py` 字幕轉檔、`list_external_links.py` | — | `ef6b95e` | `ai_log.md` 第 4 筆 |
| Test | 新增 11 項測試；重跑 R 確認結果相同；交件模式負向檢查 | — | `ef6b95e` | `test_report.md` T10–T13 |

## 2026-12-20：連續作業模式（第 2、3 關與整合）

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Define | 本人定義連續作業的範圍、順序、停止條件與第 4 關條件 | ★ 授權自行 commit；★ 安裝、刪除、無法解決的錯誤才停 | — | `meeting_notes.md` ⑪ |
| Code | 30 張暫代圖（R 繪製） | ★ 正式 PNG 由本人提供 | `7207aa9` | `licenses.md` |
| Code／Test | 第 2 關 Python＋43 項測試 | — | `0e5b386` | T14 |
| Code／Test | 第 2 關 R 模擬、涵蓋率 0.946 | — | `9edfd76` | T15 |
| Test | 第 2 關交叉驗證、skill 案例 2（邊界）與 3（異常） | ★ 案例結論：本人看過報告，接受結果 | `824baff` | T16、`skill_usage.md`、D05 |
| Code／Test | 第 2 關網頁、node 冒煙測試 | — | `460984f` | T17 |
| Code／Test | 第 3 關 Python＋61 項測試（排容原理、窮舉） | — | `d8144a2` | T18 |
| Code／Test | 第 3 關 R 模擬、涵蓋率 0.958 | — | `01d4d2d` | T19 |
| Test | 第 3 關交叉驗證 5/5 | — | `cf6839c` | T20 |
| Code／Test | 第 3 關網頁 | — | `5cb484e` | T21 |
| Code／Test | 總結頁三關比較圖 | — | `834bad0` | T21 |
| Code／Test | about.htm、資料處理流程圖 | — | `2597290` | T22、D07 |
| Test | run_all.R 完整重跑、session_info、renv::snapshot() | — | `becbe75` | T25 |
| Code／Test | docs 轉網頁、AI 協作總覽頁與流程圖、重現說明、對話紀錄匯出 | — | `2b1b67a` | T23、D06 |
| Code／Test | make_package.py、manifest、ZIP | ★ 上傳與交件由本人執行 | `d9735fc` | T24 |
| Reflect | data_notes、test_report、debug_log、ai_log 第 5 筆、README | ★ 人類判斷欄已由本人填寫 | `318978f` | 本表 |

**反思（AI 整理，本人已確認）**
- 修正紀錄：D05（skill 在 `--csv` 模式誤用正式輸出的圖檔與涵蓋率）、D06（過濾器預設放行 `javascript:`）、D07（about 頁涵蓋率說明算錯）。三個都由測試或自行核對抓到，沒有調整任何容差或測試標準。
- 通過條件與結果：pytest 345 passed、1 skipped；三關交叉驗證全部通過；三關涵蓋率都在 93.5%–96.5%；重跑結果 SHA-256 相同。
- 剩餘限制：角色圖是暫代圖（2026-12-20 已換成正式圖）；網頁顯示當時只在無頭 Edge（最小寬度約 500 px）檢查過，之後由本人用手機實機試玩（2026-12-23）；vibe coding 三輪、外部同學獨立重跑與 2 人試用已完成（2026-12-20～12-23）。
- 下次工作：第 4 關（有條件）；本人處理需親自完成的項目。

## 2026-12-20：連續作業模式

| 階段 | 做了什麼 | 人工決策點 | commit | 證據 |
|---|---|---|---|---|
| Define | ⑪ 第 3 點：三關完成、測試全過後才加回；遇到問題保留三關版本 | ★ 條件由本人事先訂好 | — | `meeting_notes.md` ⑪、⑫ |
| Plan | 沿用 PLAN 第 2 節第 4 關推導（敏感度／誤報率定義、19/118、361/460 的獨立假設） | — | — | PLAN 第 2 節 |
| Code／Test | `bayes.py`（貝氏公式＋自然頻率表）與 54 項測試 | — | `588337d` | T28 |
| Code／Test | R 模擬（200,000 隻、SE 以警報次數為 N）、涵蓋率 0.959 | — | `9aca19d` | T29 |
| Test | 交叉驗證 5/5（邊界列完全相等） | — | `108dc1b` | T30 |
| Code／Test | 第 4 關網頁、網站改回四關、node 冒煙測試 | ★ 試玩與正式狐狸圖由本人處理 | `3732c89` | T31 |
| Test | run_all.R 四關完整重跑 | — | （文件 commit，session_info） | T32 |
| Reflect | 範圍文件改回四關、ai_log 第 6 筆、meeting_notes ⑫ | ★ 人類判斷欄已由本人填寫 | `bde2fa0` | 本表 |

**反思（AI 整理，本人已確認）**
- 設計重點：第 4 關的樣本是「警報響的那些動物」，不是經過的動物，所以 csv 的 `n_sim` 記警報次數、SE 也用它算；這一點寫進 data_notes、about 頁與關卡頁，避免讀者以為 N = 200,000。
- 通過條件與結果：交叉驗證 5/5、涵蓋率 0.959、四關完整重跑 csv 不變（T32）、全部 pytest 407 passed、1 skipped（T33）；過程沒有需要退回三關版本的問題，也沒有調整任何容差。
- 剩餘限制：連響兩次的獨立假設是教學簡化；狐狸與警報器當時是暫代圖（2026-12-20 已換成正式圖）；第 4 關已由本人試玩（vibe coding 第 2、3 輪）。

## 反思（本人，2026-12-23）

AI 寫程式真的很快，也能幫我完成測試。但這個網站到底好不好玩、哪些地方寫得太多、哪些地方需要調整，還是要靠我自己去看、去玩才知道。這也是我在這次專題中花最多心思的地方。

## 反思範本（每個切片結束時填寫）

```
- 修正紀錄：
- 通過條件與結果：
- 剩餘限制：
- 下次工作：
```
