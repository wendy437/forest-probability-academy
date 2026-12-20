# 測試用 csv（fixtures）

這些檔案模仿 `R/output/level1_monty.csv` 的格式，給 `test_cross_validation.py`
與 sim-validation skill 的異常案例使用。除了 `good_level1.csv`，**每個檔案都是故意做壞的**，
檢查程式必須回報失敗並停止。

| 檔案 | 故意做壞的地方 | 應該被哪一步擋下 |
|---|---|---|
| `good_level1.csv` | 無（取自真實輸出的前兩列） | 全部通過 |
| `bad_missing_column.csv` | 少了 `se` 欄 | 欄位檢查 |
| `bad_missing_value.csv` | `estimate` 是 NA | 欄位檢查（缺值） |
| `bad_duplicate_key.csv` | 同一列出現兩次 | 欄位檢查（重複鍵） |
| `bad_estimate_over_1.csv` | 機率估計值 1.2 | 範圍檢查 |
| `bad_ci_reversed.csv` | ci_low 與 ci_high 對調 | 範圍檢查 |
| `bad_seed.csv` | seed = 42 | 範圍檢查 |
| `bad_far_from_theory.csv` | 換洞估計 0.5（理論 2/3），差 33 個 SE | 交叉驗證 |
| `bad_level2_se0_mismatch.csv` | 第 2 關：SE = 0 但 k > d 的估計值是 0.9998（應為 1）、k = 23 的估計值是 0（應約 0.507）；k = 1 那列是正確的 | 交叉驗證（SE = 0 要求完全相等） |
