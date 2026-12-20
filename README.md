# 森林機率學院（forest-probability-academy）

115-1 程式設計與統計軟體　期末專題　第 05 組（一人一組；2026-12-18 由第 07 組改編）　成員：許伃萱

> 狀態：第 1–4 關、總結頁、方法與結果頁、文件網頁、成果包程式已完成（2026-12-20）。書面報告、簡報、影片由本人製作中；角色與道具圖為本人以 ChatGPT 生成的正式圖（2026-12-20 放入）。

## 專題問題與功能範圍

用原創動物闖關遊戲測試機率直覺：使用者先猜 → 電腦模擬 → 對照理論值 → 貓頭鷹呼呼老師解釋 → 變化題。
研究問題：四類機率問題中，哪一類的直覺誤差最大？看完模擬與解釋後，變化題的誤差是否變小？

| 關卡 | 問題 | 前測 → 後測 |
|---|---|---|
| 第 1 關 三個樹洞（松鼠栗栗） | n 洞蒙提霍爾：換洞贏的機率 (n − 1) / [n (n − 1 − k)] | 3 洞換洞 2/3 → 5 洞換洞 4/5 |
| 第 2 關 森林生日派對 | 生日問題：一年 d 天，幾隻動物撞生日機率過半 | d = 365 → 23 隻；d = 100 → 13 隻 |
| 第 3 關 小熊集蜂蜜貼紙（小熊蜜蜜） | 集券問題：n 種貼紙平均要買 n·H<sub>n</sub> 罐 | n = 6 → 14.7 罐；n = 10 → 約 29.29 罐 |
| 第 4 關 狐狸偵探抓小偷（狐狸橘探長，挑戰） | 貝氏定理：警報「準確率 95%」，響了真的是小偷的機率 | 小偷 1% → 19/118 ≈ 16.1%；小偷 10% → 19/28 ≈ 67.9% |

- 總結頁：四關前測／後測的誤差倍數 max(猜測 ÷ 答案, 答案 ÷ 猜測) 與比較圖；資料只存在瀏覽器（localStorage），不上傳。
- 第 4 關（貝氏定理）：2026-12-20 一度決定不做，三關與整合完成、測試全過後加回（見 [docs/meeting_notes.md](docs/meeting_notes.md) ⑩～⑫）。
- 詳細規劃：[docs/PLAN.md](docs/PLAN.md)；課程要求對照：[docs/requirements_checklist.md](docs/requirements_checklist.md)。

## 成員與責任

許伃萱：全部角色（見 [docs/roles.md](docs/roles.md)）。AI 工具的使用與揭露見 [docs/ai.md](docs/ai.md)（總覽）與 [docs/ai_log.md](docs/ai_log.md)。

## 示範入口

用瀏覽器直接開啟 `site/index.htm`（不需要網路、伺服器或安裝任何東西）。遊戲從「開始遊戲」進入；方法與結果在 `site/about.htm`；所有文件的網頁版在 `site/docs/index.htm`。

## 資料夾

| 資料夾 | 內容 |
|---|---|
| `site/` | 網站（成果包原始檔，打包時複製成 `G05/`）；`site/docs/`、`site/repro/` 由 `build_site.py` 產生 |
| `R/` | R 蒙地卡羅模擬（base R；renv 管理環境）；結果在 `R/output/`、圖在 `R/figures/` |
| `python/` | Python 精確計算與交叉驗證（`forest_prob/`）、網站資料與文件轉檔（`build_site.py`）、打包（`make_package.py`）、pytest |
| `docs/` | 規劃、提案、資料說明、測試、AI 揭露、決策日誌等文件（Markdown） |
| `AIReview/` | AI 審查紀錄 |
| `.claude/skills/` | AI skill：sim-validation（模擬結果驗證） |

## 環境

- 作業系統：Windows 11（開發環境）；macOS／Linux 也可執行（路徑分隔改成 `/`）
- R 4.3.3（只用 base R；套件管理 renv 1.3.1）
- Python 3.10.1（pytest 8.3.4、markdown 3.7，版本固定在 `python/requirements.txt`）
- Node.js（選用，開發用 v22.14.0）：只有網頁冒煙測試需要；沒有 Node 時那幾項測試自動略過
- **不需要**網路、帳號、密碼、金鑰或任何外部 API，沒有費用

## 執行順序（完整重跑）

1. **R 模擬**：用 RStudio 開啟 `R/forest_probability.Rproj`（工作目錄自動是 `R/`），在 Console 執行 `renv::restore()`，再執行 `source("run_all.R")`。
   命令列：在 `R/` 資料夾執行 `Rscript run_all.R`。約 10 分鐘，結果寫到 `R/output/`、`R/figures/`，執行環境寫到 `R/output/session_info.txt`。
