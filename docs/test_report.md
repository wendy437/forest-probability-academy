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
| T09 | 手機版面（375 px）人工檢查 | 尚未進行：無頭 Edge 截圖的視窗最小寬度約 500 px（量得 innerWidth=504），不能代表 375 px 手機；截圖中發現並修正 `hidden` 屬性被 `display:flex` 蓋掉的問題（D04）。待本人用手機實測。**2026-12-23**：本人上傳後用手機從首頁玩到總結頁，四關都能玩完，拉桿用手指拖得動，版面沒有跑掉 | 通過（本人實機試玩） |
| T10 | 換行統一與可重現（2026-12-20）：加入 `.gitattributes`、R 改用 `write_lf_csv()` 後重跑 `run_all.R`；預期：csv 數字與 12/17 完全相同，檔案為 LF，git 裡的內容不變 | 去掉 CR 後與 12/17 的 csv 逐字相同（`diff` 無輸出）；`git ls-files --eol` 顯示 `w/lf`；`git diff` 只有 `session_info.txt` 的執行時間改變；兩張 R 圖位元組相同 | 通過；data_notes 的 SHA-256 更正為 LF 版本 |
| T11 | 交件檔案與本地連結（`test_site_files.py` 新增 7 項，教師 12/19 公告）：交件檔存在或列在 pending；MP4 有效（ftyp）；首頁直接連到每個交件檔；影片頁用 `<video>` 播放本地 MP4、有字幕軌與下載連結；每張首頁卡片有本地連結；MP4 被 `.gitignore` 排除；網站不再出現 G07；網站不再連到第 4 關 | 開發模式 6 項 PASSED、MP4 有效性 1 項 SKIPPED（影片尚未放入，交件模式會改成失敗） | 通過 |
| T12 | 交件模式負向檢查：`FPA_RELEASE=1` 時缺少報告、簡報、MP4、docs 頁面必須失敗 | 5 項 FAILED（必要頁面、連結、複製後連結、交件檔、MP4），符合預期；交件前補齊檔案後應全部通過 | 符合預期（測試有效） |
| T13 | 字幕轉檔與外部連結清單（`test_build_site.py` 新增 4 項）：srt → vtt 加標頭、時間逗號改句點、去掉 BOM 與 CR；空檔或沒有時間格式要報錯；`list_external_links.py` 只列出允許的網域 | 4 項 PASSED；實際執行 `list_external_links.py` 列出 1 個外部連結（GitHub repo） | 通過 |
| T14 | 第 2 關 Python（`test_birthday.py`，43 項）：已知答案 d=365 時 k=22→0.4757、k=23→0.5073；k* 對 d=2、7、12、100、365 分別為 2、4、5、13、23；邊界 k≤1→0、k>d→1、k=d 不等於 1；窮舉＝公式；異常輸入；模擬誤差 <4·SE 且可重現 | 43 項全部 PASSED | 通過 |
| T15 | 第 2 關 R 模擬（`level2_birthday.R`）：9 個情境 N=10,000；`stopifnot` 檢查範圍、4·SE、邊界列估計值剛好 0／1 且 SE=0、同種子重跑相同；涵蓋率 d=365、k=23；機率曲線 k=1…60 每點 N=2,000 都在 4·SE 內 | 全部通過；涵蓋率 0.946；約 44 秒 | 通過 |
| T16 | 第 2 關交叉驗證與 skill 案例 2、3（`test_cross_validation.py` 新增 4 項）：邊界列完全相等；SE=0 卻不相等的壞檔要失敗；`--csv` 檢查 fixtures 不寫出比對檔；圖檔與涵蓋率在 `--csv` 模式標示「不適用」 | `cross_validate.py --level 2`：9/9 通過；三個壞檔都回報失敗（見 `skill_usage.md`） | 通過；開發中發現 D05，已修正 |
| T17 | 第 2 關網頁（node `level2_smoke.js`）：錯誤輸入（空白、abc、0、22.5、1001）提示且不記錄；全形「１８３」可接受、誤差 7.96 倍；R 表 9 列都通過、涵蓋率 94.6%；模擬防呆 5 種；d=365、k=23、N=50,000 估計值離 50.73% 在 4·SE 內；邊界 k=1→0%、d=7,k=8→100% 並提示鴿籠原理；d=100 時 k*=13；親手辦派對撞生日後停止；後測 14 判「很接近」；重開頁面答案保留；summary 讀到紀錄 | PASSED | 通過 |
| T18 | 第 3 關 Python（`test_coupon.py`，61 項）：n=6→147/10、n=10→7381/252；H_n；變異數 n=6≈38.99；邊界 n=1；罐數比種類少時機率 0；排容原理＝n·H_n（n=1…15、20、30）；窮舉 n^t 種序列＝排容分布；P(T=t) 加權和＝E[T]；n=6 中位數 13；異常輸入；模擬誤差 <4·SE | 61 項全部 PASSED | 通過 |
| T19 | 第 3 關 R 模擬（`level3_coupon.R`）：n=1、2、6、10、20 各 N=10,000；`stopifnot` 檢查 4·SE、n=1 剛好 1 罐且 SE=0、最少 n 罐、同種子重跑相同；涵蓋率 n=6；分布圖理論機率總和為 1 | 全部通過；涵蓋率 0.958；約 3 分 40 秒；圖 3-1～3-3 人工檢視正常 | 通過 |
| T20 | 第 3 關交叉驗證（新增 3 項）：n=1 邊界列完全相等；平均題不受 [0,1] 限制；把 n=6 平均改成 16 罐（CI 一起平移）必須只有該列失敗 | `cross_validate.py --level 3`：5/5 通過；3 項 PASSED | 通過 |
| T21 | 第 3 關網頁與總結頁（node `level3_smoke.js`）：收集冊初始全灰；錯誤輸入提示；全形小數「７．５」可接受、誤差 1.96 倍；R 表 5 列、涵蓋率 95.8%；模擬防呆 5 種；n=6、N=20,000 平均離 14.7 在 4·SE 內並顯示中位數；n=1 每次 1 罐；一直買到集滿後 6 張都亮；後測 28 判「很接近」；總結頁三關比較圖依前測誤差排序、每關一條常見直覺答案對照線（7.96、2.45、1.33 倍） | PASSED | 通過 |
| T22 | 方法與結果頁（node `about_smoke.js`）：三關表格列數 8、9、5，全部通過；顯示 csv SHA-256；涵蓋率 94.0%、94.6%、95.8% 都在合理範圍 | PASSED | 通過 |
| T23 | 文件轉網頁（`test_docs_build.py`，33 項）：過濾器刪除 script、onclick、javascript:、iframe、onerror、非 text-align 的 style、註解、form；保留表格與程式碼；連結改寫（.md→.htm、已複製的程式改本地路徑、其餘連 GitHub、mailto 與 repo 外路徑刪除、非允許外部網址改純文字）；28 份文件與總覽都產生；todo_for_me 不轉成網頁；沒有殘留 script 或插入記號；對話紀錄無 email 與本機路徑；重現頁有版本欄位與本地連結；複本與原檔相同；對話匯出的 --since／--until、去識別化、自動摘要訊息 | 33 項 PASSED | 通過；開發中發現 D06，已修正 |
| T24 | 成果包（`test_package.py`，11 項）：ZIP 檔名與根目錄（G05/、G05_manifest.csv）；manifest 欄位依指引；site 每個檔案都列出且有 SHA-256；受限項目有理由與位置；版本只寫進成果包；竄改 ZIP 與多出檔案會被抓到；交件版缺檔、未 commit、未指定版本要停止；有 MP4 與雲端連結時寫入備註；雲端連結只接受 drive.google.com | 11 項 PASSED；實際執行 `make_package.py`：144 個檔案、受限 2 列、ZIP 0.64 MB，解壓核對全部相符 | 通過 |
| T25 | 完整重跑（`run_all.R`，2026-12-20 19:48–19:53）：三關一起重跑，csv 必須與重跑前相同 | 7 個 csv 的 SHA-256 完全相同，圖檔無變動；涵蓋率 0.940、0.946、0.958；`renv::snapshot()`：lockfile 已是最新 | 通過 |
| T26 | 交件模式負向檢查（2026-12-20 晚上重做）：`FPA_RELEASE=1` | 4 項 FAILED（連結、複製後連結、交件檔、MP4），都是報告、簡報、影片、字幕尚未放入；docs 頁面已產生，所以「必要頁面」改為通過 | 符合預期 |
| T27 | 全部 pytest（2026-12-20 整合完成後） | 345 passed、1 skipped（影片尚未放入） | 通過 |
| T28 | 第 4 關 Python（`test_bayes.py`，54 項）：1% → 19/118、10% → 19/28、連響兩次 → 361/460；自然頻率表（每 10,000 隻：100 隻小偷 95 響、9,900 隻 495 誤響）；公式＝逐格數隻數（6 種比例 × 1–3 次）；邊界（沒有小偷 → 0、完美警報器 → 1、全部是小偷 → 1、無用警報器 → 等於事前比例）；異常（機率超出 [0,1]、不是分數、警報永遠不響、m 不是正整數、未知情境、模擬次數不合法）；模擬誤差與可重現 | 54 passed | 通過 |
| T29 | 第 4 關 R（`level4_bayes.R`，`stopifnot()`）：5 個情境各 200,000 隻動物；邊界列估計值剛好 0 與 1；與理論值差距 ≤ 4·SE；涵蓋率在 93.5%–96.5% | 全部通過；涵蓋率 0.959（`9aca19d`，單關約 3 分 8 秒） | 通過 |
| T30 | 第 4 關交叉驗證：`cross_validate.py --level 4`；新增 2 項測試：邊界列（沒有小偷、完美警報器）完全相等；把 two_alarms_p01 的 k 改成 1 必須報錯 | 5/5 通過；2 項 PASSED | 通過 |
| T31 | 第 4 關網頁（node `level4_smoke.js`）：錯誤輸入 5 種提示且不記錄；全形「９５％」可接受、誤差 5.90 倍（高估）；R 表 5 列含 19/118、19/28、361/460，涵蓋率 95.9%；固定亂數測「讓 1 隻經過」四種結果（抓到、誤報、沒響、溜走）與 2×2 表；模擬防呆 7 種；p = 1%、N = 200,000 估計值在 4·SE 內；連響 2 次理論 78.5%；邊界（0、1、警報永遠不響）；後測 60 判「很接近」；重開頁答案保留；總結頁有四關、第 4 關排第一。另外 `level3_smoke.js`、`about_smoke.js` 改為四關的計數，`test_level4_present` 取代 `test_level4_removed` | 5 個冒煙測試 PASSED；`test_level4_present` PASSED | 通過 |
| T32 | 完整重跑（`run_all.R`，2026-12-20 20:29:30–20:39:30）：四關一起重跑，csv 必須與重跑前相同 | 9 個 csv 的 SHA-256 完全相同，圖檔無變動；涵蓋率 0.940、0.946、0.958、0.959 | 通過 |
| T33 | 全部 pytest（2026-12-20 第 4 關加回後） | 407 passed、1 skipped（影片尚未放入） | 通過 |
| T34 | 正式角色圖放入後：30 張 PNG 格式與引用（新增 `test_old_svg_placeholders_deleted`、`test_every_character_image_is_used`）；首頁與四關無頭 Edge 截圖人工檢視 | 30 張都是有效 PNG、每張都有網頁引用（`blackboard` 原本未被引用，改為解釋段落標題圖示後通過）；截圖中圖都正常顯示、透明背景正確 | 通過 |
| T35 | 全部 pytest（2026-12-20 正式角色圖放入後） | 409 passed、1 skipped（影片尚未放入）；交件模式 4 failed、84 passed（皆為交件檔尚未放入） | 通過 |
| T36 | 成果包（正式角色圖放入後） | 155 個檔案、受限 2 列、ZIP 23.00 MB（原 0.78 MB，增加的是圖檔），解壓核對 SHA-256 全部相符 | 通過 |
| T37 | 縮圖後的圖檔檢查：30 張尺寸與透明通道；首頁與第 3 關截圖人工檢視 | 29 張 512×512（`title_banner` 裁邊後 512×179）、`bg_forest` 1600×900，全部色彩型態 6（含透明通道）；合計 4.65 MB；畫質正常，首頁上方留白消失 | 通過 |
| T38 | 全部 pytest（縮圖後） | 409 passed、1 skipped（影片尚未放入）；交件模式 4 failed、84 passed（皆為交件檔尚未放入） | 通過 |
| T39 | 成果包（縮圖後） | 155 個檔案、受限 2 列、ZIP 5.31 MB，解壓核對 SHA-256 全部相符 | 通過 |
| T40 | vibe coding 第 1 輪（第 1 關）：`level1_smoke.js` 新流程（故事一次一句、拉桿、確定／再想想、模擬後揭曉、表情、解釋 8 句、徽章 1 / 4；原有防呆與數字檢查保留）；首頁到完成的截圖人工檢視（寬 1100 與 500 px） | node 印出 OK；畫面正常 | 通過 |
| T41 | 全部 pytest（vibe coding 第 1 輪第 1 關後） | 409 passed、1 skipped（影片尚未放入） | 通過 |
| T42 | vibe coding 第 2 輪（第 1 關＋首頁）：`level1_smoke.js` 新流程（一進來就選洞、開空洞後問把握、模擬即揭曉、動畫 class、解釋 ≤ 3 句、收合區內容保留、過關點擊數 = 5、跳過劇情）；首頁、剛進關、問把握、完成狀態截圖人工檢視 | node 印出 OK；畫面正常 | 通過 |
| T43 | 全部 pytest（vibe coding 第 2 輪第 1 關後） | 409 passed、1 skipped（影片尚未放入） | 通過 |
| T44 | vibe coding 第 2 輪套用到第 2–4 關與總結頁：`level2_smoke.js`～`level4_smoke.js` 新流程（事件＋前測一個動作、自動玩、模擬即揭曉、小圖示、R 證據在收合區、原防呆與邊界保留、解釋 ≤ 3 句、過關點擊數 = 3、回訪、跳過劇情；總結頁慶典全部完成／完成 1 關／沒有紀錄）；剛進關、手機寬 500、完成狀態、總結頁兩種狀態截圖人工檢視 | node 四關與 about 都印出 OK；截圖發現第 4 關回訪時警報器仍顯示、手機寬度警報器擠壓對話框，修正後重截正常 | 通過 |
| T45 | 全部 pytest（vibe coding 第 2 輪第 2–4 關與總結頁後） | 409 passed、1 skipped（影片尚未放入） | 通過 |
| T46 | 整理公開內容後：全部 pytest，含新增 `test_requirements_checklist_not_published`（網站沒有對照表頁面與本地連結）、`test_homepage_has_no_internal_todo_text` | 410 passed、1 skipped（影片尚未放入）；網站文件頁 29 → 28 頁 | 通過 |
| T47 | 對話紀錄網頁的連結：轉網頁時相對路徑找不到就改用 repo 根目錄路徑；檢查 `site/docs/transcripts/*.htm` 中指向 `docs/transcripts/docs/`、`docs/transcripts/R/`、`docs/transcripts/python/` 的連結 | 修正前 38 個（stage0 18、stage1 20），修正後 0 個；連結文字未改 | 通過 |
| T48 | vibe coding 第 3 輪（一次一個步驟）：新增 `steps_smoke.js`（四關的步驟顯示、進度、自動換頁、上一步／下一步、回訪）；原有四關冒煙測試；全部 pytest；四關修改前後 `<details>` 數量與 id 比對；無頭 Edge 截圖與自動換頁人工檢視 | node 印出 OK；411 passed、1 skipped（影片尚未放入）；`<details>` 數量相同、id 沒有減少 | 通過 |
| T49 | 本人試玩後的調整：`steps_smoke.js` 改寫為「全新瀏覽器」與「四關都玩過」兩種狀態 × 四關（進關都是第 1 步、每一步要按「下一步 →」才換頁、上一步／下一步不跳錯頁、每個拉桿沒被鎖且數值與旁邊數字一致、作答後鎖住並寫原因、「直接看結果」才到第 4 步）；四關冒煙測試的回訪部分同步改寫 | 五支 node 腳本都印出 OK | 通過 |
| T50 | 真瀏覽器拉桿測試 `browser_sliders.js`（無頭 Edge＋除錯介面，真的滑鼠、鍵盤、觸控事件）：兩種狀態 × 四關 17 個拉桿，每個檢查沒被蓋住（中心點最上層是拉桿本身）、滑鼠拖曳、點軌道、方向鍵、觸控拖曳都讓數值改變且旁邊數字一致；完成第 1 步等 3.5 秒仍不換頁；送出後與第 1 關 n = 3 的 k 拉桿變灰並寫原因 | `checked 34 sliders`、OK（此腳本只留在 repo，不放進網站成果包 `site/repro/`，因為它用本機除錯連線操作瀏覽器，會被「網站不可發出網路請求」檢查擋下） | 通過 |
| T51 | 全部 pytest（含新增 `test_all_sliders_in_real_browser`） | 412 passed、1 skipped（影片尚未放入） | 通過 |
| T52 | 提案、README、PLAN、關卡選單改為只呈現最終範圍，並填寫本人判斷欄之後：全部 pytest；`make_package.py`（開發版）重新打包並解壓核對 SHA-256 | 412 passed、1 skipped（影片尚未放入）；開發版成果包 155 個檔案、manifest 公開 155 列與受限 2 列、ZIP 5.33 MB，解壓核對 SHA-256 全部相符；尚缺報告、簡報、影片、字幕與文字稿 7 個交件檔 | 通過 |
| T53 | 網站版 PLAN 不顯示第 11 節、改放一行連到決策日誌，原始檔保留第 11 節（新增 `test_web_plan_hides_decision_section`）；填寫本人判斷欄後全部 pytest | 413 passed、1 skipped（影片尚未放入） | 通過 |
| T54 | 網站版 PLAN 開頭版本說明改為「修改內容見決策日誌」（連結），原始檔保留「見第 11.5 節」；`test_web_plan_hides_decision_section` 加上這兩項檢查；全部 pytest | 413 passed、1 skipped（影片尚未放入） | 通過 |
| T55 | 整理過時狀態與公開內容（2026-12-23）後：新增 `test_stage0_transcript_not_published`（階段 0 逐字稿不在網站上，連結一律指向 GitHub 原始檔）；網站文件頁 28 → 27 頁；全部 pytest | 413 passed、1 skipped（影片尚未放入）；新增 1 項，逐頁檢查少 1 頁，總數不變 | 通過 |
| T56 | 補記手機試玩、圖片生成提示原文與 ai_log 第 16 筆後：全部 pytest；文件頁的程式碼區塊改為自動換行（`white-space: pre-wrap`），讓提示原文在手機上不用左右捲動 | 413 passed、1 skipped（影片尚未放入） | 通過 |
| T57 | 交件檔放入後（2026-12-23）：7 個交件檔都能開啟（報告 PDF 10 頁、Word 結構完整；簡報 PDF 與 PPTX 各 14 頁；文字稿 PDF 3 頁；MP4 為 isom、1920×1080、304.3 秒；SRT 134 段，最後結束於 00:05:03,626）；首頁 8 個交件連結都指向存在的檔案；`build_site.py` 轉出 `G05_Subtitles.vtt`；無頭 Edge 開啟影片頁：播放 `G05_Video.mp4`、字幕 134 段載入 | 全部符合 | 通過 |
| T58 | 交件檔放入後全部 pytest：一般模式與交件模式（`FPA_RELEASE=1`） | 兩種模式都是 413 passed、1 skipped。原本因影片未放入而略過的 `test_mp4_is_valid` 這次執行並通過；改為略過的是 `test_release_requires_deliverables`（只在缺交件檔時檢查「缺檔會被擋下」，交件檔到齊後無檔可缺） | 通過 |
| T59 | 總結頁「前測與後測對照」表在手機寬 390 px（無頭 Edge 模擬手機）：修改前第一欄一字一行；修改後窄螢幕只顯示「第 N 關」、表格不換行，可左右滑動，整頁寬度維持 390 px | 截圖人工檢視可讀 | 通過 |
| T60 | 總結頁呼呼老師的話（`level4_smoke.js` 新增檢查）：P2 的實際紀錄（後測只有 1/4 關變準）→ 中性說法「比一比深綠和藍色…」；2/3 變準 →「3 關裡有 2 關的後測誤差比前測小，你的直覺變準了」；1/2 剛好一半 → 中性說法；只有前測 → 中性說法；不再出現「短多了」。之後全部 pytest（一般與交件模式） | node 印出 OK；一般與交件模式都是 413 passed、1 skipped（新增檢查寫在 `level4_smoke.js` 內，項目數不變） | 通過 |
| T61 | 上傳用的 dist/G05/（`test_version_written_only_into_package` 加上檢查）：ZIP 與 manifest 在 dist/G05/ 裡且與 dist/ 的正本相同；首頁與重現頁的下載連結指向它們；ZIP 不包含自己、manifest 不列 ZIP。網站文字檢查：影片頁、重現頁、manifest 不再出現「開發中」「之後補上」「尚未提供」。一般與交件模式全部 pytest | 一般與交件模式都是 413 passed、1 skipped（新檢查併入既有測試，項目數不變，與書面報告的 413 項一致） | 通過 |
| T62 | 上傳用的 dist/G05/ 不可有多餘檔案或空資料夾（`test_version_written_only_into_package` 加上檢查）：dist/G05/ 內的檔案集合必須等於 manifest 的公開列加上 ZIP 與 manifest。另外暫時在 site/ 建一個空的 game/ 資料夾再打包，確認會被移除。一般與交件模式全部 pytest | 暫建空資料夾時該測試 1 passed（空資料夾已移除），測完已刪掉暫建的資料夾；一般與交件模式都是 413 passed、1 skipped（新檢查併入既有測試，項目數不變） | 通過 |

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

