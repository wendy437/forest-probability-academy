# 階段 0：專題規劃（2026-12-17）

> Claude Code（VS Code 擴充套件，模型 Claude Opus 5.5）對話紀錄，去識別化公開版。操作者：許伃萱。
>
> **公開處理（刪節範圍與原因）**
> - 已刪除：email 位址、本機使用者名稱與路徑（以 ~ 或 [使用者] 代替）、系統與編輯器自動附加的內容（非使用者撰寫）。
> - 不輸出：AI 的隱藏思考內容（依課程指引第 6 章）；工具執行結果與檔案全文（只保留一行工具呼叫摘要，實際檔案內容以 git commit 為準）。
> - 使用者與 AI 的對話文字未改寫。

---

### 使用者

這是我「115-1 程式設計與統計軟體」期末專題的 repo，我是第 07 組（一人一組）。
主題：「森林機率學院」，遊戲與教育路線。用四個卡通動物互動關卡測試機率直覺，
每關流程都是：使用者先猜 → 電腦模擬 → 對照理論值 → 貓頭鷹老師用白話解釋。

四關：
1. 三個樹洞（蒙提霍爾）：松鼠找橡果，換不換？並推廣到 n 個樹洞
2. 森林生日派對（生日問題）：幾隻動物才有過半機率同一天生日？並推廣到一年 d 天
3. 小熊集蜂蜜貼紙（集點問題）：n 種貼紙平均要買幾罐才集滿？
4. 狐狸偵探抓小偷（貝氏定理）：偵測器準確率 95%、盜賊比例 1%，警報響時真的是小偷的機率？

技術要求：
- R：每關的蒙地卡羅模擬、標準誤、95% 信賴區間、收斂圖。只用 base R
  （for 迴圈、sample、plot 這類基本語法），我是初學者，註解用繁體中文。
  固定 set.seed，輸出結果 csv，並用 renv 管理環境、記錄 sessionInfo。
- Python：用和 R 不同的方法獨立重算（窮舉或精確公式加模擬），做交叉驗證，
  並用 pytest 寫自動測試，要包含邊界與異常案例。
- 網站：純前端 HTML/JS，放在 site/ 資料夾，首頁是 site/index.htm（全小寫），
  UTF-8、相對路徑、檔名只用英文數字底線，手機也能操作。動物角色要原創。
- 資料夾結構：site/、R/、python/、docs/、AIReview/。
- 任何帳號密碼都不可以出現在 repo 裡。

現在請你只做「規劃」，先不要寫任何程式：
1. 建立 docs/PLAN.md，內容包含資料夾結構、每關的數學理論值與推導大綱、
   R 與 Python 的分工、測試清單、完成順序。
2. 建立 docs/ai_log.md，之後每個階段都在裡面記錄：日期、使用的工具與模型、
   我的提示重點、你做了什麼、我採納或拒絕了什麼及理由。先寫下這一筆規劃紀錄。
寫完後停下來等我確認。

> 〔工具〕Bash：List repo files and show README

> 〔工具〕Bash：Check folder contents and whether docs/ is ignored

> 〔工具〕Bash：Check for R install and Python/pytest

> 〔工具〕Bash：Verify theoretical values for the plan

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

### Claude Code

Already wrote docs/PLAN.md. Now writing docs/ai_log.md.

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

### Claude Code

我已經建好兩份規劃文件，沒有寫任何程式，也還沒 commit。

- [docs/PLAN.md](docs/PLAN.md)：資料夾結構、四關的理論值與推導大綱、模擬與統計方法、R 和 Python 的分工、網站規劃、測試清單、10 個階段的完成順序。
- [docs/ai_log.md](docs/ai_log.md)：紀錄範本，加上第 1 筆規劃紀錄。「採納／拒絕」和「驗證方式」先留白，等你填。

**一個要先處理的問題**：[.gitignore](.gitignore) 第 44 行有 `docs/`（R 套件範本留下的），整個 docs/ 資料夾都會被 git 忽略，這兩份文件現在沒辦法 commit。我沒有自己改，等你決定。