2. **Python 環境**（repo 根目錄，Windows PowerShell）：

   ```
   python -m venv .venv
   .venv\Scripts\activate
   python -m pip install -r python/requirements.txt
   ```

3. **交叉驗證**：`python python/cross_validate.py --level 1`（其他關改 `--level 2`～`--level 4`）；任何一項失敗就停止並回傳 1。
4. **網站資料與文件頁**：`python python/build_site.py`（先驗證四關，失敗就不產生網站資料）。
5. **測試**：`python -m pytest`（約 30–40 秒）。
6. **成果包**：`python python/make_package.py`（開發版）；交件時 `python python/make_package.py --release --version final-v1.0`。輸出在 `dist/`（不進 git）。

## 最小示例

| 輸入 | 預期輸出 | 容差 | 時間 |
|---|---|---|---|
| 第 1 關：3 洞、老師開 1 洞，R 模擬 N = 10,000（種子 115007） | 換洞贏的估計值 0.6601，理論 2/3 | \|估計 − 理論\| ≤ 4·SE（SE ≈ 0.0047） | 約 1 分半（第 1 關全部情境與涵蓋率） |
| 第 2 關：d = 365、k = 23，N = 10,000 | 估計值 0.5051，理論 ≈ 0.5073 | 同上 | 約 45 秒（含其他情境） |
| 第 3 關：n = 6，N = 10,000 | 平均 14.6468 罐，理論 14.7 | 同上（SE ≈ 0.062） | 約 3 分 40 秒（含其他情境） |
| 第 4 關：小偷 1%、響 1 次，R 讓 200,000 隻動物經過（11,681 次警報） | 估計值 0.1632，理論 19/118 ≈ 0.1610 | 同上（SE ≈ 0.0034，N 為警報次數） | 約 3 分鐘（含其他情境） |
| `python python/cross_validate.py --level 3` | 5/5 通過、涵蓋率 0.958 | SE = 0 的列要完全相等 | 1 秒內 |

同一種子重跑，`R/output/*.csv` 的 SHA-256 應與 [docs/data_notes.md](docs/data_notes.md) 第 4 節相同。網頁上的即時模擬用瀏覽器亂數，每次略有不同，不作為正式結果。

## 測試方法

- **pytest**（`python/tests/`）：Python 精確值與窮舉、交叉驗證與故意做壞的 fixtures、網站檔名／連結／編碼／無網路請求、沒有帳密與 email、文件轉檔的安全過濾、成果包 manifest 與 ZIP。
- **node 冒煙測試**（`python/tests/js/`）：用極簡的假 DOM 實際執行每一關的網頁程式（錯誤輸入、模擬、前後測、總結頁）。
- **R `stopifnot()`**：每關寫檔前檢查欄位、範圍、與理論值差距 ≤ 4·SE、同種子可重現、涵蓋率在 93.5%–96.5%。
- **交件模式**：`FPA_RELEASE=1 python -m pytest` 不允許任何缺檔（報告、簡報、影片都要到位）。
- 實際輸出見 [docs/test_report.md](docs/test_report.md)。

## 離線備援

網站是純 HTML＋CSS＋原生 JavaScript，雙擊 `index.htm` 就能用；R 結果事先寫進 `site/assets/js/results_data.js`，不需要讀取 csv 或連網。成果包內附程式與資料（`site/repro/`），沒有 GitHub 也能重現。

## 成果影片與附件

- 成果影片 MP4（`site/media/G05_Video.mp4`）檔案太大，**不放進 git**；交件時放進成果包，網頁可直接播放，manifest 列出 SHA-256。雲端連結只是補充。
- 書面報告、簡報、字幕與文字稿都放在 `site/report/`、`site/slides/`、`site/media/`，網頁使用本地端連結。

## 資料來源與授權

- 資料：全部由本組程式模擬產生（參數為教學用假設），見 [docs/data_notes.md](docs/data_notes.md)。不含個人資料；試用紀錄只放匿名彙整。
- 授權：程式 MIT（[LICENSE](LICENSE)）；文件、原創圖片與模擬資料 CC BY-NC 4.0（[docs/licenses.md](docs/licenses.md)）。

## 已知問題

- 角色與道具圖為本人以 ChatGPT 生成的正式 PNG（來源見 `docs/licenses.md`）；已縮為 512×512（背景圖寬 1600），30 張合計約 4.65 MB。
- 手機 375 px 版面尚未用實機測試（無頭瀏覽器最小寬度約 500 px）。
- 試用（3–5 人）、獨立重跑、vibe coding 尚未進行；相關紀錄在進行後才填寫。
- 第 3 關平均的 95% CI 使用常態近似；罐數分布右偏，但 N = 10,000 時涵蓋率實驗 0.958 支持這個近似。
- 第 4 關假設連續兩次警報互相獨立；警報器的敏感度、誤報率與小偷比例都是教學用假設。
