---
name: sim-validation
description: 檢查森林機率學院某一關的 R 模擬結果是否可信（欄位、範圍、與 Python 精確值交叉驗證、圖檔），遇到異常立即停止並回報。每完成一關 R 模擬後使用。
---

# 模擬結果驗證（sim-validation）

## 名稱與用途
檢查 R 蒙地卡羅模擬輸出的 csv 是否符合規格，並用 Python 獨立計算的精確值交叉驗證，避免「模擬看起來合理但其實有錯」的結果流進網站與報告。

## 使用時機
- 每完成或修改一關的 R 模擬（`R/levelX_*.R`）之後。
- 產生網站資料（`python/build_site.py`）之前。
- 交件前的總檢查。

## 輸入欄位
| 輸入 | 說明 |
|---|---|
| `level` | 關卡編號（1–4） |
| `csv_path` | R 輸出檔，例如 `R/output/level1_monty.csv` |
| csv 欄位 | `level, scenario, n, k, d, n_sim, estimate, se, ci_low, ci_high, theory, seed`（定義見 `docs/data_notes.md`） |
| 圖檔 | `R/figures/` 中該關的 png |

## 執行步驟
1. **欄位檢查**：欄位名稱與順序完全符合規格；無缺值；以 `level+scenario+n+k+d` 為鍵，不可重複。
2. **範圍檢查**：機率題 `estimate` 在 [0, 1]；`se ≥ 0`；`ci_low ≤ estimate ≤ ci_high`；`seed = 115007`；`n_sim > 0`。
3. **交叉驗證**：執行 `.venv/Scripts/python.exe python/cross_validate.py --level <level>`；若 `csv_path` 不是 `R/output/` 的正式檔（例如 fixtures），加上 `--csv <csv_path>`（此時不寫出比對檔）。
   - 一般列：|R 估計值 − Python 精確值| ≤ 4·SE。
   - SE = 0 的列（理論機率為 0 或 1）：要求完全相等。
   - 另外列出理論值是否落在 95% CI 內（僅供參考，約 5% 不包含屬正常）。
4. **圖檔檢查**：該關收斂圖與涵蓋率圖存在，檔名符合 `^[a-z0-9_]+\.png$`。
5. **輸出報告**：依下方格式產生 Markdown，貼到 `docs/skill_usage.md`。

## 輸出格式
```
## sim-validation 報告：第 <level> 關（<日期>）
- 輸入：<csv_path>（<列數> 列）
- 欄位檢查：通過／失敗（原因）
- 範圍檢查：通過／失敗（原因）
- 交叉驗證：<通過列數>/<總列數> 通過；失敗列：……
- 95% CI 包含理論值：<列數>/<總列數>（參考）
- 圖檔檢查：通過／失敗（原因）
- 結論：可以進入下一步／必須停止並修正
```

## 禁止事項
- **不宣告統計結論正確**：skill 只做檢查與提醒，最後由本人判斷。
- **遇到任何失敗立即停止**：不繼續產生網站資料、圖表或報告文字，不自行「修正」數字讓檢查通過。
- 不修改 R 輸出檔；不調整容差來讓檢查通過。

## 驗證方式與失敗處理
- skill 本身用 `python/tests/fixtures/` 中故意做壞的 csv 測試（缺欄、估計值 > 1、CI 上下顛倒、seed 不符、重複鍵），每種都必須回報失敗。
- 失敗時：列出失敗項目與原因 → 停止 → 請本人決定要修 R 程式、重跑，或記錄為已知限制。重要失敗寫入 `docs/debug_log.md`。

## 放置位置與啟用方法
- 位置：`.claude/skills/sim-validation/SKILL.md`（專案層級 skill，隨 repo 版本控制）。
- 所需腳本：`python/cross_validate.py`、`python/forest_prob/validate.py`（階段 2 建立）；範例：`python/tests/fixtures/`（階段 3 建立）。
- 啟用：在本 repo 開啟 Claude Code，輸入 `/sim-validation`，並說明要檢查的關卡與 csv 路徑。