### 2026-12-20 第 2、3 關與整合：pytest（`python -m pytest -q -rs`）

```
=========================== short test summary info ===========================
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
345 passed, 1 skipped in 35.80s
```

各檔測試數（`pytest --co -q`）：

```
     43 python/tests/test_birthday.py
     13 python/tests/test_build_site.py
     61 python/tests/test_coupon.py
     32 python/tests/test_cross_validation.py
     33 python/tests/test_docs_build.py
     61 python/tests/test_monty.py
      3 python/tests/test_no_secrets.py
     11 python/tests/test_package.py
     85 python/tests/test_site_files.py
      4 python/tests/test_site_js.py
```

`test_site_js.py` 的 4 項是用 node v22.14.0 執行 `level1_smoke.js`、`level2_smoke.js`、`level3_smoke.js`、`about_smoke.js`。

### 2026-12-20 R 完整重跑（在 `R/` 執行 `Rscript -e 'source("run_all.R"); renv::snapshot(prompt = FALSE)'`）

```
開始執行： 2026-12-20 19:48:05
第 1 關涵蓋率： 0.94
第 2 關涵蓋率： 0.946
第 3 關涵蓋率： 0.958
全部完成： 2026-12-20 19:53:54
- The lockfile is already up to date.
```

重跑前後 `sha256sum R/output/*.csv` 用 `diff` 比對：無差異。