**四關的理論值**我都用 Python 精確分數算過一次：
- 蒙提霍爾 n=3：換的話贏的機率 2/3。推廣到 n 個樹洞、老師打開 k 個空洞時，換贏的機率是 (n−1)/[n(n−1−k)]。
- 生日問題 d=365：至少要 23 隻，機率 0.5073；22 隻時是 0.4757。
- 集點問題 n=6：平均要買 14.7 罐，公式是 n·H_n。
- 貝氏定理：警報響時真的是小偷的機率 19/118 ≈ 16.1%。另外加了「兩次警報都響」的延伸，機率 361/460 ≈ 78.5%。

**規劃裡幾個重點**：
- **Python 和 R 用不同方法**：R 用 for 迴圈做蒙地卡羅模擬。Python 用窮舉、精確分數、容斥原理（集點問題）、自然頻率表（貝氏）重算。
- **交叉驗證標準**：Python 算出的精確值要落在 R 估計值 ± 4 倍標準誤內才算通過。
- **網站不讀 csv**：用 `file://` 雙擊開網頁時，瀏覽器會擋 `fetch`，所以網站的模擬由 JS 即時算，R 的結果圖放在 about 頁。
- **自動檢查**：網站檔名規則、相對路徑、UTF-8，還有「repo 裡不能有帳號密碼」，都寫成 pytest 自動檢查。

**環境現況**：你的電腦有 R 4.3.3，但不在 PATH 上；Python 3.10.1 還沒裝 pytest。這兩件事階段 1 會處理。

**請你確認**（[PLAN.md](docs/PLAN.md) 第 8 節）：
1. 刪掉 `.gitignore` 裡的 `docs/` 那一行？
2. renv 放在 `R/` 資料夾內（我的建議，根目錄比較乾淨），還是放在 repo 根目錄？
3. 第 1 關網站預設「老師開到只剩一個洞」可以嗎？這樣直覺落差最明顯，進階模式可以自己調。
4. 「準確率 95%」解讀成「小偷有 95% 會響，無辜者有 5% 會誤響」可以嗎？
5. 角色暫定叫呼呼老師、栗栗、蜜蜜、橘探長，要改名嗎？
6. `AIReview/` 課程有沒有指定格式？

你確認或修改後，我再把結果寫進 ai_log，然後進入階段 1。

---

### 使用者

1. 要，請刪掉 .gitignore 裡的 docs/ 那一行，docs 資料夾必須進版本控制。
2. renv 放在 R/ 資料夾內可以，但請在 R/ 裡建立一個 RStudio 專案檔（.Rproj），
   讓我用 RStudio 點兩下就能開啟，工作目錄自動是 R/。README 要寫清楚 renv::restore() 的步驟。
3. 可以，第 1 關預設「老師開到只剩一個洞」，進階模式可調。
4. 可以，解讀為：小偷有 95% 會響（敏感度），無辜者有 5% 會誤響（偽陽性率）。
   網頁和報告都要把這個定義寫清楚。「兩次警報都響」的延伸要註明假設兩次警報互相獨立。
5. 角色名稱就用呼呼老師、栗栗、蜜蜜、橘探長。
6. 課程沒有指定格式。AIReview/ 請用 Markdown，每位審查者一個檔案，再加一份整合摘要。

ai_log 第 1 筆的「採納／拒絕」請填：以上六項決定全部採納你的建議。
「驗證方式」請填：四關理論值另外請 Claude 對話獨立核對過，數值一致。

請把以上決定更新到 docs/PLAN.md 和 docs/ai_log.md。
更新完先停下來，不要開始階段 1，我要先 commit 這個規劃版本。

> 〔工具〕Read：~\OneDrive\文件\GitHub\forest-probability-academy\.gitignore

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\.gitignore

### Claude Code

Now updating PLAN.md.

> 〔工具〕mcp__claude_ai_Claude_Docs__guide

### Claude Code

That docs-guide call was a misclick and isn't needed here. Next I'm editing the local PLAN.md.

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

### Claude Code

Now making the wording consistent ("靈敏度" → "敏感度").

> 〔工具〕Bash：Unify terminology and verify docs is tracked

### Claude Code

Updating ai_log.md now.

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

### Claude Code

六項決定都已寫進文件，還沒開始階段 1，也沒有 commit。

