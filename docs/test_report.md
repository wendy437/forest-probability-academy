# 測試報告

> 依課程指引第 9 章格式：測試編號、輸入與預期、實際結果與證據、判定與處理。
> 2026-12-18 起組別改為 G05；下方「執行紀錄」是當時的實際輸出，保留原文（含 G07 檔名）。
> 預期值由定義、理論或獨立計算決定；不以 AI 自稱「通過」作為結果，每次都附實際執行輸出。

| 編號 | 輸入與預期 | 實際結果與證據 | 判定與處理 |
|---|---|---|---|
| T01 | 網站結構檢查（`test_site_files.py`）：必要頁面存在、檔名合規、UTF-8 與 viewport、img 有 alt、所有本地連結留在 site/ 內、複製到別處仍有效、無網路請求、首頁 8 區塊與評分表連結 | 11 項測試全部 PASSED（見下方 2026-12-17 執行輸出） | 通過 |
| T02 | 秘密資訊檢查（`test_no_secrets.py`）：無帳密或金鑰樣式、無 email、無 `.env` 等檔案 | 3 項測試全部 PASSED（同上） | 通過 |
| T03 | R 共用函式自我測試：`mc_summary()`、`make_result_row()`、`check_results()`、`coverage_check()`、`plot_convergence()`、`plot_coverage()` 能執行並輸出合理結果；n < 2、CI 顛倒、機率 > 1 時必須報錯 | 估計值 0.492（理論 0.5，在 95% CI 內）；三種錯誤輸入都被攔下；涵蓋率 0.935（只重複 200 次的冒煙測試，正式實驗在階段 2 用 1,000 次）；圖檔函式另在暫存資料夾試畫成功 | 通過 |
| T04 | 第 1 關 Python（`test_monty.py`，61 項）：已知答案 n=3→2/3、n=4,k=1→3/8、n=4,k=2→3/4、n=5,k=3→4/5、n=10,k=8→9/10；k=n−2 時換＋不換=1（n=3…20）；窮舉＝公式（n=3…7 所有合法 k）；換≥不換；異常值（n<3、k=0、k>n−2）→ValueError，非整數（含 True、"3"、3.0）→TypeError；模擬可重現且 N=20,000 時差距 <4·SE | 61 項全部 PASSED（見 2026-12-17 階段 2 執行輸出） | 通過 |
| T05 | 第 1 關 R 模擬（`R/run_all.R` → `level1_monty.R`）：8 列＝(n,k) 為 (3,1)(4,1)(4,2)(5,3) × 不換／換，N=10,000；`stopifnot` 檢查欄位、機率範圍、CI 順序、估計值與理論值差 ≤4·SE、同種子重跑相同；涵蓋率實驗 M=1,000、N=1,000 須在 93.5%–96.5% | 全部 `stopifnot` 通過；估計值與理論值差 0.48–1.44 個 SE；涵蓋率 0.940；兩張圖中文正常顯示（下方輸出） | 通過 |
| T06 | 交叉驗證（`test_cross_validation.py`，21 項）：一般＝真實 R 輸出全部通過；邊界＝SE=0 時 0.6667≠2/3 必須判失敗、恰在 4·SE 內通過、超過失敗；異常＝7 個故意做壞的 fixtures（缺欄、缺值、重複鍵、機率 1.2、CI 顛倒、seed 42、離理論 33 SE）都必須被擋下，命令列工具回傳碼 1 且欄位／範圍失敗時不寫出比對檔 | 21 項全部 PASSED；`cross_validate.py --level 1` 實際輸出 8/8 通過（見 `skill_usage.md` 案例 1） | 通過；開發中發現 1 個錯誤（D03），已修正 |
| T07 | 網站資料一致性（`test_build_site.py`，4 項）：`results_data.js` 的 csv SHA-256 與目前 R 輸出相同、每列數字一致、圖檔與 R 原圖逐位元組相同、種子 115007 | 4 項全部 PASSED | 通過 |
| T08 | 第 1 關網頁 JS 煙霧測試（`test_site_js.py` → node 執行 `python/tests/js/level1_smoke.js`，自製極簡假 DOM，不需安裝套件）：前測前看不到答案；錯誤輸入（空白、abc、-5、150、全形１２０）提示且不記錄；全形「５０％」可接受；R 表 8 列皆通過；模擬參數防呆（n=2、n=5 時 k=4、N=50、N=99999、n=4.5）；改 n 時 k 自動設為 n−2；n=5,k=3,N=50,000 換洞估計離 80% 在 4 SE 內；親手玩一局老師只開空洞；後測 80 判「很接近」；重開頁面前測不可改；summary 頁讀到前後測 | PASSED（node v22.14.0）；沒有 node 的電腦會自動略過 | 通過 |
| T09 | 手機版面（375 px）人工檢查 | 尚未進行：無頭 Edge 截圖的視窗最小寬度約 500 px（量得 innerWidth=504），不能代表 375 px 手機；截圖中發現並修正 `hidden` 屬性被 `display:flex` 蓋掉的問題（D04）。待本人用手機實測 | 待測 |
| T10 | 換行統一與可重現（2026-12-20）：加入 `.gitattributes`、R 改用 `write_lf_csv()` 後重跑 `run_all.R`；預期：csv 數字與 12/17 完全相同，檔案為 LF，git 裡的內容不變 | 去掉 CR 後與 12/17 的 csv 逐字相同（`diff` 無輸出）；`git ls-files --eol` 顯示 `w/lf`；`git diff` 只有 `session_info.txt` 的執行時間改變；兩張 R 圖位元組相同 | 通過；data_notes 的 SHA-256 更正為 LF 版本 |
| T11 | 交件檔案與本地連結（`test_site_files.py` 新增 7 項，教師 12/19 公告）：交件檔存在或列在 pending；MP4 有效（ftyp）；首頁直接連到每個交件檔；影片頁用 `<video>` 播放本地 MP4、有字幕軌與下載連結；每張首頁卡片有本地連結；MP4 被 `.gitignore` 排除；網站不再出現 G07；網站不再連到第 4 關 | 開發模式 6 項 PASSED、MP4 有效性 1 項 SKIPPED（影片尚未放入，交件模式會改成失敗） | 通過 |
| T12 | 交件模式負向檢查：`FPA_RELEASE=1` 時缺少報告、簡報、MP4、docs 頁面必須失敗 | 5 項 FAILED（必要頁面、連結、複製後連結、交件檔、MP4），符合預期；交件前補齊檔案後應全部通過 | 符合預期（測試有效） |
| T13 | 字幕轉檔與外部連結清單（`test_build_site.py` 新增 4 項）：srt → vtt 加標頭、時間逗號改句點、去掉 BOM 與 CR；空檔或沒有時間格式要報錯；`list_external_links.py` 只列出允許的網域 | 4 項 PASSED；實際執行 `list_external_links.py` 列出 1 個外部連結（GitHub repo） | 通過 |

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