第 3 關 R 結果（`print(result)`）：

```
  level scenario  n  k  d n_sim estimate         se    ci_low   ci_high
1     3     mean  1 NA NA 10000   1.0000 0.00000000  1.000000  1.000000
2     3     mean  2 NA NA 10000   2.9897 0.01433527  2.961603  3.017797
3     3     mean  6 NA NA 10000  14.6468 0.06214009 14.525005 14.768595
4     3     mean 10 NA NA 10000  29.1801 0.11149749 28.961565 29.398635
5     3     mean 20 NA NA 10000  72.1262 0.23965548 71.656475 72.595925
    theory   seed
1  1.00000 115007
2  3.00000 115007
3 14.70000 115007
4 29.28968 115007
5 71.95479 115007
第 3 關涵蓋率： 0.958
```

### 2026-12-20 成果包（`python python/make_package.py`，開發版）

```
成果包：dist/G05/（144 個檔案）
manifest：dist/G05_manifest.csv（公開 144 列、受限 2 列）
ZIP：dist/115-1_StatSoft_G05_Final_v1.zip（0.64 MB），解壓核對 SHA-256 全部相符
注意：開發版，尚缺交件檔 ['report/G05_Report.pdf', 'report/G05_Report.docx', 'slides/G05_Slides.pdf', 'slides/G05_Slides.pptx', 'media/G05_Video.mp4', 'media/G05_Subtitles.srt', 'media/G05_Transcript.pdf']
```