**[.gitignore](.gitignore)**
- 刪掉了 `docs/` 那一行。確認過 git 現在會追蹤 docs/ 資料夾。

**[docs/PLAN.md](docs/PLAN.md)**（版本改為 v0.2）
- 第 8 節「待你決定的事項」改成「已確認的決定」表格，列出六項決定。
- R 專案檔取名 `R/forest_probability.Rproj`，並補上 RStudio 的開啟順序：開 .Rproj → `renv::restore()` → `source("run_all.R")`。想換名字可以跟我說。
- 第 4 關寫明敏感度 95%（小偷有 95% 會響）、偽陽性率 5%（無辜者有 5% 會誤響）。「兩次警報都響」註明假設兩次警報互相獨立，並提醒網頁和報告都要寫出來。
- 第 1 關預設和角色名稱標成「已確認」。
- AIReview/ 改成每位審查者一份 `review_<審查者>.md`，加一份 `summary.md` 整合摘要。
- 全文的「靈敏度」統一改成「敏感度」，跟你的用語一致。

**[docs/ai_log.md](docs/ai_log.md)**
- 第 1 筆的「採納」填入六項決定全部採納，「拒絕」填「無」，「驗證方式」照你給的文字填。
- 另加一行「後續更新」，記錄這次改了哪些檔案。

目前 git 狀態是 `.gitignore` 已修改、`docs/` 尚未追蹤，你可以直接 commit 這個規劃版本。commit 完告訴我，我再開始階段 1。

---

### 使用者

我請另一個 AI 審查了 PLAN.md，理論值全部核對正確。請依下列四點修訂計畫：

1. 完成順序改成垂直切片：先把第 1 關完整做完（Python 精確計算與測試 → R 模擬 →
   交叉驗證 → 網頁），確認流程可行後再依序做第 2、3、4 關。環境整理和共用樣式
   放在第 1 關之前。這樣我今晚就能上傳一個可玩的版本測試。

2. 加入課程要求的 AI 協作項目，並規劃各自的證據放在哪裡：
   - AI skill：至少一項，要有兩次使用案例，其中一次是邊界或異常案例。
     請提議一個適合本專題的 skill（例如「模擬結果驗證」），並說明存放位置。
   - Vibe coding：至少一次用自然語言迭代原型，保留修改前後的差異（用 commit 對照）。
   - AI agent 流程：規劃、審查、實作、測試、修正，每一步對應到 commit。

3. 加入交件相關項目：
   - docs/data_notes.md：模擬資料說明（亂數種子、模擬次數、產生流程、欄位字典、
     R 與 Python 結果比對表、資料限制）。
   - site/index.htm 首頁放一張「評分項目對照表」，逐項連到對應證據。
   - 最終階段：GitHub release 標籤、打包 ZIP 與 manifest 檔案清單。
   - site/ 之後會整個上傳到課程伺服器，必須能獨立運作，不可引用 site/ 以外的檔案。

4. 加入貫穿四關的主軸「哪一類問題的機率直覺錯得最離譜」：
   新增 site/summary.htm，比較使用者在四關的猜測與正確答案的差距
   （資料只存在瀏覽器中，不上傳、不蒐集）。

另外，ai_log 第 1 筆請補上這次審查：審查者是 Claude 對話（非 Claude Code），
發現上述四點，我全部採納。「我自己的驗證方式」那一欄留給我自己填。

修訂完 PLAN.md 和 ai_log.md 後停下來，不要開始實作，我要先 commit。

> 〔工具〕Read：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

> 〔工具〕Read：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

> 〔工具〕Bash：Check whether planning version was committed

> 〔工具〕Bash：Check git remote and existing skills folder

### Claude Code

Rewriting PLAN.md as v0.3 with the four revisions. The theory section stays as it is.

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

### Claude Code

PLAN.md is done. Now adding the review record to ai_log.md.

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

### Claude Code

四點修訂已寫進 PLAN.md（升到 v0.3）和 ai_log.md，沒有開始實作，也沒有 commit。第 2 節理論值完全沒動。

