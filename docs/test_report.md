# 測試報告

> 依課程指引第 9 章格式：測試編號、輸入與預期、實際結果與證據、判定與處理。
> 預期值由定義、理論或獨立計算決定；不以 AI 自稱「通過」作為結果，每次都附實際執行輸出。

| 編號 | 輸入與預期 | 實際結果與證據 | 判定與處理 |
|---|---|---|---|
| T01 | 網站結構檢查（`test_site_files.py`）：必要頁面存在、檔名合規、UTF-8 與 viewport、img 有 alt、所有本地連結留在 site/ 內、複製到別處仍有效、無網路請求、首頁 8 區塊與評分表連結 | 11 項測試全部 PASSED（見下方 2026-12-17 執行輸出） | 通過 |
| T02 | 秘密資訊檢查（`test_no_secrets.py`）：無帳密或金鑰樣式、無 email、無 `.env` 等檔案 | 3 項測試全部 PASSED（同上） | 通過 |
| T03 | R 共用函式自我測試：`mc_summary()`、`make_result_row()`、`check_results()`、`coverage_check()`、`plot_convergence()`、`plot_coverage()` 能執行並輸出合理結果；n < 2、CI 顛倒、機率 > 1 時必須報錯 | 估計值 0.492（理論 0.5，在 95% CI 內）；三種錯誤輸入都被攔下；涵蓋率 0.935（只重複 200 次的冒煙測試，正式實驗在階段 2 用 1,000 次）；圖檔函式另在暫存資料夾試畫成功 | 通過 |

## 執行紀錄

### 2026-12-17 階段 1：pytest（`python -m pytest -v`）

```
============================= test session starts =============================
platform win32 -- Python 3.10.1, pytest-8.3.4, pluggy-1.7.0 -- ~\OneDrive\文件\GitHub\forest-probability-academy\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: ~\OneDrive\文件\GitHub\forest-probability-academy
configfile: pytest.ini
testpaths: python/tests
collecting ... collected 14 items

python/tests/test_no_secrets.py::test_no_forbidden_files PASSED          [  7%]
python/tests/test_no_secrets.py::test_no_secret_patterns PASSED          [ 14%]
python/tests/test_no_secrets.py::test_no_email_addresses PASSED          [ 21%]
python/tests/test_site_files.py::test_required_pages_exist PASSED        [ 28%]
python/tests/test_site_files.py::test_index_is_lowercase PASSED          [ 35%]
python/tests/test_site_files.py::test_file_and_folder_names PASSED       [ 42%]
python/tests/test_site_files.py::test_page_encoding_and_meta[game.htm] PASSED [ 50%]
python/tests/test_site_files.py::test_page_encoding_and_meta[index.htm] PASSED [ 57%]
python/tests/test_site_files.py::test_page_encoding_and_meta[media/G07_Video_Link.htm] PASSED [ 64%]
python/tests/test_site_files.py::test_page_encoding_and_meta[summary.htm] PASSED [ 71%]
python/tests/test_site_files.py::test_all_refs_stay_inside_site PASSED   [ 78%]
python/tests/test_site_files.py::test_site_works_when_copied_alone PASSED [ 85%]
python/tests/test_site_files.py::test_no_network_or_cookie_in_scripts PASSED [ 92%]
python/tests/test_site_files.py::test_home_has_eight_cards_and_rubric_link PASSED [100%]

============================= 14 passed in 0.85s ==============================
```

### 2026-12-17 階段 1：R 共用函式自我測試（在 `R/` 執行）

```
level scenario  n  k  d n_sim estimate         se    ci_low   ci_high theory
1     0 selftest NA NA NA   500    0.492 0.02235782 0.4481787 0.5358213    0.5
    seed
1 115007
mean-type estimate: 0.9888  se: 0.0437 
coverage (200 reps, smoke test): 0.935 
n < 2 error caught: TRUE 
bad CI caught: TRUE 
estimate > 1 caught: TRUE
```

說明：T01 的連結檢查在開發期間允許 `python/tests/pending_links.txt` 列出的 21 個尚未產生的頁面；交件時以 `FPA_RELEASE=1` 執行，不允許任何缺檔。