### 2026-12-20 交件模式（`FPA_RELEASE=1 python -m pytest -q python/tests/test_site_files.py`）

```
FAILED python/tests/test_site_files.py::test_all_refs_stay_inside_site - Asse...
FAILED python/tests/test_site_files.py::test_site_works_when_copied_alone - A...
FAILED python/tests/test_site_files.py::test_deliverables_exist_or_pending - ...
FAILED python/tests/test_site_files.py::test_video_file_is_valid_mp4_when_present
4 failed, 81 passed in 5.51s
```

說明：報告、簡報、影片、字幕、文字稿尚未放入，失敗是預期結果（T26）。開發模式允許的待產生連結剩 8 個（`pending_links.txt`），全部是本人製作的交件檔。

### 2026-12-20 第 4 關：`python -m pytest -q python/tests/test_bayes.py`

```
54 passed in 2.44s
```

### 2026-12-20 第 4 關：交叉驗證（`python python/cross_validate.py --level 4`）

```
## sim-validation 報告：第 4 關（2026-12-20）
- 輸入：R/output/level4_bayes.csv（5 列）
- 欄位檢查：通過
- 範圍檢查：通過
- 交叉驗證：5/5 通過；失敗列：無
- R 的 theory 欄與 Python 精確值一致：是
- 95% CI 包含理論值：5/5（參考）
- 圖檔檢查：通過
- 涵蓋率：0.959（在 93.5%–96.5%）

| 情境 | n | k | d | R 估計值 | SE | Python 精確值 | 差距/SE | 4·SE 內 | CI 含理論值 |
|---|---|---|---|---|---|---|---|---|---|
| one_alarm_p01 | — | 1 | — | 0.1632 | 0.0034 | 19/118 ≈ 0.1610 | +0.63 | 是 | 是 |
| one_alarm_p10 | — | 1 | — | 0.6745 | 0.0028 | 19/28 ≈ 0.6786 | -1.45 | 是 | 是 |
| two_alarms_p01 | — | 2 | — | 0.7874 | 0.0085 | 361/460 ≈ 0.7848 | +0.31 | 是 | 是 |
| prev0 | — | 1 | — | 0.0000 | 0.0000 | 0 ≈ 0.0000 | +0.00 | 是 | 是 |
| perfect | — | 1 | — | 1.0000 | 0.0000 | 1 ≈ 1.0000 | +0.00 | 是 | 是 |

- 結論：可以進入下一步（統計結論仍由本人判斷）
```