**[docs/PLAN.md](docs/PLAN.md) 改了哪些**
1. **垂直切片**（第 10 節）：階段 1 先建環境和共用骨架（樣式、`common.js`、首頁、summary 骨架、skill），階段 2 把第 1 關完整做完（Python → R → 交叉驗證 → 網頁 → vibe coding）。這樣今晚就有可上傳的 site/。之後設一個檢查點，等你確認再做第 2～4 關。
2. **AI 協作**（第 7 節）
   - **Skill「模擬結果驗證」**：放在 `.claude/skills/sim-validation/SKILL.md`，規劃三次使用：
     - 第 1 關：一般案例。
     - 第 2 關：邊界案例。生日問題 k ≤ 1 時機率是 0、k > d 時機率是 1，標準誤都是 0，「±4 倍標準誤」的規則不能用，要改成要求完全相等。
     - 加碼：異常案例，用故意做壞的 csv 測試。
     - 使用紀錄放在 `docs/skill_usage.md`。
   - **Vibe coding**：對象是第 1 關網頁。你在手機試玩後用自然語言回饋，我依回饋修改。前後各一個 `vibe:` commit，記在 `docs/vibe_coding.md`，附 GitHub compare 連結和截圖。
   - **Agent 流程**：每步用固定的 commit 前綴（`plan:` / `review:` / `feat:` / `test:` / `fix:`），對照表放在 `docs/agent_workflow.md`。
3. **交件項目**（第 5、8 節）
   - `data_notes.md` 規劃了六個章節。
   - 首頁評分對照表列了 14 項。
   - 交件流程：release 標籤 `v1.0.0`、兩個 ZIP（完整專案、只有 site/）和 `MANIFEST.csv`（含 SHA-256）。
   - site/ 獨立運作：R 的圖和結果由 Python 腳本複製或轉成 site/ 內的檔案。唯一允許的外部連結是評分表裡連到你 GitHub repo 的超連結。
4. **主軸**（第 6 節）：`summary.htm` 用「誤差倍數 max(猜測/正確, 正確/猜測)」跨關比較，四關單位不同也能比。資料只存在瀏覽器的 localStorage，網站不發任何網路請求，這點寫進測試自動檢查。為了能比較，每關的「先猜」都會加一題數值猜測。

測試清單（第 9 節）也照這些改動補齊。

**[docs/ai_log.md](docs/ai_log.md)**：新增「第 1 筆之二｜規劃審查與修訂」，記錄審查者是 Claude 對話（非 Claude Code）、四點發現、全部採納、以及我做的修改。這一筆的「我自己的驗證方式」留空給你填。第 1 筆原本那欄（你上次指定的文字）我沒動，如果你也想自己重寫，跟我說一聲。

**需要你確認的事**（PLAN 第 11.3 節）：
1. **GitHub repo 是公開的嗎？** 這項最重要。評分表要連到 GitHub 上的 R、Python、docs 檔案，私人 repo 評分者打不開。
2. 有沒有課程正式的評分表原文？
3. Skill 名稱和位置用 `sim-validation` 可以嗎？
4. ZIP 的命名和內容符合交件規定嗎？

這次 commit 訊息建議用：`plan: 專題規劃 v0.3（含 Claude 對話審查修訂）`。

---

### 使用者

回答 PLAN 第 11.3 節的四個問題：
1. repo 是公開的（Public）。
2. 課程有正式的期末報告指引 PDF：
   https://infostat.nccu.edu.tw/StatSoft115/doc/115-1_StatSoft_FinalProject_Guidelines_v1.1.pdf
   我目前知道的教師評分七項是：問題與設計 15、統計數理 20、資料品質 15、程式與重現 15、
   AI 協作驗證 15、表達交付 10、合作管理 10。同儕評分六項是：問題與價值 15、
   統計解釋與證據 25、功能與測試 25、AI 協作過程 15、表達與可近用性 10、透明與完整性 10。
   但這是摘要，請以 PDF 原文為準。
3. skill 名稱和位置用 sim-validation 可以。
4. ZIP 命名請依指引，指引的範例檔名是 115-1_StatSoft_G03_Final_v1.zip，
   我們是第 07 組。資料夾結構與 manifest 格式也請依 PDF 的規定。

請你做以下事情：
A. 讀取上面的指引 PDF 全文。如果你無法讀取該網址，停下來告訴我，
   我會把 PDF 下載到 repo 裡（該檔案不要進 git）。