### 2026-12-17 階段 2：R 第 1 關（在 `R/` 執行 `Rscript run_all.R`，約 1 分 34 秒）

```
開始執行： 2026-12-17 21:11:52
  level scenario n k  d n_sim estimate          se    ci_low   ci_high
1     1     stay 3 1 NA 10000   0.3399 0.004736750 0.3306160 0.3491840
2     1   switch 3 1 NA 10000   0.6601 0.004736750 0.6508160 0.6693840
3     1     stay 4 1 NA 10000   0.2563 0.004365894 0.2477428 0.2648572
4     1   switch 4 1 NA 10000   0.3706 0.004829655 0.3611339 0.3800661
5     1     stay 4 2 NA 10000   0.2521 0.004342184 0.2435893 0.2606107
6     1   switch 4 2 NA 10000   0.7479 0.004342184 0.7393893 0.7564107
7     1     stay 5 3 NA 10000   0.2042 0.004031158 0.1962989 0.2121011
8     1   switch 5 3 NA 10000   0.7958 0.004031158 0.7878989 0.8037011
     theory   seed
1 0.3333333 115007
2 0.6666667 115007
3 0.2500000 115007
4 0.3750000 115007
5 0.2500000 115007
6 0.7500000 115007
7 0.2000000 115007
8 0.8000000 115007
第 1 關涵蓋率： 0.94
全部完成： 2026-12-17 21:13:23
```

### 2026-12-17 階段 2：pytest（`python -m pytest -v`，102 項）