### 2026-12-20 第 4 關：網頁冒煙測試（`python -m pytest -v python/tests/test_site_js.py python/tests/test_site_files.py::test_level4_present`）

```
python/tests/test_site_js.py::test_level_page_js[level1_smoke.js] PASSED [ 16%]
python/tests/test_site_js.py::test_level_page_js[level2_smoke.js] PASSED [ 33%]
python/tests/test_site_js.py::test_level_page_js[level3_smoke.js] PASSED [ 50%]
python/tests/test_site_js.py::test_level_page_js[level4_smoke.js] PASSED [ 66%]
python/tests/test_site_js.py::test_level_page_js[about_smoke.js] PASSED  [ 83%]
python/tests/test_site_files.py::test_level4_present PASSED              [100%]
============================== 6 passed in 6.37s ==============================
```

### 2026-12-20 R 完整重跑（四關；在 `R/` 執行 `Rscript run_all.R`）

```
開始執行： 2026-12-20 20:29:30
第 1 關涵蓋率： 0.94
第 2 關涵蓋率： 0.946
第 3 關涵蓋率： 0.958
第 4 關涵蓋率： 0.959
全部完成： 2026-12-20 20:39:30
```

重跑前後 `sha256sum R/output/*.csv` 用 `diff` 比對：無差異（9 個 csv）；`git status` 只有 `session_info.txt` 的執行時間改變，圖檔沒有變動。