B. 建立 docs/requirements_checklist.md：把指引的每一條要求逐條列出
   （原文摘錄、我們的對應做法、證據位置、目前狀態），包含評分規準的每一項。
C. 找出 PLAN.md v0.3 和指引不一致或缺漏的地方，列給我看，並提出修訂建議。
   特別注意：交件的資料夾結構、檔名規定、manifest 格式、AI 使用揭露的必要欄位、
   資料說明的必要內容、一人一組在「合作管理」項目可以提出什麼證據。
D. 書面報告（Word 與 PDF）、簡報（PPTX 與 PDF）、影片與字幕不由你製作，
   但網站首頁需要預留這些檔案的連結位置，請依指引規定的路徑規劃。
E. 首頁評分項目對照表改用指引的正式評分項目原文。

先不要修改 PLAN.md，也不要開始階段 1。把 B 和 C 的結果給我看，我確認後再修訂。

### Claude Code

I'll try downloading the guidelines PDF first.

> 〔工具〕Bash：Download course guideline PDF to scratchpad

> 〔工具〕Read：~\AppData\Local\Temp\claude\s\610412419342\scratchpad\guidelines_pdf\guidelines.pdf

### Claude Code

Page rendering isn't available here, so I'll pull the text out with Python instead.

> 〔工具〕Bash：Check for PDF text extraction tools

> 〔工具〕Bash：Extract PDF text with pdftotext

> 〔工具〕Read：~\AppData\Local\Temp\claude\s\610412419342\scratchpad\guidelines_pdf\guidelines.txt

### Claude Code

I've read the full guidelines (v1.1, 27 pages; the PDF is kept outside the repo). Next I'm writing docs/requirements_checklist.md.

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\requirements_checklist.md

### Claude Code

The checklist is written. Next, a short ai_log entry for this step; the adoption and verification fields stay blank for you.

> 〔工具〕Bash：Append stage log entry to ai_log

### Claude Code

我讀完了課程指引全文（v1.1，27 頁），也建好了對照清單。依你的指示，沒有修改 PLAN.md，也沒有開始階段 1。

**A. 讀取指引**：網址可以直接下載。PDF 只存在本機暫存資料夾，不在 repo 裡。我確認過你提供的教師 7 項、同儕 6 項評分摘要和 PDF 原文一致。

**B. [docs/requirements_checklist.md](docs/requirements_checklist.md)**
- **第 A 節**：逐章列出指引的每一條要求，每條有原文摘錄、我們的做法、證據位置、狀態。涵蓋評分規準和附錄 A、B 的所有欄位。
- **第 B 節**：首頁評分對照表草案，用正式項目原文（需求 E）。
- **第 C 節**：PLAN v0.3 和指引之間的 21 項落差與修訂建議（G-01～G-21）。

**C. 最需要你注意的落差**

- **G-01 時程（最優先）**：指引的建議排程是 12/17（今天）交完整測試版，**12/18 23:59 團體成果定稿**。指引註明這是建議方案，以教師公告為準。如果截止真的是明天，PLAN 的 8 個階段做不完，要先確認時間，再決定怎麼縮小範圍。
- **G-02、G-03 交件結構和首頁**：交件時要有一個 `G07/` 資料夾，裡面是 `index.htm`、`assets/`、`report/`、`slides/`、`media/`、`docs/`、`repro/`，旁邊放 `G07_manifest.csv`。首頁要用**教師樣版**，並有 8 個必備區塊（專題摘要、成員與分工、作品展示、報告與媒體、程式與資料、合作歷程、AI 協作、公開與引用）。
  - 建議 repo 的 `site/` 直接改成和 `G07/` 一樣的結構，打包時整個複製過去。
  - 遊戲首頁改名為 `game.htm`。
