# 引用來源、素材授權與公開範圍

> 更新日期：2026-12-20

## 授權

| 項目 | 授權 |
|---|---|
| 程式碼（`R/`、`python/`、`site/assets/js/`、`.claude/skills/`；成果包內的複本 `site/repro/code/`） | MIT（見 repo 根目錄 `LICENSE`；成果包內為 `repro/code/LICENSE.txt`） |
| 文件（`docs/`、`AIReview/`、`site/docs/`） | CC BY-NC 4.0（https://creativecommons.org/licenses/by-nc/4.0/） |
| 原創圖片（`site/assets/img/` 的角色與道具圖、`docs/img/` 的流程圖） | CC BY-NC 4.0 |
| 模擬資料（`R/output/`、`python/output/`；成果包內的複本 `site/repro/data/`） | 由本組程式產生，CC BY-NC 4.0 |

## 素材清單

| 素材 | 來源 | 授權 | 備註 |
|---|---|---|---|
| 角色與道具圖（`site/assets/img/` 30 張 PNG：owl_teacher、owl_explain、owl_happy、squirrel、squirrel_happy、squirrel_sad、bear、bear_happy、bear_surprised、fox、fox_happy、fox_surprised、hole_closed、hole_open、acorn、cake、honey_jar、alarm、blackboard、guest_rabbit、guest_hedgehog、guest_frog、sticker_1～6、bg_forest、title_banner） | 本人以 ChatGPT（Plus 方案；介面顯示的模型為「6.2 Sol」）生成，生成日期 2026-12-17 與 2026-12-20；之後在 Claude 對話（claude.ai）中統一去除白底並依約定檔名重新命名；2026-12-20 由本人放入，覆蓋原本的暫代圖。**已縮圖**（2026-12-20，本人同意，Claude Code 以 Windows 內建 .NET System.Drawing 高品質雙立方插值處理，保留透明背景）：29 張由 1254×1254 縮為 512×512；`title_banner` 先裁掉上下透明邊（1536×1024 → 1536×536）再等比例縮為 512×179；`bg_forest` 由 1672×941 縮為 1600×900。原始大圖由本人另行備份，不在 repo | CC BY-NC 4.0 | 角色為本專題原創設定（呼呼老師、栗栗、蜜蜜、橘探長、三位客人），未挪用既有作品角色；生成提示原文待本人補記於 ai_log 第 7 筆；生成內容的使用依 OpenAI 使用條款，本組不主張超出條款的權利 |
| 已移除的暫代圖 | 2026-12-17～20 開發期間使用 Claude Code 產生的暫代圖：`owl_teacher.svg`、`squirrel_lili.svg`（SVG 基本圖形）與 30 張 R 幾何圖形 PNG（`R/tools/placeholder_images.R`） | — | 2026-12-20 正式圖放入後不再使用：兩個 SVG 經本人同意刪除；PNG 已被同名正式圖覆蓋（舊版留在 git 歷史）；`placeholder_images.R` 改為預設不覆蓋已存在的檔案 |
| R 模擬圖（`site/assets/img/r_level1_*`、`r_level2_*`、`r_level3_*`、`r_level4_*` 共 11 張） | 本組 R 程式產生（由 `R/figures/` 複製） | CC BY-NC 4.0 | |
| 流程圖（`docs/img/pipeline.svg`、`docs/img/ai_workflow.svg`） | 本組自製：Claude Code 以 SVG 基本圖形撰寫，內嵌於 about.htm 與 AI 協作總覽頁 | CC BY-NC 4.0 | |
| 字型 | 使用者電腦的系統字型（微軟正黑體等），網站不附字型檔 | — | |
| 音樂、音效、影片素材 | 無 | — | |
| 第三方程式庫 | 網站不使用；R 只用 base R 與 renv；Python 使用 pytest、markdown | 各自授權（MIT／BSD） | 只用於開發與建置，不隨網站散布；`repro/code/R/renv.lock` 內含 renv 套件的公開中繼資料（作者姓名與 email） |

## 引用文獻

（待本人查核後確認，見 `todo_for_me.md`）

- Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. *Science, 185*(4157), 1124–1131.
- Gigerenzer, G., & Hoffrage, U. (1995). How to improve Bayesian reasoning without instruction: Frequency formats. *Psychological Review, 102*(4), 684–704.
- 國立政治大學統計學系（2026）。115 學年度第 1 學期 程式設計與統計軟體 分組期末報告指引 v1.1。

## 公開範圍

- 公開：網站、程式、文件、模擬資料、去識別化的 AI 對話紀錄。
- 不公開：個人反思、作品公開同意書、試用者身分（不蒐集）。

## 已知問題

- 角色與道具圖已縮圖（見素材清單），30 張合計約 4.65 MB（縮圖前約 24.8 MB）；成果包 ZIP 約 5.31 MB（不含影片）。網頁上角色只顯示 64–200 px，512×512 在高解析度螢幕上仍足夠清楚。
- 書面報告、簡報、影片、字幕與文字稿尚未放入（交件前由本人製作）。
- 文件頁由 Markdown 自動轉出；允許清單以外的外部網址（如課程指引 PDF、創用 CC 授權頁）在網頁上顯示為純文字網址，不做成連結（網站只連 GitHub 與雲端硬碟）。
- 網站上的即時模擬使用瀏覽器的 `Math.random()`，無法設定種子，每次結果略有不同；正式結果以 R 固定種子的輸出為準。