第 4 關 R 結果（`print(result)`）：

```
  level       scenario  n k  d n_sim  estimate          se    ci_low   ci_high
1     4  one_alarm_p01 NA 1 NA 11681 0.1631710 0.003419005 0.1564697 0.1698722
2     4  one_alarm_p10 NA 1 NA 28196 0.6745283 0.002790377 0.6690592 0.6799974
3     4 two_alarms_p01 NA 2 NA  2305 0.7874187 0.008521773 0.7707160 0.8041213
4     4          prev0 NA 1 NA  9890 0.0000000 0.000000000 0.0000000 0.0000000
5     4        perfect NA 1 NA  2062 1.0000000 0.000000000 1.0000000 1.0000000
     theory   seed
1 0.1610169 115007
2 0.6785714 115007
3 0.7847826 115007
4 0.0000000 115007
5 1.0000000 115007
第 4 關涵蓋率： 0.959
```

### 2026-12-20 第 4 關加回後：pytest（`python -m pytest -q -rs`）

```
=========================== short test summary info ===========================
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
407 passed, 1 skipped in 41.19s
```

各檔測試數（`pytest --co -q`）：

```
     54 python/tests/test_bayes.py
     43 python/tests/test_birthday.py
     15 python/tests/test_build_site.py
     61 python/tests/test_coupon.py
     36 python/tests/test_cross_validation.py
     33 python/tests/test_docs_build.py
     61 python/tests/test_monty.py
      3 python/tests/test_no_secrets.py
     11 python/tests/test_package.py
     86 python/tests/test_site_files.py
      5 python/tests/test_site_js.py
```