- **G-04 檔名**：指引的檔名有大寫（`G07_Report.docx`），所以 site/ 的檔名規則要改成允許大寫；`index.htm` 仍然全小寫。
- **G-05 manifest**：欄位要改成指引規定的「檔名、用途、版本、公開或受限、相對路徑或穩定連結」。反思、同意書這類受限項目也要列出，並註明理由。
- **G-06 release 和 ZIP**：標籤改用 `final-v1.0`，ZIP 叫 `115-1_StatSoft_G07_Final_v1.zip`。指引沒寫清楚「固定版本 ZIP 備份」要不要包含完整原始碼，建議問教師。
- **G-07 AI 揭露的必要欄位**：ai_log 要補附錄 B 的欄位：操作者、是否付費或用外部 API、提示原文、主要回應、原先想法、預期和實際結果、對應 commit、公開處理。另外還缺：
  - 去識別化的對話紀錄，要轉成 HTML，而且**不能包含 AI 的思考內容**；
  - 提示品質的修訂前後評分；
  - 除錯紀錄，至少一筆真實的錯誤修正或查核，不能杜撰。
- **G-08 資料說明的必要內容**：每份資料都要有來源與權利、蒐集與樣本、資料字典（含缺失值規則和敏感性）、整合方式、品質紀錄。另外要寫參數來源、各語言的亂數方法、csv 的雜湊值、試用紀錄。
- **G-09 一人組的「合作管理」證據**（指引原文：「1 人組以自我檢核及外部同學試跑補足交叉檢查」）。可以提出的證據：
  - 分工表：你兼任四個角色，每個角色列出交叉檢查者；
  - 決策日誌，照指引的會議紀錄欄位寫，只記真實發生的；
  - GitHub Issues 當任務清單；
  - 多位 AI 審查者的紀錄；
  - **外部同學的獨立重跑紀錄和交件前交叉確認**；
  - 版本變更紀錄（CHANGELOG）。
- **G-10 漏掉的評分核心**：遊戲路線的合格條件包含「**學習或策略成效評估**」，測試也要求有「**基準方法**」。我的建議：
  - 每關解釋完再加一題換參數的變化題，做前測和後測對照；
  - 以「常見直覺答案」當基準；
  - 找 3–5 位同意參與的試用者，紀錄只做描述，不宣稱因果。

**D. 首頁預留的檔案連結**（指引規定的路徑）：
- `report/G07_Report.docx`、`report/G07_Report.pdf`
- `slides/G07_Slides.pptx`、`slides/G07_Slides.pdf`
- `media/`：影片的雲端連結、字幕、文字稿。指引沒規定這三個檔名，我建議用 `G07_Video_Link.htm`、`G07_Subtitles.srt`、`G07_Transcript.pdf`。

開發期間這些連結顯示「尚未上傳」，交件前由測試檢查檔案是否齊全。

**請你確認或提供**：
1. **實際截止時間**是不是 12/18 23:59？這會決定範圍要縮多少。
2. **教師網頁樣版**在哪裡可以取得？
3. 首頁「成員與分工」要用什麼**公開署名**？
4. AI 揭露需要寫「是否付費」：你用的 Claude Code 是付費方案嗎？
5. 有沒有**外部同學**可以幫忙試用、獨立重跑和交件前交叉確認？

另外，我在 [ai_log.md](docs/ai_log.md) 加了「第 1 筆之三」記錄這一步，「採納／拒絕」寫待填，「驗證方式」留空給你。目前 git 顯示 `docs/` 還沒被追蹤，所以 v0.3 的 PLAN 和這次的新檔案都還沒 commit。

---

### 使用者

回答你的五個問題：
1. 截止時間：老師 12/17 上課說明時程表僅供參考，實際期限是 12/24 上課互評前。
   我的目標是 12/20（日）完成，12/21–12/23 留給修正。
2. 教師樣版：老師 12/17 上課表示目前沒有規定網頁設計，各組自行設計。
   所以 index.htm 由我們自行設計，但必須包含指引規定的 8 個區塊。
3. 公開署名：許伃萱。
4. Claude Code 使用 Claude 訂閱方案（付費），未使用外部 API。
   另外請在工具清單加上「Claude 對話（claude.ai）」，用途是題目發想、多顧問討論、規劃審查。
5. 我會找 1 位同學做獨立重跑、3–5 位試用者，人選待定，紀錄等實際發生後再寫。

G-01 到 G-21 的修訂建議全部採納，但有以下調整：

