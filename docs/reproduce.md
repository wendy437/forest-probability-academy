# 重現說明

> 第 05 組「森林機率學院」：如何從程式重新產生網站上的所有數字與圖。成果包內已附上程式與資料（本頁連結都是本地檔案），GitHub repo 只是補充。

[[insert:version]]

## 1. 需要什麼

| 項目 | 版本 | 說明 |
|---|---|---|
| 作業系統 | Windows 11（開發環境） | macOS／Linux 也可以，指令中的路徑改成 `/` |
| R | 4.3.3 | 只用 base R；套件管理 renv 1.3.1（[renv.lock](../R/renv.lock)） |
| Python | 3.10.1 | pytest 8.3.4、markdown 3.7（[requirements.txt](../python/requirements.txt)） |
| Node.js | 任意近期版本（開發用 v22） | 只有網頁冒煙測試需要；沒有 Node 時那幾項測試會略過 |
| 網路、帳號、API | 不需要 | 網站與程式都可離線執行，沒有任何費用 |

## 2. 重跑步驟

1. **R 模擬**：用 RStudio 開啟 `R/forest_probability.Rproj`，在 Console 執行 `renv::restore()`，再執行 `source("run_all.R")`。
   命令列也可以：在 `R/` 資料夾執行 `Rscript run_all.R`。
2. **Python 環境**（repo 根目錄）：

   ```
   python -m venv .venv
   .venv\Scripts\activate
   python -m pip install -r python/requirements.txt
   ```

3. **交叉驗證**：`python python/cross_validate.py --level 1`（其他關改成 `--level 2`～`--level 4`）。
4. **產生網站資料與文件頁**：`python python/build_site.py`（任何一關交叉驗證失敗就停止）。
5. **測試**：`python -m pytest`。
6. **打包**：`python python/make_package.py`，產生 `dist/G05/`、`dist/G05_manifest.csv` 與 ZIP；交件版加 `--release --version final-v1.0`。上傳課程伺服器的是 `dist/G05/` 的內容（含版本資訊、ZIP 與 manifest）。

## 3. 預期結果與容差

| 步驟 | 預期 | 大約時間 |
|---|---|---|
| `run_all.R` | 每一關的 `stopifnot()` 全部通過；涵蓋率第 1 關 0.940、第 2 關 0.946、第 3 關 0.958、第 4 關 0.959 | 約 10 分鐘 |
| 重跑一致性 | 同一種子（115007）重跑，`R/output/*.csv` 的 SHA-256 和[資料說明](data_notes.md)記錄的一樣 | — |
| 交叉驗證 | 每一列 \|R 估計值 − Python 精確值\| ≤ 4·SE；SE = 0 的列完全相等 | 1 秒內 |
| pytest | 413 passed、1 skipped（略過的那一項只在缺少交件檔時才有東西可測） | 約 2 分鐘 |

**最小示例**：第 1 關三洞、老師開 1 洞，R 模擬 N = 10,000 次，換洞贏的估計值應在 2/3 ± 4·SE（約 0.648–0.686）之內；本組結果是 0.6601。

**確定性與不確定的步驟**：R 與 Python 的結果固定（種子 115007、Python `random.Random(20261217)`）；網頁上的即時模擬用瀏覽器亂數，每次略有不同，不作為正式結果。

## 4. 成果包內附的程式與資料

- 資料：[repro/data/](../R/output/)：R 各關結果 csv、涵蓋率、`session_info.txt`、交叉驗證結果 `cross_validation.csv`。欄位定義見[資料說明](data_notes.md)。
- 程式：[repro/code/](../R/)：R（`R/`）、Python（`python/`）與測試，資料夾結構和 repo 相同。
- 授權：程式 MIT（[LICENSE](../LICENSE)）；文件與原創圖片 CC BY-NC 4.0（[授權與引用](licenses.md)）。

## 5. 已知問題

- 網站的角色與道具圖是本人以 ChatGPT 生成的正式 PNG（2026-12-20 放入），與模擬數字無關；`R/tools/placeholder_images.R` 只是開發期間的暫代圖程式，預設不會覆蓋已存在的圖。

## 6. 補充：GitHub repo

完整版本歷史在 [GitHub repo](https://github.com/wendy437/forest-probability-academy)（補充，本地檔案已足以重現）。