### 2026-12-20 正式角色圖放入後：pytest（`python -m pytest -q -rs`）

```
=========================== short test summary info ===========================
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
409 passed, 1 skipped in 66.78s (0:01:06)
```

### 2026-12-20 正式角色圖放入後：交件模式（`FPA_RELEASE=1 python -m pytest -q python/tests/test_site_files.py`）

```
FAILED python/tests/test_site_files.py::test_all_refs_stay_inside_site - Asse...
FAILED python/tests/test_site_files.py::test_site_works_when_copied_alone - A...
FAILED python/tests/test_site_files.py::test_deliverables_exist_or_pending - ...
FAILED python/tests/test_site_files.py::test_video_file_is_valid_mp4_when_present
4 failed, 84 passed in 8.32s
```

### 2026-12-20 正式角色圖放入後：成果包（`python python/make_package.py`，開發版）

```
成果包：dist/G05/（155 個檔案）
manifest：dist/G05_manifest.csv（公開 155 列、受限 2 列）
ZIP：dist/115-1_StatSoft_G05_Final_v1.zip（23.00 MB），解壓核對 SHA-256 全部相符
```

### 2026-12-20 縮圖後：pytest、交件模式、成果包

```
409 passed, 1 skipped in 45.48s
（FPA_RELEASE=1 test_site_files.py）4 failed, 84 passed in 9.36s
成果包：dist/G05/（155 個檔案）
manifest：dist/G05_manifest.csv（公開 155 列、受限 2 列）
ZIP：dist/115-1_StatSoft_G05_Final_v1.zip（5.31 MB），解壓核對 SHA-256 全部相符
```