```
============================= test session starts =============================
platform win32 -- Python 3.10.1, pytest-8.3.4, pluggy-1.7.0 -- ~\OneDrive\文件\GitHub\forest-probability-academy\.venv\Scripts\python.exe
rootdir: ~\OneDrive\文件\GitHub\forest-probability-academy
configfile: pytest.ini
testpaths: python/tests
collecting ... collected 102 items

python/tests/test_build_site.py::test_results_js_exists PASSED           [  0%]
python/tests/test_build_site.py::test_results_match_r_csv[1] PASSED      [  1%]
python/tests/test_build_site.py::test_figures_copied_unchanged[1] PASSED [  2%]
python/tests/test_build_site.py::test_seed_recorded PASSED               [  3%]
python/tests/test_cross_validation.py::test_real_output_passes_all_checks[1] PASSED [  4%]
python/tests/test_cross_validation.py::test_real_output_ci_contains_estimate[1] PASSED [  5%]
python/tests/test_cross_validation.py::test_level1_has_pre_and_post_test_scenarios PASSED [  6%]
python/tests/test_cross_validation.py::test_good_fixture_passes PASSED   [  7%]
python/tests/test_cross_validation.py::test_se_zero_requires_exact_match PASSED [  8%]
python/tests/test_cross_validation.py::test_exactly_four_se_passes_and_beyond_fails PASSED [  9%]
python/tests/test_cross_validation.py::test_tolerance_is_four_se PASSED  [ 10%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_missing_column.csv-\u6b04\u4f4d\u4e0d\u7b26] PASSED [ 11%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_missing_value.csv-\u7f3a\u503c] PASSED [ 12%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_duplicate_key.csv-\u91cd\u8907\u9375] PASSED [ 13%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_estimate_over_1.csv-\u4e0d\u5728 [0, 1]] PASSED [ 14%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_ci_reversed.csv-ci_low \u2264 estimate \u2264 ci_high] PASSED [ 15%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_seed.csv-seed = 42] PASSED [ 16%]
python/tests/test_cross_validation.py::test_far_from_theory_fails_cross_validation PASSED [ 17%]
python/tests/test_cross_validation.py::test_missing_file_raises PASSED   [ 18%]
python/tests/test_cross_validation.py::test_unknown_scenario_raises PASSED [ 19%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_missing_column.csv] PASSED [ 20%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_estimate_over_1.csv] PASSED [ 21%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_far_from_theory.csv] PASSED [ 22%]
python/tests/test_cross_validation.py::test_cli_missing_figures_fails PASSED [ 23%]
python/tests/test_cross_validation.py::test_cross_validation_output_file PASSED [ 24%]
python/tests/test_monty.py::test_known_values[3-1-stay0-switch0] PASSED  [ 25%]
python/tests/test_monty.py::test_known_values[4-1-stay1-switch1] PASSED  [ 26%]
python/tests/test_monty.py::test_known_values[4-2-stay2-switch2] PASSED  [ 27%]
python/tests/test_monty.py::test_known_values[5-3-stay3-switch3] PASSED  [ 28%]
python/tests/test_monty.py::test_known_values[10-8-stay4-switch4] PASSED [ 29%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[3] PASSED [ 30%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[4] PASSED [ 31%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[5] PASSED [ 32%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[6] PASSED [ 33%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[7] PASSED [ 34%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[8] PASSED [ 35%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[9] PASSED [ 36%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[10] PASSED [ 37%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[11] PASSED [ 38%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[12] PASSED [ 39%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[13] PASSED [ 40%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[14] PASSED [ 41%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[15] PASSED [ 42%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[16] PASSED [ 43%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[17] PASSED [ 44%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[18] PASSED [ 45%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[19] PASSED [ 46%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[20] PASSED [ 47%]
python/tests/test_monty.py::test_enumeration_matches_formula[3-1] PASSED [ 48%]
python/tests/test_monty.py::test_enumeration_matches_formula[4-1] PASSED [ 49%]
python/tests/test_monty.py::test_enumeration_matches_formula[4-2] PASSED [ 50%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-1] PASSED [ 50%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-2] PASSED [ 51%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-3] PASSED [ 52%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-1] PASSED [ 53%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-2] PASSED [ 54%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-3] PASSED [ 55%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-4] PASSED [ 56%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-1] PASSED [ 57%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-2] PASSED [ 58%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-3] PASSED [ 59%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-4] PASSED [ 60%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-5] PASSED [ 61%]
python/tests/test_monty.py::test_smallest_valid_case PASSED              [ 62%]
python/tests/test_monty.py::test_switch_always_at_least_stay PASSED      [ 63%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[2-1] PASSED [ 64%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[1-1] PASSED [ 65%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[0-1] PASSED [ 66%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[-3-1] PASSED [ 67%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[3-0] PASSED [ 68%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[3-2] PASSED [ 69%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[5-4] PASSED [ 70%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[5--1] PASSED [ 71%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3.0-1] PASSED [ 72%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3-1] PASSED [ 73%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3-1.5] PASSED [ 74%]
python/tests/test_monty.py::test_non_integer_raises_type_error[True-1] PASSED [ 75%]
python/tests/test_monty.py::test_non_integer_raises_type_error[None-1] PASSED [ 76%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[0] PASSED    [ 77%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[-10] PASSED  [ 78%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[2.5] PASSED  [ 79%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[True] PASSED [ 80%]
python/tests/test_monty.py::test_simulation_reproducible PASSED          [ 81%]
python/tests/test_monty.py::test_simulation_close_to_theory[3-1] PASSED  [ 82%]
python/tests/test_monty.py::test_simulation_close_to_theory[4-1] PASSED  [ 83%]
python/tests/test_monty.py::test_simulation_close_to_theory[5-3] PASSED  [ 84%]
python/tests/test_no_secrets.py::test_no_forbidden_files PASSED          [ 85%]
python/tests/test_no_secrets.py::test_no_secret_patterns PASSED          [ 86%]
python/tests/test_no_secrets.py::test_no_email_addresses PASSED          [ 87%]
python/tests/test_site_files.py::test_required_pages_exist PASSED        [ 88%]
python/tests/test_site_files.py::test_index_is_lowercase PASSED          [ 89%]
python/tests/test_site_files.py::test_file_and_folder_names PASSED       [ 90%]
python/tests/test_site_files.py::test_page_encoding_and_meta[game.htm] PASSED [ 91%]
python/tests/test_site_files.py::test_page_encoding_and_meta[index.htm] PASSED [ 92%]
python/tests/test_site_files.py::test_page_encoding_and_meta[level1_monty.htm] PASSED [ 93%]
python/tests/test_site_files.py::test_page_encoding_and_meta[media/G07_Video_Link.htm] PASSED [ 94%]
python/tests/test_site_files.py::test_page_encoding_and_meta[summary.htm] PASSED [ 95%]
python/tests/test_site_files.py::test_all_refs_stay_inside_site PASSED   [ 96%]
python/tests/test_site_files.py::test_site_works_when_copied_alone PASSED [ 97%]
python/tests/test_site_files.py::test_no_network_or_cookie_in_scripts PASSED [ 98%]
python/tests/test_site_files.py::test_home_has_eight_cards_and_rubric_link PASSED [ 99%]
python/tests/test_site_js.py::test_level_page_js[level1_smoke.js] PASSED [100%]

============================= 102 passed in 3.35s =============================
```