- G-03／G-18：index.htm 是成果首頁，要有 8 個必備區塊，但版面要乾淨：
  最上方是作品介紹和「開始遊戲」按鈕，8 個區塊用簡短卡片呈現，細節連到內頁。
  評分對照表不放首頁，放在 docs 內頁，首頁頁尾留一個連結。
- G-10：每關加變化題做前後測；試用者紀錄只做描述。告知文字要簡短。
- G-11：提案文件的日期如實寫 2026-12-17，並註明本組未參加 11/12–12/11 的里程碑。
- G-09：決策日誌只從 12/17 起如實記錄，不補寫過去週次。
- 所有紀錄都只寫真實發生的事。尚未發生的（重跑、試用、除錯）先留空白範本。
- 範圍：提案的「必做」是第 1–3 關與所有交件文件，第 4 關列為「可選」，時間不夠時可以捨棄。
- 我是初學者，請把「需要我本人親自做或親自填」的項目集中列在
  docs/todo_for_me.md，每個階段結束時更新。

請依此把 PLAN.md 修訂為定案版：
- 版本改為 v1.0，文件開頭的修訂說明拿掉；決定紀錄與 ai_log 保留。
- requirements_checklist.md 同步更新狀態。
- ai_log 第 1 筆之三的「採納／拒絕」寫上以上內容。

修訂完停下來，不要開始階段 1。建議的 commit 訊息用「plan: 專題規劃 v1.0」。

### Claude Code

Writing PLAN.md v1.0 now: it folds in all 21 revisions, your adjustments, and dated stages.

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\PLAN.md

### Claude Code

PLAN.md v1.0 is written. Next I'm creating todo_for_me.md.

> 〔工具〕Write：~\OneDrive\文件\GitHub\forest-probability-academy\docs\todo_for_me.md

### Claude Code

Now updating ai_log: tool list, new template, and the adoption fields of entry 1-3.

> 〔工具〕Read：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

> 〔工具〕Edit：~\OneDrive\文件\GitHub\forest-probability-academy\docs\ai_log.md

### Claude Code

Next I'm syncing the checklist statuses, using a script to do the bulk replacements.

> 〔工具〕Bash：Update checklist statuses to match PLAN v1.0

### Claude Code

The console encoding tripped on the emoji, and nothing was written yet. One pattern appears three times, which is expected (B-3 to B-5). Rerunning with UTF-8 output and replace-all:

> 〔工具〕Bash：Rerun checklist update with UTF-8 output

> 〔工具〕Bash：Check remaining open items in checklist

### Claude Code

A few leftovers: the 15-1 status, the "首頁區塊" wording, and the 14-10 and 15-8 notes. Fixing those:

> 〔工具〕Bash：Fix remaining checklist rows

### Claude Code

PLAN.md 已改成定案版 v1.0，對照清單、ai_log 也同步更新，另外新增了待辦清單。沒有開始階段 1，也沒有 commit。

**[docs/PLAN.md](docs/PLAN.md)（v1.0）**
- 開頭的修訂說明已拿掉，第 11 節保留所有決定紀錄，新增 11.3「對照課程指引後的決定」。
- **範圍**：必做是第 1–3 關和所有交件文件，第 4 關標為可選，12/19 檢查點決定做不做。
- **成果包**：`site/` 改成和 `G07/` 相同的結構，打包時整個複製過去。
- **首頁**：最上方是作品介紹和「開始遊戲」按鈕，下面 8 張簡短卡片，細節連到內頁；評分對照表放在 `docs/rubric.htm`，首頁頁尾留連結。
- **前後測**：每關加一題變化題，例如第 1 關後測是 5 個洞、開到只剩一洞（答案 80%）。
- **時程**：每個階段標上日期，從 12/17 排到 12/23 交件，12/24 互評。

**[docs/requirements_checklist.md](docs/requirements_checklist.md)**：狀態已同步。剩下兩項要問老師：ZIP 要不要包含完整原始碼，以及個人反思能不能用 AI 協助整理（指引第 13 章和第 18 章說法不同）。第 C 節保留原本的 21 項建議當審查紀錄，開頭註明全部採納，調整內容見 PLAN 第 11.3 節。