### 2026-12-20 vibe coding 第 1 輪（第 1 關）：pytest（`python -m pytest -q -rs`）

```
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
409 passed, 1 skipped in 47.25s
```

第一次執行時有 2 項失敗（已修正後重跑）：`test_page_encoding_and_meta[level1_monty.htm]`（徽章圖片缺 alt 文字）、`test_every_character_image_is_used`（JS 以字串組合檔名，`squirrel_happy.png`、`squirrel_sad.png` 沒有以完整檔名出現）。修正方式：補 alt 文字、JS 改寫完整檔名；測試本身沒有修改。

### 2026-12-20 vibe coding 第 2 輪（第 1 關＋首頁）：pytest（`python -m pytest -q`）

```
409 passed, 1 skipped in 39.76s
```

撰寫測試時 `level1_smoke.js` 第一次失敗一項：測試用假 DOM 不讀頁面靜態文字，`play-story` 的檢查改為直接讀 HTML 原始檔（測試寫法問題，頁面本身無誤）。

### 2026-12-20 vibe coding 第 2 輪（第 2–4 關＋總結頁）：pytest（`python -m pytest -q -rs`）

```
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
409 passed, 1 skipped in 36.03s
```

第一次執行時 1 項失敗（已修正後重跑）：`test_page_encoding_and_meta[level2_birthday.htm]`（客人與蛋糕圖示 `alt=""`）。修正方式：補上「客人兔子」「生日蛋糕」等 alt 文字；測試本身沒有修改。

### 2026-12-23 整理公開內容後：pytest（`python -m pytest -q -rs`）

```
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
410 passed, 1 skipped in 39.80s
```

項目數 409 → 410：新增 2 項測試；`requirements_checklist.htm` 不再產生，逐頁的編碼測試少 1 項。

### 2026-12-23 vibe coding 第 3 輪（一次一個步驟）：pytest（`python -m pytest -q -rs`）

```
SKIPPED [1] python\tests\test_site_files.py:222: 開發期間影片尚未放入
411 passed, 1 skipped in 42.20s
```

項目數 410 → 411：新增 `steps_smoke.js`。