### 2026-12-20 組別與本地連結調整：pytest（`python -m pytest -v`，115 項）

```
============================= test session starts =============================
platform win32 -- Python 3.10.1, pytest-8.3.4, pluggy-1.7.0 -- ~\OneDrive\文件\GitHub\forest-probability-academy\.venv\Scripts\python.exe
rootdir: ~\OneDrive\文件\GitHub\forest-probability-academy
configfile: pytest.ini
testpaths: python/tests
collecting ... collected 115 items

python/tests/test_build_site.py::test_results_js_exists PASSED           [  0%]
python/tests/test_build_site.py::test_results_match_r_csv[1] PASSED      [  1%]
python/tests/test_build_site.py::test_figures_copied_unchanged[1] PASSED [  2%]
python/tests/test_build_site.py::test_seed_recorded PASSED               [  3%]
python/tests/test_build_site.py::test_srt_to_vtt_converts_times_and_header PASSED [  4%]
python/tests/test_build_site.py::test_srt_to_vtt_rejects_bad_input[] PASSED [  5%]
python/tests/test_build_site.py::test_srt_to_vtt_rejects_bad_input[   \n] PASSED [  6%]
python/tests/test_build_site.py::test_srt_to_vtt_rejects_bad_input[\u53ea\u6709\u6587\u5b57\u6c92\u6709\u6642\u9593] PASSED [  6%]
python/tests/test_build_site.py::test_list_external_links_finds_github_only_as_listed PASSED [  7%]
python/tests/test_cross_validation.py::test_real_output_passes_all_checks[1] PASSED [  8%]
python/tests/test_cross_validation.py::test_real_output_ci_contains_estimate[1] PASSED [  9%]
python/tests/test_cross_validation.py::test_level1_has_pre_and_post_test_scenarios PASSED [ 10%]
python/tests/test_cross_validation.py::test_good_fixture_passes PASSED   [ 11%]
python/tests/test_cross_validation.py::test_se_zero_requires_exact_match PASSED [ 12%]
python/tests/test_cross_validation.py::test_exactly_four_se_passes_and_beyond_fails PASSED [ 13%]
python/tests/test_cross_validation.py::test_tolerance_is_four_se PASSED  [ 13%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_missing_column.csv-\u6b04\u4f4d\u4e0d\u7b26] PASSED [ 14%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_missing_value.csv-\u7f3a\u503c] PASSED [ 15%]
python/tests/test_cross_validation.py::test_bad_columns_detected[bad_duplicate_key.csv-\u91cd\u8907\u9375] PASSED [ 16%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_estimate_over_1.csv-\u4e0d\u5728 [0, 1]] PASSED [ 17%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_ci_reversed.csv-ci_low \u2264 estimate \u2264 ci_high] PASSED [ 18%]
python/tests/test_cross_validation.py::test_bad_ranges_detected[bad_seed.csv-seed = 42] PASSED [ 19%]
python/tests/test_cross_validation.py::test_far_from_theory_fails_cross_validation PASSED [ 20%]
python/tests/test_cross_validation.py::test_missing_file_raises PASSED   [ 20%]
python/tests/test_cross_validation.py::test_unknown_scenario_raises PASSED [ 21%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_missing_column.csv] PASSED [ 22%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_estimate_over_1.csv] PASSED [ 23%]
python/tests/test_cross_validation.py::test_cli_stops_with_exit_code_1[bad_far_from_theory.csv] PASSED [ 24%]
python/tests/test_cross_validation.py::test_cli_missing_figures_fails PASSED [ 25%]
python/tests/test_cross_validation.py::test_cross_validation_output_file PASSED [ 26%]
python/tests/test_monty.py::test_known_values[3-1-stay0-switch0] PASSED  [ 26%]
python/tests/test_monty.py::test_known_values[4-1-stay1-switch1] PASSED  [ 27%]
python/tests/test_monty.py::test_known_values[4-2-stay2-switch2] PASSED  [ 28%]
python/tests/test_monty.py::test_known_values[5-3-stay3-switch3] PASSED  [ 29%]
python/tests/test_monty.py::test_known_values[10-8-stay4-switch4] PASSED [ 30%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[3] PASSED [ 31%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[4] PASSED [ 32%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[5] PASSED [ 33%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[6] PASSED [ 33%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[7] PASSED [ 34%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[8] PASSED [ 35%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[9] PASSED [ 36%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[10] PASSED [ 37%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[11] PASSED [ 38%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[12] PASSED [ 39%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[13] PASSED [ 40%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[14] PASSED [ 40%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[15] PASSED [ 41%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[16] PASSED [ 42%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[17] PASSED [ 43%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[18] PASSED [ 44%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[19] PASSED [ 45%]
python/tests/test_monty.py::test_open_until_one_left_sums_to_one[20] PASSED [ 46%]
python/tests/test_monty.py::test_enumeration_matches_formula[3-1] PASSED [ 46%]
python/tests/test_monty.py::test_enumeration_matches_formula[4-1] PASSED [ 47%]
python/tests/test_monty.py::test_enumeration_matches_formula[4-2] PASSED [ 48%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-1] PASSED [ 49%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-2] PASSED [ 50%]
python/tests/test_monty.py::test_enumeration_matches_formula[5-3] PASSED [ 51%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-1] PASSED [ 52%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-2] PASSED [ 53%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-3] PASSED [ 53%]
python/tests/test_monty.py::test_enumeration_matches_formula[6-4] PASSED [ 54%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-1] PASSED [ 55%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-2] PASSED [ 56%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-3] PASSED [ 57%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-4] PASSED [ 58%]
python/tests/test_monty.py::test_enumeration_matches_formula[7-5] PASSED [ 59%]
python/tests/test_monty.py::test_smallest_valid_case PASSED              [ 60%]
python/tests/test_monty.py::test_switch_always_at_least_stay PASSED      [ 60%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[2-1] PASSED [ 61%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[1-1] PASSED [ 62%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[0-1] PASSED [ 63%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[-3-1] PASSED [ 64%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[3-0] PASSED [ 65%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[3-2] PASSED [ 66%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[5-4] PASSED [ 66%]
python/tests/test_monty.py::test_invalid_values_raise_value_error[5--1] PASSED [ 67%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3.0-1] PASSED [ 68%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3-1] PASSED [ 69%]
python/tests/test_monty.py::test_non_integer_raises_type_error[3-1.5] PASSED [ 70%]
python/tests/test_monty.py::test_non_integer_raises_type_error[True-1] PASSED [ 71%]
python/tests/test_monty.py::test_non_integer_raises_type_error[None-1] PASSED [ 72%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[0] PASSED    [ 73%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[-10] PASSED  [ 73%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[2.5] PASSED  [ 74%]
python/tests/test_monty.py::test_simulate_rejects_bad_n_sim[True] PASSED [ 75%]
python/tests/test_monty.py::test_simulation_reproducible PASSED          [ 76%]
python/tests/test_monty.py::test_simulation_close_to_theory[3-1] PASSED  [ 77%]
python/tests/test_monty.py::test_simulation_close_to_theory[4-1] PASSED  [ 78%]
python/tests/test_monty.py::test_simulation_close_to_theory[5-3] PASSED  [ 79%]
python/tests/test_no_secrets.py::test_no_forbidden_files PASSED          [ 80%]
python/tests/test_no_secrets.py::test_no_secret_patterns PASSED          [ 80%]
python/tests/test_no_secrets.py::test_no_email_addresses PASSED          [ 81%]
python/tests/test_site_files.py::test_required_pages_exist PASSED        [ 82%]
python/tests/test_site_files.py::test_index_is_lowercase PASSED          [ 83%]
python/tests/test_site_files.py::test_file_and_folder_names PASSED       [ 84%]
python/tests/test_site_files.py::test_page_encoding_and_meta[game.htm] PASSED [ 85%]
python/tests/test_site_files.py::test_page_encoding_and_meta[index.htm] PASSED [ 86%]
python/tests/test_site_files.py::test_page_encoding_and_meta[level1_monty.htm] PASSED [ 86%]
python/tests/test_site_files.py::test_page_encoding_and_meta[media/G05_Video_Link.htm] PASSED [ 87%]
python/tests/test_site_files.py::test_page_encoding_and_meta[summary.htm] PASSED [ 88%]
python/tests/test_site_files.py::test_all_refs_stay_inside_site PASSED   [ 89%]
python/tests/test_site_files.py::test_site_works_when_copied_alone PASSED [ 90%]
python/tests/test_site_files.py::test_no_network_or_cookie_in_scripts PASSED [ 91%]
python/tests/test_site_files.py::test_home_has_eight_cards_and_rubric_link PASSED [ 92%]
python/tests/test_site_files.py::test_deliverables_exist_or_pending PASSED [ 93%]
python/tests/test_site_files.py::test_video_file_is_valid_mp4_when_present SKIPPED [ 93%]
python/tests/test_site_files.py::test_home_links_every_deliverable_locally PASSED [ 94%]
python/tests/test_site_files.py::test_video_page_plays_local_mp4 PASSED  [ 95%]
python/tests/test_site_files.py::test_each_home_card_has_local_link PASSED [ 96%]
python/tests/test_site_files.py::test_mp4_is_not_tracked_by_git PASSED   [ 97%]
python/tests/test_site_files.py::test_no_old_group_id_in_site PASSED     [ 98%]
python/tests/test_site_files.py::test_level4_removed PASSED              [ 99%]
python/tests/test_site_js.py::test_level_page_js[level1_smoke.js] PASSED [100%]

=========================== short test summary info ===========================
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
======================= 114 passed, 1 skipped in 3.62s ========================
```

### 2026-12-20 交件模式（`FPA_RELEASE=1 python -m pytest python/tests/test_site_files.py`）

```
FAILED python/tests/test_site_files.py::test_required_pages_exist - Assertion...
FAILED python/tests/test_site_files.py::test_all_refs_stay_inside_site - Asse...
FAILED python/tests/test_site_files.py::test_site_works_when_copied_alone - A...
FAILED python/tests/test_site_files.py::test_deliverables_exist_or_pending - ...
FAILED python/tests/test_site_files.py::test_video_file_is_valid_mp4_when_present
5 failed, 15 passed in 1.18s
```

說明：交件檔與 docs 頁面尚未產生，失敗是預期結果（T12）。

說明：T01 的連結檢查在開發期間允許 `python/tests/pending_links.txt` 列出的 21 個尚未產生的頁面；交件時以 `FPA_RELEASE=1` 執行，不允許任何缺檔。