**[docs/ai_log.md](docs/ai_log.md)**
- 加了工具清單，Claude 對話列在裡面。
- 格式範本改成指引附錄 B 的五組欄位。前幾筆的舊格式會在階段 1 匯出對話紀錄後補齊。
- 第 1 筆之三的「採納／拒絕」照你的內容填好，「驗證方式」留空給你。

**[docs/todo_for_me.md](docs/todo_for_me.md)（新增）**：把要你本人做的事依時間排好，包括 vibe coding 試玩回饋、外部協助、報告、簡報、影片、私密資料和要問老師的事。

**有三個數字是我訂的**，你想改可以直接說：
- 候選版標籤 `rc1` 預定 12/20 建立，給外部同學重跑和試用用。
- 後測的誤差倍數 ≤ 1.25 算「接近正確」，也就是猜測和正確答案差不到 25%。
- 涵蓋率實驗的合理範圍定在 93.5%–96.5%。

**commit 前要你處理的事**（[todo_for_me.md](docs/todo_for_me.md) 最上面）：
- 補上 Claude 對話用的模型版本，以及是否用付費方案。
- 決定文件和圖片的授權方式。我的建議：程式用 MIT，文件和原創圖片用 CC BY-NC 4.0。

建議的 commit 訊息：`plan: 專題規劃 v1.0`。這次 commit 會包含 `.gitignore` 的修改，以及 `docs/` 底下的四個檔案。

---

### 使用者

commit 前請做三個小修改：
1. 提案與里程碑的寫法改成中性描述：只寫「本專題於 2026-12-17 開始，
   12/17–12/20 壓縮開發」，不要寫「未參加里程碑」這類字樣。
   PLAN 第 8.2 節、第 11.3 節 7c，以及 requirements_checklist 第 15 章都同步修改
   （15-1 到 15-5 的狀態寫「專題於 12/17 開始」即可）。
2. ai_log 工具清單的 Claude 對話：模型 Claude Fable 5.2；Claude 訂閱方案（付費），未使用外部 API。
3. 授權方式：程式用 MIT；文件與原創圖片用 CC BY-NC 4.0。
改完告訴我，不要開始階段 1。

> 〔工具〕Bash：Find all places to update

> 〔工具〕Bash：Apply the three small revisions across docs

### Claude Code

三項都改好了。沒有開始階段 1，也沒有 commit。

1. **中性描述**
   - [PLAN.md](docs/PLAN.md) 第 8.2 節和第 11.3 節 7c 改成「本專題於 2026-12-17 開始，12/17–12/20 壓縮開發」。
   - [requirements_checklist.md](docs/requirements_checklist.md) 第 15 章的 15-1～15-5，狀態都改為「專題於 12/17 開始」。
2. **Claude 對話**：[ai_log.md](docs/ai_log.md) 工具清單已填上 Claude Fable 5.2、Claude 訂閱方案（付費）、未使用外部 API。PLAN 第 11.3 節也加了一列紀錄。
3. **授權**：PLAN 第 8.4 節寫明程式用 MIT，文件與原創圖片用 CC BY-NC 4.0。第 11.3 節加了一列紀錄，第 11.4 節「待確認」裡的授權項目已移除。

另外兩處順手更新：
- [todo_for_me.md](docs/todo_for_me.md) 的「補 Claude 對話資訊」和「決定授權方式」已打勾。
- ai_log 第 1 筆之三的「後續更新」下面，加了一段「commit 前再修改」，記錄這三項修改。

**需要你決定一處**：ai_log 第 121 行仍有「並註明本組未參加 11/12–12/11 的里程碑」，那是你上一輪指示的原文紀錄，所以我沒有改，而這次修改已經記在同一筆下面。如果你希望公開版完全不出現這句，我可以把它改成中性寫法。

這次 commit 會包含 `.gitignore` 和 `docs/` 底下四個檔案：`PLAN.md`、`requirements_checklist.md`、`ai_log.md`、`todo_for_me.md`。commit 訊息：`plan: 專題規劃 v1.0`。

---

### 使用者

第 121 行保留原文，不用改。

### Claude Code

好，第 121 行保留原文，沒有改動。

你 commit `plan: 專題規劃 v1.0` 之後告訴我，我再開始階段 1。
