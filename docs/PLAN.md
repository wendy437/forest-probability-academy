# 森林機率學院｜專題規劃書（PLAN）

> 115-1 程式設計與統計軟體　期末專題　第 05 組（一人一組；2026-12-18 由第 07 組改編）　成員：許伃萱
> 路線：遊戲與教育
> 版本：v1.2　日期：2026-12-20（v1.0 定案於 2026-12-17；v1.1、v1.2 修改內容見第 11.5 節）
> Repo（公開）：https://github.com/wendy437/forest-probability-academy
> 依據：課程《分組期末報告指引》v1.1；逐條對照見 `docs/requirements_checklist.md`

---

## 0. 專題概要

用原創卡通動物關卡測試使用者的機率直覺。每一關的流程固定為：

1. **先猜（前測）**：使用者回答一題數值猜測。
2. **模擬**：電腦用蒙地卡羅方法重複實驗，畫出逐步收斂的過程。
3. **對照理論值**：顯示精確理論值、模擬估計值、標準誤與 95% 信賴區間。
4. **貓頭鷹老師解釋**：呼呼老師用白話說明直覺為什麼會錯。
5. **變化題（後測）**：換一組參數再答一次，看理解是否能遷移。

**可檢驗的研究問題**：四類機率問題中，哪一類的直覺猜測與正確答案的誤差倍數最大？看完模擬與解釋後，同類型變化題的誤差是否變小？

| 關卡 | 範圍 | 角色 | 經典問題 | 前測題 | 後測變化題（答案） |
|---|---|---|---|---|---|
| 第 1 關 三個樹洞 | **必做** | 松鼠栗栗 | 蒙提霍爾（推廣到 n 洞） | n = 3，換洞贏的機率（%） | n = 5、開到只剩一洞（80%） |
| 第 2 關 森林生日派對 | **必做** | 森林動物們 | 生日問題（推廣到一年 d 天） | d = 365，至少幾隻才過半 | d = 100（13 隻） |
| 第 3 關 小熊集蜂蜜貼紙 | **必做** | 小熊蜜蜜 | 集點問題（n 種貼紙） | n = 6，平均要買幾罐 | n = 10（約 29.3 罐） |
| 第 4 關 狐狸偵探抓小偷 | **挑戰**（三關完成後加回） | 狐狸橘探長 | 貝氏定理（基本比率） | 小偷 1%，警報響了是小偷的機率（%） | 小偷 10%（約 67.9%） |

**範圍**（詳見 `docs/proposal.md`）
- **必做**：第 1–3 關（Python、R、交叉驗證、網頁），以及第 8 節的所有交件文件。
- **挑戰**：第 4 關「狐狸偵探抓小偷」（貝氏定理）。12/20 一度決定不做，同日改為「三關與整合完成、測試全過後再加回」，已完成（見 11.5 節）。
- **不做**：帳號登入、伺服器後端、收集或上傳任何使用者資料、音樂與音效。

**紀錄原則**：所有紀錄只寫真實發生的事。尚未發生的事（獨立重跑、試用、除錯）只放空白範本，等實際發生後再填。

---

## 1. 資料夾結構

### 1.1 Repo

```
forest-probability-academy/
├── README.md                 依指引第 8 章必備內容撰寫（見 8.4 節）
├── LICENSE                   程式授權（見 8.4 節）
├── CHANGELOG.md              版本變化（修正版區分：安全修補／錯誤訂正／新增功能）
├── .env.example              只有一行說明：本專題不需要任何金鑰或帳密
├── .gitignore                另加 .venv/、dist/、__pycache__/、.pytest_cache/、.claude/settings.local.json、.vscode/、site/media/*.mp4
├── .gitattributes            文字檔一律 LF（跨作業系統 SHA-256 一致）
├── .claude/skills/sim-validation/
│   └── SKILL.md              AI skill「模擬結果驗證」（7.1 節）
├── site/                     公開成果包原始檔；打包時整個複製成 G05/（1.2 節）
├── R/                        R 專案資料夾（renv 在這裡）
│   ├── forest_probability.Rproj  RStudio 點兩下開啟，工作目錄自動是 R/
│   ├── renv.lock、.Rprofile、renv/（library 不進 git）
│   ├── utils.R               共用：mc_summary()、write_lf_csv()、plot_convergence()、coverage_check()
│   ├── level1_monty.R、level2_birthday.R、level3_coupon.R、level4_bayes.R
│   ├── run_all.R             依序執行並寫出 session_info.txt
│   ├── output/               模擬結果 csv（進 git）
│   ├── figures/              圖檔 png
│   └── session_info.txt
├── python/
│   ├── requirements.txt      固定版本：pytest、markdown
│   ├── forest_prob/          monty.py、birthday.py、coupon.py、bayes.py、validate.py
│   ├── cross_validate.py     讀 R/output，與精確值比對 → python/output/cross_validation.csv
│   ├── build_site.py         複製 R 圖、產生 results_data.js、字幕 srt → vtt、把 docs 的 Markdown 轉成 site/docs/*.htm
│   ├── list_external_links.py  列出網站所有外部連結，交件前人工逐一點開
│   ├── export_transcript.py  匯出去識別化的 Claude Code 對話紀錄（不含 AI 思考內容）
│   ├── make_package.py       產生 dist/G05/、G05_manifest.csv、ZIP
│   ├── output/
│   └── tests/                見第 9 節；fixtures/ 放故意做壞的 csv
├── docs/                     原始文件（Markdown），由 build_site.py 轉成 site/docs/*.htm
│   ├── PLAN.md               本檔
│   ├── requirements_checklist.md  指引逐條對照
│   ├── todo_for_me.md        需要我本人親自做或填的事項（每階段更新）
│   ├── proposal.md           提案（附錄 A 格式）
│   ├── ai_log.md             AI 使用揭露（附錄 B 格式）
│   ├── transcripts/          去識別化對話紀錄
│   ├── prompt_quality.md     提示品質修訂前後評量
│   ├── debug_log.md          除錯與高風險輸出查核紀錄（只記真實事件）
│   ├── agent_workflow.md     AI 流程 ↔ commit 對照、人工決策點、各切片反思
│   ├── skill_usage.md        skill 使用案例
│   ├── vibe_coding.md        自然語言迭代原型紀錄
│   ├── data_notes.md         資料說明（8.1 節）
│   ├── test_report.md        測試報告（T01…格式）
│   ├── roles.md              分工與交叉檢查
│   ├── meeting_notes.md      決策日誌（自 2026-12-17 起）
│   ├── user_testing.md       試用紀錄（空白範本，實際試用後填寫）
│   ├── rerun_log.md          獨立重跑紀錄（空白範本，實際重跑後填寫）
│   ├── consent_notice.md     試用告知文字（簡短）
│   ├── licenses.md           引用與素材授權清單
│   ├── rubric.md             評分項目對照表（指引原文）
│   ├── final_check.md        交件前檢查表（含附錄 B 檢核 11 項）
│   └── img/                  vibe coding 前後截圖、流程圖原檔
└── AIReview/                 每位審查者一個 review_<審查者>.md ＋ summary.md
```

### 1.2 公開成果包（`site/` → 打包成 `G05/`，依指引第 14 章）

```
G05/
├── index.htm                 成果首頁（5.3 節）
├── game.htm                  關卡選單
├── level1_monty.htm、level2_birthday.htm、level3_coupon.htm、level4_bayes.htm
├── summary.htm               四關直覺誤差與前後測對照（資料只存在瀏覽器）
├── about.htm                 方法與結果：推導、SE、95% CI、收斂圖、涵蓋率、R 與 Python 比對
├── assets/
│   ├── css/style.css
│   ├── js/common.js、progress.js、results_data.js、level*.js、summary.js
│   └── img/                  角色圖（本人提供的 PNG；開發中以 SVG 暫代）、流程圖、R 圖（r_ 開頭）
├── report/                   G05_Report.docx、G05_Report.pdf（本人製作）
├── slides/                   G05_Slides.pptx、G05_Slides.pdf（本人製作）
├── media/                    G05_Video_Link.htm（影片頁：直接播放本地 MP4）、G05_Video.mp4（不進 git，交件時放入）、
│                             G05_Subtitles.srt、G05_Subtitles.vtt（由 srt 自動轉出，給播放器字幕用）、G05_Transcript.pdf
├── docs/                     提案、資料字典、決策日誌、分工、測試、AI 揭露、對話紀錄、授權清單、評分對照表等 .htm
└── repro/
    ├── reproduce.htm         README 摘要、重現步驟、repo 連結、交件版本標籤與 commit SHA
    └── data/                 公開示例資料（R 輸出 csv 複本）
G05_manifest.csv              與 G05/ 並列（8.3 節）
```

**檔名規則**：英文、數字、底線（`^[A-Za-z0-9_]+\.[A-Za-z0-9]+$`），`index.htm` 必須全小寫；由測試自動檢查。

**獨立運作**：成果包內所有 `src`、`href`、CSS `url()` 都必須指向 `G05/` 內部；不載入任何外部資源；唯一允許的外部連結是指向本專題 GitHub repo 和影片雲端位置的 `<a>` 超連結，而且只能當**補充**（見下一段）。網站不使用 `fetch`，R 結果由 `build_site.py` 轉成 `results_data.js`。

**本地檔案優先**（教師 2026-12-19 課程 FB 公告）：
- 成果影片 MP4 必須上傳到課程伺服器：放在 `media/G05_Video.mp4`，影片頁用 `<video>` 直接播放；雲端連結可以保留，但**不能只有雲端**。
- 簡報、書面報告與其他附件都要上傳，並提供**本地端連結**（成果包內的相對路徑）。
- 首頁與評分對照表的證據連結以成果包內的本地檔案為主；GitHub 連結只當補充。
- MP4 檔案太大，**不進 git**（`.gitignore` 排除 `site/media/*.mp4`），但列入 manifest（含 SHA-256）；交件模式測試檢查 MP4 與所有附件存在。
- 繳交前確認所有連結都能開啟：本地連結由測試自動檢查；外部連結（GitHub、雲端）由 `python/list_external_links.py` 列出後人工逐一點開，記在 `docs/final_check.md`。

**R 專案**：開啟 `R/forest_probability.Rproj` → `renv::restore()` → `source("run_all.R")`；所有 R 腳本以 `R/` 為基準使用相對路徑。

---

## 2. 每關的數學理論值與推導大綱

### 第 1 關　三個樹洞（蒙提霍爾，推廣到 n 個樹洞）

**故事**：松鼠栗栗把橡果藏在 n 個樹洞之一。你先選一個洞，知道答案的呼呼老師打開 k 個「沒有橡果」的洞（不會打開你選的洞），問你要不要換到剩下的某個洞。

**設定**：n ≥ 3，1 ≤ k ≤ n − 2；橡果位置均勻隨機；換的時候在剩下未開的洞中均勻隨機選一個。

**推導大綱**：
- 不換：第一次就選中的機率 = **1/n**（老師開洞不改變這件事）。
- 換：只有「第一次選錯」（機率 (n−1)/n）時才可能換中；這時橡果在剩下 n − 1 − k 個未開的洞之一，隨機換中機率 1/(n−1−k)。
- 所以 **P(換贏) = (n−1) / [n (n−1−k)]**。

| 情況 | 不換 | 換 |
|---|---|---|
| n = 3（k = 1，經典版） | 1/3 ≈ 0.3333 | **2/3 ≈ 0.6667** |
| n = 4, k = 1 | 1/4 | 3/8 = 0.375 |
| n = 5, k = 3（後測變化題） | 1/5 | 4/5 = 0.8 |
| n = 10, k = 8（開到只剩一個） | 1/10 | 9/10 |
| 一般 n, k = n − 2 | 1/n | (n−1)/n |

**網站預設**：老師開到只剩 1 個洞（k = n − 2）；進階模式可調 k。

**貓頭鷹老師白話**：「你一開始選對的機會只有 1/n，老師開洞是『幫你把錯的排掉』，那 (n−1)/n 的機會就集中到剩下的洞裡了。」

---

### 第 2 關　森林生日派對（生日問題，推廣到一年 d 天）

**故事**：派對來了 k 隻動物，森林的一年有 d 天。至少兩隻同一天生日的機率是多少？要幾隻才超過一半？

**設定**：生日在 d 天中獨立、均勻；忽略閏年。

**推導大綱**（用補集）：
- 全部不同天的機率 = d/d × (d−1)/d × … × (d−k+1)/d = ∏_{i=0}^{k−1} (d−i)/d。
- **P(至少一對同天) = 1 − ∏_{i=0}^{k−1} (d−i)/d**；k > d 時必為 1（鴿籠原理）。
- 「過半」門檻 k* = 使上式 ≥ 0.5 的最小 k。
- 近似：P ≈ 1 − exp(−k(k−1)/(2d))，因此 k* ≈ √(2d ln 2) ≈ 1.177√d（給貓頭鷹解釋用，不當作正式答案）。

| d | k* | P(k*) |
|---|---|---|
| 365 | **23** | 0.5073（k = 22 時 0.4757） |
| 100（後測變化題） | 13 | |
| 12 | 5 | |
| 7 | 4 | |
| 2 | 2 | 0.5 |

**貓頭鷹老師白話**：「不是要有人跟『你』同一天，而是『任何兩隻』同一天。23 隻動物可以配出 253 對，配對數比你想的多很多！」

---

### 第 3 關　小熊集蜂蜜貼紙（集點問題，n 種貼紙）

**故事**：每罐蜂蜜隨機附一張貼紙，共 n 種、機率相同。平均要買幾罐才能集滿？

**設定**：每罐貼紙獨立、均勻；n ≥ 1。

**推導大綱**：
- 已有 i 種時，下一罐是新貼紙的機率 = (n−i)/n，等到新貼紙的罐數是幾何分配，期望 n/(n−i)。
- 加總：**E[T] = Σ_{i=0}^{n−1} n/(n−i) = n·H_n**，H_n = 1 + 1/2 + … + 1/n。
- 變異數：**Var(T) = n² Σ_{i=1}^{n} 1/i² − n·H_n**（各段幾何分配變異數相加）。
- 另一個獨立推法（給 Python 交叉驗證）：容斥原理
  P(T ≤ t) = Σ_{j=0}^{n} (−1)^j C(n, j) (1 − j/n)^t，E[T] = Σ_{t≥0} P(T > t)。

| n | E[T] | SD(T) |
|---|---|---|
| 1 | 1 | 0 |
| 2 | 3 | |
| 6（網站預設） | **14.7** | 約 6.24 |
| 10（後測變化題） | 約 29.29 | 約 11.21 |

**貓頭鷹老師白話**：「前面幾張很快就到手，最後一張最難等——只剩 1 種沒集到時，平均要再買 n 罐！」

---

### 第 4 關　狐狸偵探抓小偷（貝氏定理）［挑戰；12/20 先刪除、三關完成後加回］

> 12/20 一度決定不做（meeting_notes ⑩），同日改為三關與整合完成後再加回（⑪），已實作（⑫）。

**故事**：森林裡 1% 的動物是盜賊。狐狸橘探長的偵測器「準確率 95%」。警報響了，眼前這隻真的是小偷的機率？

**設定（網頁與報告都必須明寫這個定義）**：「準確率 95%」解讀為
- **敏感度** P(響 | 小偷) = 0.95：小偷有 95% 會響；
- **偽陽性率** P(響 | 無辜) = 0.05：無辜者有 5% 會誤響（等同特異度 0.95）。

**推導大綱**：
- P(響) = 0.95 × 0.01 + 0.05 × 0.99 = 0.059。
- **P(小偷 | 響) = 0.0095 / 0.059 = 19/118 ≈ 0.1610（約 16%）**。
- 自然頻率版：10,000 隻動物中 100 隻盜賊 → 95 隻響；9,900 隻無辜 → 495 隻誤響；響的共 590 隻，真小偷 95 隻 → 95/590。
- 後測變化題：盜賊比例 10% → 0.095 / (0.095 + 0.045) = 19/28 ≈ 0.6786。
- 延伸：兩次警報都響 → 事前勝算 1/99 × 概似比 19 × 19 → **P = 361/460 ≈ 0.7848**。
  **假設：在已知是否為小偷的條件下，兩次警報互相獨立**；網頁與報告都要註明。若兩次偵測會犯同樣的錯，實際機率會比這個低。
- 網站可調：盜賊比例、敏感度、偽陽性率、連續響的次數（1–3）。
- **模擬的樣本數**：R 每個情境讓 200,000 隻動物經過，只看警報響的那些；估計值的 SE 用「警報響的次數」當 N（csv 的 `n_sim`），`k` 欄記連續響的次數 m。
- **Python 的獨立方法**：自然頻率表——取讓每一格都是整數的動物總數，逐格數出隻數再相除（精確分數），不直接套貝氏公式。
- 邊界：小偷比例 0 → 0；完美警報器（敏感度 1、誤報率 0）→ 1。

**貓頭鷹老師白話**：「小偷太少了！99% 的無辜動物就算只有 5% 誤響，人數也比真小偷多，所以警報響時多半是誤會。」

---

## 3. 模擬與統計方法

| 項目 | 做法 |
|---|---|
| 亂數種子 | R `set.seed(115007)`，每支關卡腳本開頭各設一次；Python 模擬 `random.Random(20261217)` |
| 亂數方法 | R 記錄 `RNGkind()`（預設 Mersenne-Twister／Inversion／Rejection）；Python `random` 為 MT19937；網站 JS `Math.random()` 無法設種子，網站即時模擬屬**不可重現**步驟 |
| 模擬次數 | 第 1–3 關每個情境 N = 10,000；第 4 關每個情境 200,000 隻動物（N 為其中警報響的次數） |
| 比例的標準誤 | SE = √(p̂(1 − p̂)/N) |
| 平均的標準誤 | SE = s/√N（第 3 關） |
| 95% 信賴區間 | p̂ ± 1.96·SE |
| 收斂圖 | x 軸：模擬次數；y 軸：累積估計值；虛線：理論值；灰帶：理論值 ± 1.96·SE(i) |
| **涵蓋率實驗** | 四關各重複 M = 1,000 次「N = 1,000 的模擬＋95% CI」，計算 CI 包含理論值的比例，並畫出涵蓋率隨重複次數變化的圖；合理範圍 93.5%–96.5% |
| 圖表規範 | 標題或說明含圖號、變數、單位、N、資料來源（本組模擬，commit）；色盲友善配色，不只靠紅綠色區分 |

**R 輸出 csv 統一欄位**（長格式；欄位字典見 `docs/data_notes.md`）：

```
level, scenario, n, k, d, n_sim, estimate, se, ci_low, ci_high, theory, seed
```

---

## 4. R 與 Python 的分工與銜接

| | R（主要分析） | Python（獨立驗證與打包） |
|---|---|---|
| 任務 | 蒙地卡羅模擬、SE、CI、收斂圖、涵蓋率實驗 | 用**不同方法**重算理論值、交叉驗證 R、產生網站資料與成果包 |
| 方法 | for 迴圈 + `sample()` | `fractions.Fraction` 精確分數、`itertools` 窮舉、容斥原理 |
| 套件 | 只用 base R | 標準函式庫＋pytest＋markdown（文件轉 HTML） |
| 輸入 | 參數（n、k、d、N、種子） | `R/output/*.csv` |
| 輸出 | `R/output/*.csv`、`R/figures/*.png`、`session_info.txt` | `cross_validation.csv`、`site/assets/js/results_data.js`、`site/docs/*.htm`、`dist/` |
| 環境 | renv | 虛擬環境 `.venv`（不進 git）＋ `requirements.txt` |
| 檢查 | `stopifnot()` | pytest |
| 註解 | 繁體中文，初學者看得懂 | 繁體中文 docstring |

**銜接流程**：`run_all.R` → `R/output/*.csv`、`R/figures/*.png` → `cross_validate.py` → `cross_validation.csv` → `build_site.py` → `site/` → `make_package.py` → `dist/G05/`、`G05_manifest.csv`、ZIP。README 與 about 頁附流程圖。

**各關 Python 的獨立方法**

| 關卡 | 方法 |
|---|---|
| 1 | 窮舉所有（橡果位置, 首選, 老師開哪些洞, 換到哪個洞）組合並加權，n = 3…7 |
| 2 | 精確分數乘積；d = 4、k ≤ 5 完全窮舉 |
| 3 | 精確 n·H_n ＋ 容斥原理求 E[T]，兩法互相比對 |
| 4 | 精確分數公式 ＋ 自然頻率表（整數計數） |

**交叉驗證規則**（`forest_prob/validate.py`，skill 與測試共用）
- 一般列：Python 精確值落在 R 估計值 ± 4·SE 之內。
- SE = 0 的列（理論機率為 0 或 1，如生日 k ≤ 1 或 k > d；集點 n = 1）：要求完全相等。
- 連接鍵：level＋scenario＋參數；報告未配對列數與重複鍵。
- 另外報告理論值是否落在 95% CI 內（約 5% 不包含屬正常，不當作測試失敗）。

**環境**：Windows 11、R 4.3.3（不在 PATH 上，以完整路徑呼叫 Rscript）、Python 3.10.1。

---

## 5. 網站規劃

### 5.1 原則
- 純前端 HTML＋CSS＋原生 JavaScript；雙擊 `index.htm` 或上傳到伺服器都能執行；UTF-8、相對路徑。
- 手機與桌機皆可操作：viewport、單欄 RWD、按鈕至少 44×44 px、不依賴 hover、375 px 寬度測試。
- 無障礙：每張圖都有 alt 文字、連結文字能看出目的、高對比、色盲友善配色。
- 自製角色：呼呼老師（貓頭鷹）、栗栗（松鼠）、蜜蜜（小熊）；本人以 ChatGPT 生成 PNG，開發中先用 SVG 暫代；來源與工具寫在 `docs/licenses.md`。
- 輸入防呆：參數範圍限制（如 n 為 3–20、模擬次數上限 50,000），錯誤輸入時呼呼老師提示，不當掉。

### 5.2 關卡頁流程
前測 → 模擬（收斂圖）→ 對照（理論值、估計值、SE、95% CI）→ 呼呼老師解釋 → 後測變化題 → 「到總結頁看看」。

### 5.3 成果首頁 `index.htm`（自行設計，教師未規定樣版）
版面乾淨：
1. **最上方**：作品名稱、一段作品介紹、大的「開始遊戲」按鈕（→ `game.htm`）。
2. **8 張簡短卡片**（指引第 10 章必備區塊），每張兩三行，細節連到內頁：

| 卡片 | 卡片內容 | 連到 |
|---|---|---|
| 專題摘要 | 150–250 字：組別、題目、使用者、痛點、方法、主要成果與限制 | `docs/proposal.htm` |
| 成員與分工 | 許伃萱（一人一組）、負責項目、審查人 | `docs/roles.htm` |
| 作品展示 | 遊戲入口、操作說明、主要圖表、測試摘要 | `game.htm`、`about.htm`、`docs/test_report.htm` |
| 報告與媒體 | Word／PDF 報告、PPTX／PDF 簡報、影片（本地 MP4 直接播放；雲端連結為補充）、字幕與文字稿 | 全部連到成果包內的 `report/`、`slides/`、`media/` 本地檔案（未上傳時顯示「尚未上傳」） |
| 程式與資料 | 重現步驟、交件版本與 commit、README、資料來源、字典與授權；GitHub repo 為補充 | `repro/reproduce.htm`、`repro/data/`、`docs/data_notes.htm`（GitHub 連結列在最後） |
| 合作歷程 | 決策日誌、版本變化、分工紀錄 | `docs/meeting_notes.htm`、`docs/changelog.htm` |
| AI 協作 | 工具清單、流程圖、skill、公開對話紀錄、人為決策、驗證與修正 | `docs/ai.htm`（AI 協作總覽頁） |
| 公開與引用 | 引用來源、素材授權、公開範圍、更新日期、已知問題 | `docs/licenses.htm` |

3. **頁尾**：評分項目對照表連結（`docs/rubric.htm`）、更新日期、交件版本。

### 5.4 評分項目對照表 `docs/rubric.htm`
內容為指引第 16 章教師評分 7 構面與第 17 章同儕評分 6 構面的**原文**，逐項連到本組證據（草案見 `docs/requirements_checklist.md` 第 B 節）。

---

## 6. 主軸：直覺誤差與前後測（`summary.htm`）

- **誤差倍數** = max(g / t, t / g)（g 為猜測、t 為正確答案；1 表示完全猜中），並標示「高估」或「低估」。猜測值必須 > 0（機率題 1%–100%，數量題至少 1）。
- **前後測**：每關記錄前測與後測的誤差倍數；後測誤差倍數 ≤ 1.25 視為「接近正確」。
- **基準**：常見直覺答案（第 1 關 50%、第 2 關約 183 隻、第 3 關 n 罐）作為對照線。
- **頁面**：各關前測誤差倍數的橫條圖（由大到小）、前後測對照表、呼呼老師依錯最多的關卡給總結；未玩過的關卡顯示「尚未挑戰」。
- **隱私**：資料只存在使用者瀏覽器的 `localStorage`（鍵名 `fpa_guesses_v1`），不上傳、不蒐集、不使用 cookie；網站沒有任何網路請求；提供「清除我的紀錄」按鈕；無法使用 localStorage 時改存記憶體並提示。
- **試用紀錄**：3–5 位同意參與的試用者，看完告知文字後試玩，由本人以匿名方式彙整各關前後測誤差倍數與困惑點，寫入 `docs/user_testing.md`。只做描述，不宣稱因果；不記錄姓名與學號。

---

## 7. AI 協作與證據

### 7.1 AI skill「模擬結果驗證」（sim-validation）
- **位置**：`.claude/skills/sim-validation/SKILL.md`；所需腳本 `python/cross_validate.py`、`python/forest_prob/validate.py`；範例 `python/tests/fixtures/`。
- **SKILL.md 欄位**（依指引第 6 章）：名稱與用途、使用時機、輸入欄位、執行步驟、輸出格式、禁止事項、驗證方式與失敗處理、放置位置與啟用方法（在 Claude Code 中以 `/sim-validation` 呼叫）。
- **執行步驟**：檢查 csv 欄位、型別、缺值、重複鍵 → 檢查數值範圍與 CI 順序 → 執行交叉驗證（含 SE = 0 規則）→ 確認圖檔存在且檔名合規 → 輸出 Markdown 驗證報告。
- **禁止事項**：只做檢查與提醒，**不宣告統計結論正確**；遇到異常**立即停止並回報**，不繼續產生圖表或網站資料。
- **使用案例**：

| 案例 | 時機 | 類型 |
|---|---|---|
| 1 | 第 1 關 R 模擬完成後 | 一般 |
| 2 | 第 2 關 R 模擬完成後 | **邊界**：k ≤ 1（機率 0）、k > d（機率 1），SE = 0 |
| 3 | 第 2 關之後 | **異常**：fixtures 中的壞 csv（缺欄、估計值 > 1、CI 顛倒、seed 不符、重複鍵） |

- **證據**：`docs/skill_usage.md`（日期、輸入、skill 輸出、結論、commit）。

### 7.2 Vibe coding
- 對象：第 1 關網頁。AI 產生 v1 → commit → 本人手機試玩、以自然語言回饋 → AI 修改 → 本人再手動調整（若有）→ commit。
- `docs/vibe_coding.md` 記錄每輪：需求原文、生成版本 commit、人工修改內容、測試前後差異、GitHub compare 連結、前後截圖。

### 7.3 AI agent 流程（Define → Plan → Review → Code → Test → Reflect）
- 每步對應 commit，前綴：`define:`、`plan:`、`review:`、`feat:`、`test:`、`fix:`、`reflect:`，以及 `vibe:`、`docs:`、`chore:`、`release:`。
- `docs/agent_workflow.md`：每個切片一張表（階段｜做了什麼｜**人工決策點**｜commit｜證據），切片結束寫「反思」（修正紀錄、通過條件、剩餘限制、下次工作）。
- 流程圖（SVG）放在 `docs/img/` 與網站 AI 協作頁。
- commit 由本人執行，或由本人明確授權 AI 執行；AI 每階段提供建議的 commit 訊息。

### 7.4 AI 使用揭露（指引第 6 章與附錄 B）
- `docs/ai_log.md` 依附錄 B 五組欄位：工具與任務（日期、工具／模型、操作者、任務、費用或 API 依賴）、輸入與回應（提示原文、資料類型、主要回應、對話或檔案連結）、人類判斷（原先想法、接受／修改／拒絕及理由）、驗證與修正（獨立證據、預期與實際、修改前後及 commit）、公開處理（刪除的個資類型、公開摘要與私密紀錄位置）。
- 工具清單：Claude Code（Claude Opus 5.5，訂閱方案付費，未使用外部 API）；Claude 對話（claude.ai，用於題目發想、多顧問討論、規劃審查）。
- 對話紀錄：`export_transcript.py` 匯出 Claude Code 對話，刪除 email、本機使用者路徑等個資，**不含 AI 思考內容**，轉成 HTML，並註明刪節範圍。Claude 對話（claude.ai）的紀錄由本人整理後放入。
- `docs/prompt_quality.md`：挑 2–3 個提示，用附錄 B 五面向（各 0–2 分）比較修訂前後。
- `docs/debug_log.md`：附錄 B 除錯範本；至少一筆真實的錯誤修正或高風險輸出查核，不杜撰。
- 安裝套件、刪除檔案、網路傳送、release 等操作，AI 執行前先取得本人確認。

### 7.5 AI 審查
- `AIReview/review_claude_chat.md`：Claude 對話的規劃審查（2026-12-17，已發生）。
- 階段 7 再安排至少一位審查者審查程式與網站；`AIReview/summary.md` 整合發現、處理結果與未處理理由。

---

## 8. 交件項目

### 8.1 `docs/data_notes.md`
1. **參數來源**：365 天、1% 盜賊比例、95% 敏感度等皆為教學用假設情境，非真實觀測。
2. **每個資料檔**（R 各關 csv、cross_validation.csv、試用彙整）的必填內容：來源與權利（提供者＝本組程式、產生 commit、授權）、蒐集與樣本（母體＝模型假設、分析單位＝一次模擬試驗、N）、資料字典（欄位定義、型態、單位、編碼、缺失值規則、敏感性）、整合方式（連接鍵、未配對比例、重複鍵）、品質紀錄（列數、異常值檢查結果；輸出一律由程式重跑產生）。
3. **亂數**：種子、模擬次數、亂數方法；確定性步驟（R、Python）與不可重現步驟（網站即時模擬）。
4. **資料快照**：每個 csv 的 SHA-256 與產生它的 commit。
5. **R 與 Python 比對表**。
6. **試用紀錄摘要**（實際試用後）。
7. **限制**：模型假設（均勻、獨立、忽略閏年、條件獨立）、蒙地卡羅誤差、試用樣本小且非隨機。

### 8.2 其他文件
- `docs/proposal.md`：附錄 A 九個欄位、方案比較（基準：只給公式與答案的靜態說明 vs 本作品的互動流程；精確計算 vs 模擬）、成功指標、必做／不做、五個自問、風險與備案。日期寫 2026-12-17，並說明「本專題於 2026-12-17 開始，12/17–12/20 壓縮開發」。
- `docs/roles.md`：本人兼任四個工作角色；每個角色列出交叉檢查方式（AI 審查、外部同學重跑或試用）與證據。
- `docs/meeting_notes.md`：依指引欄位的決策日誌，**自 2026-12-17 起如實記錄**，不補寫過去週次。
- GitHub Issues 與 Milestones 當任務清單，commit 引用 issue 編號（建立前先取得本人同意）。
- `docs/test_report.md`：T01、T02… 格式（測試編號、輸入與預期、實際結果與證據、判定與處理）。
- `docs/consent_notice.md`：簡短試用告知（目的、只記匿名答題結果、可隨時停止、不影響任何權益、聯絡方式）。
- `docs/licenses.md`：程式、資料、圖片、字型（只用系統字型）、音樂（無）、影片的來源與授權；引用文獻。
- `docs/final_check.md`：指引第 14 章交件前交叉確認＋附錄 B 檢核 11 項。

### 8.3 Release、ZIP、manifest
- **候選版**：12/20 建立 `rc1` 標籤，供外部同學重跑與試用。
- **交件版**：修正完成後建立 `final-v1.0` 標籤與 GitHub Release，記下 commit SHA；之後若再修正用 `final-v1.1`，並在 CHANGELOG 區分安全修補、錯誤訂正、新增功能。
- **ZIP**：`115-1_StatSoft_G05_Final_v1.zip`，根目錄為 `G05/` 與 `G05_manifest.csv`。原始碼備份暫以 GitHub Release 的 `final-v1.0` 原始碼 ZIP 提供；ZIP 是否需內含完整原始碼待向教師確認。
- **`G05_manifest.csv` 欄位**：`檔名,用途,版本,公開或受限,相對路徑或穩定連結,SHA-256,備註`。受限項目（個人反思、同意書）也列出，註明「受限」、理由與存放位置（教師私密收件區）；MP4 列本地相對路徑 `G05/media/G05_Video.mp4` 與 SHA-256（不進 git，由 `make_package.py` 從本機檔案計算），雲端連結寫在備註當補充。
- **驗收**：ZIP 解壓到空資料夾後開啟 `index.htm`，核對每個連結（含 MP4 能在網頁直接播放）；上傳課程伺服器後再逐一點開所有本地連結與外部連結；以另一個帳號測試雲端影片權限。

### 8.4 README 與公開前檢查
- README：專題問題、功能範圍、成員與責任、示範入口、資料來源與授權；作業系統與 R／Python 版本、環境建立（renv、venv）與執行順序；最小示例（輸入、預期輸出、容差、大致執行時間）；完整重跑方式；不需網路或 API、無成本；離線備援（網站可離線開啟）；已知問題；測試方法。
- `.env.example`、`docs/licenses.md`。
- 授權：程式採 **MIT**（`LICENSE`）；文件與原創圖片採 **CC BY-NC 4.0**（寫在 `docs/licenses.md` 與網站「公開與引用」頁）。
- 交件前掃描 Git 歷史，確認沒有帳密或個資。

---

## 9. 測試清單

### 9.1 Python pytest（自動）

**test_monty.py**
- [ ] n = 3：換 = 2/3、不換 = 1/3；n = 4, k = 1：3/8；n = 4, k = 2：3/4；n = 5, k = 3：4/5
- [ ] k = n − 2 時，換 + 不換 = 1
- [ ] 窮舉 = 公式（n = 3…7，所有合法 k）
- [ ] 邊界：n = 3 是最小合法值
- [ ] 異常：n < 3、k = 0、k > n − 2 → `ValueError`；n 非整數 → `TypeError`
- [ ] 模擬：固定種子可重現；N = 20,000 時與理論差距 < 4·SE

**test_birthday.py**
- [ ] k = 0、1 → 0；d = 365：k = 22 → 0.4757、k = 23 → 0.5073；k* = 23
- [ ] k > d → 1；d = 1, k = 2 → 1
- [ ] k*：d = 2 → 2、d = 7 → 4、d = 12 → 5、d = 100 → 13
- [ ] 窮舉（d = 4, k = 0…5）= 公式；機率隨 k 單調不減
- [ ] 異常：d ≤ 0、k < 0、非整數 → 例外

**test_coupon.py**
- [ ] n = 1 → 1；n = 2 → 3；n = 6 → 147/10；變異數 n = 1 → 0、n = 6 → 38.99
- [ ] 容斥原理 E[T] = n·H_n（n = 1…10，誤差 < 1e-9）
- [ ] P(T ≤ t)：t < n 時為 0，t 增大趨近 1
- [ ] 異常：n = 0、負數、非整數 → 例外

**test_bayes.py**（12/20 一度取消，加回後實作）
- [x] 1% → 19/118；10% → 19/28；連響兩次 → 361/460
- [x] 自然頻率表數出的答案 = 貝氏公式；每 10,000 隻：100 隻小偷 95 響、9,900 隻一般動物 495 誤響
- [x] 邊界：小偷比例 0 → 0、完美警報器 → 1
- [x] 異常：機率超出 [0, 1]、警報永遠不會響、m 非正整數 → 例外

**test_cross_validation.py**
- [ ] 已完成關卡的 csv 存在、欄位正確、無缺值、無重複鍵
- [ ] 一般列差距 ≤ 4·SE；SE = 0 的列完全相等（邊界）
- [ ] `ci_low ≤ estimate ≤ ci_high`
- [ ] fixtures 壞 csv → 回報對應錯誤並停止（異常）

**test_site_files.py**
- [ ] `index.htm`、`game.htm`、`summary.htm`、`docs/rubric.htm` 存在；檔名符合規則，`index.htm` 全小寫
- [ ] 每個 .htm 為 UTF-8、有 `<meta charset="UTF-8">` 與 viewport
- [ ] 所有本地參照都在 site/ 內且檔案存在；不載入外部資源；外部 `<a>` 只允許本專題 repo 與影片雲端網址，且首頁每張卡片至少有一個本地連結
- [ ] JS 不含 `fetch(`、`XMLHttpRequest`、`sendBeacon`、`WebSocket`、`document.cookie`；HTML 無 `<form action=`
- [ ] 每個 `<img>` 都有非空 alt
- [ ] 首頁含 8 個必備區塊（以固定 id 檢查）與 rubric 頁尾連結
- [ ] `report/`、`slides/`、`media/` 的交件檔案（報告 PDF／Word、簡報 PDF／PPTX、MP4、字幕 srt／vtt、文字稿 PDF）：開發期間允許缺少，交件模式（`FPA_RELEASE=1`）必須存在，MP4 必須是有效的 MP4 檔
- [ ] 首頁直接連到每個交件檔案的本地路徑；影片頁有 `<video>` 播放本地 MP4（不能只有雲端連結）
- [ ] `site/media/*.mp4` 被 `.gitignore` 排除（不進 git）
- [ ] 網站與交件檔名不得再出現 G07（2026-12-18 改為 G05）

**test_no_secrets.py**
- [ ] 掃描文字檔不得有 `password=`、`passwd`、`api_key`、`secret=`、`token=`、`-----BEGIN`；不得有 email 位址（允許清單除外）
- [ ] 沒有 `.env`、`.Renviron`、`.httr-oauth`、`.claude/settings.local.json`

**test_package.py**（交件階段）
- [ ] `G05_manifest.csv` 欄位與指引一致；每個公開檔案都在清單中，SHA-256 相符；受限項目有理由與位置
- [ ] manifest 含 `G05/media/G05_Video.mp4` 與其 SHA-256
- [ ] ZIP 解壓後重跑 test_site_files 的連結檢查

### 9.2 R 內建檢查（`stopifnot`）
- [ ] 機率在 [0, 1]；SE ≥ 0；CI 下界 ≤ 上界；同種子重跑結果相同；csv 欄位符合規格
- [ ] 涵蓋率落在 93.5%–96.5%

### 9.3 人工測試（結果寫入 `docs/test_report.md`）
- [ ] 桌機 Chrome／Edge 與手機實機，完整走過必做關卡與總結頁
- [ ] 錯誤輸入：空白、文字、負數、0、超大數字、n = 2 → 友善提示
- [ ] JS 理論值與 Python 精確值一致（每關抽查 2 組）
- [ ] summary.htm：誤差倍數手算核對；清除紀錄；重新整理後紀錄仍在
- [ ] 開發者工具 Network：全程無網路請求
- [ ] 上傳課程伺服器後重測：MP4 能直接播放、所有本地與外部連結都能開啟（外部連結清單由 `list_external_links.py` 產生）；另一帳號測試雲端影片權限

---

## 10. 完成順序與時程

截止：**12/24 上課互評前**。目標 12/20（日）完成，12/21–12/23 修正。每階段結束：更新 `ai_log.md`、`todo_for_me.md` 與相關證據 → 本人確認 → commit。

| 日期 | 階段 | 內容 |
|---|---|---|
| 12/17（四） | **0 規劃** | PLAN v1.0、要求對照清單、ai_log、todo_for_me（本階段） |
| 12/17（四） | **1 環境與共用骨架** | `.gitignore` 補項、`.env.example`、LICENSE、CHANGELOG；`.Rproj`、renv、`R/utils.R`；`.venv`、requirements、`test_site_files.py`、`test_no_secrets.py`；site 結構、`style.css`、`common.js`、`progress.js`、`index.htm`（8 張卡片骨架）、`game.htm`、`summary.htm` 骨架、呼呼老師 SVG；SKILL.md；README 骨架；`proposal.md`、`meeting_notes.md`（12/17 起）、`roles.md`、`consent_notice.md`、`rubric.md`、`licenses.md`；各證據檔空白範本；`AIReview/review_claude_chat.md`；`export_transcript.py` 並匯出階段 0 對話；ai_log 換新格式並補齊前幾筆 |
| 12/17–18 | **2 第 1 關切片** | ① Python＋測試 → ② R 模擬、收斂圖、涵蓋率 → ③ 交叉驗證＋skill 案例 1 → ④ `build_site.py`、關卡頁、松鼠 SVG、前後測、summary 接上 → ⑤ vibe coding（本人試玩回饋）→ ⑥ 更新 data_notes、test_report、agent_workflow（含反思） |
| — | 檢查點 | 本人確認第 1 關流程可行 |
| 12/18（五） | **3 第 2 關切片** | 同 ①–④；skill 案例 2（邊界）、案例 3（異常） |
| 12/18–19 | **4 第 3 關切片** | 同 ①–④ |
| 12/19（六） | **5 整合與文件** | about 頁、summary 完成、`docs/ai.htm` 與流程圖、`run_all.R`＋`session_info.txt`＋`renv::snapshot()`、data_notes、test_report、README 完稿、docs 轉 HTML |
| 12/20 | 檢查點 | 第 4 關先刪除；三關與整合完成、測試全過後加回（Python、R、交叉驗證、關卡頁） |
| 12/20（日） | **7 AI 審查與候選版** | AI 審查 → `AIReview/summary.md` → `fix:`；`make_package.py`、manifest；`rc1` 標籤 |
| 12/21–23 | **8 外部驗收與修正** | 外部同學獨立重跑（rerun_log）、3–5 位試用者（user_testing）、修正、填寫除錯紀錄；本人完成報告、簡報、影片（MP4 放 `site/media/`）與字幕 |
| 12/23 | **9 交件** | `final_check.md` 全部打勾 → `final-v1.0` 標籤與 Release → ZIP → 上傳課程伺服器（含 MP4 與所有附件）→ 逐一點開所有連結重測 |
| 12/24 | — | 上課互評 |

---

## 11. 決定紀錄

### 11.1 第一輪決定（2026-12-17）

| # | 事項 | 決定 |
|---|---|---|
| 1 | `.gitignore` 的 `docs/` | 已刪除，docs/ 必須進版本控制 |
| 2 | renv 位置 | 放在 `R/` 內，另建 `.Rproj`；README 寫清楚 `renv::restore()` 步驟 |
| 3 | 第 1 關預設 | 老師開到只剩一個洞（k = n − 2），進階模式可調 k |
| 4 | 「準確率 95%」 | 敏感度 95%、偽陽性率 5%；網頁與報告寫清楚；兩次警報註明互相獨立 |
| 5 | 角色名稱 | 呼呼老師、栗栗、蜜蜜、橘探長 |
| 6 | `AIReview/` 格式 | Markdown，每位審查者一個檔案，另加整合摘要 |

### 11.2 Claude 對話規劃審查（2026-12-17，全部採納）

| # | 審查意見 | 結果 |
|---|---|---|
| 1 | 完成順序改為垂直切片 | 第 10 節 |
| 2 | 加入 AI skill、vibe coding、AI agent 流程與證據 | 第 7 節 |
| 3 | 加入 data_notes、評分對照表、release／ZIP／manifest、site/ 獨立運作 | 第 1、5、8 節 |
| 4 | 加入四關主軸與 summary.htm | 第 6 節 |

### 11.3 對照課程指引後的決定（2026-12-17）

| # | 事項 | 決定 |
|---|---|---|
| 1 | repo 公開 | 是（Public） |
| 2 | 截止時間 | 12/24 上課互評前（教師 12/17 課堂說明指引時程表僅供參考）；目標 12/20 完成，12/21–12/23 修正 |
| 3 | 網頁樣版 | 教師未規定設計，自行設計，但包含指引規定的 8 個區塊 |
| 4 | 公開署名 | 許伃萱 |
| 5 | AI 工具 | Claude Code 使用 Claude 訂閱方案（付費），未使用外部 API；另列 Claude 對話（claude.ai），用途為題目發想、多顧問討論、規劃審查 |
| 6 | 外部協助 | 1 位同學獨立重跑、3–5 位試用者，人選待定，實際發生後才記錄 |
| 7 | 修訂建議 G-01～G-21 | 全部採納，並做以下調整 |
| 7a | 首頁 | 作品介紹＋「開始遊戲」在最上方，8 個區塊用簡短卡片，細節連到內頁；評分對照表放 docs 內頁，首頁頁尾連結 |
| 7b | 學習成效 | 每關加變化題做前後測；試用紀錄只做描述；告知文字簡短 |
| 7c | 提案 | 日期寫 2026-12-17；說明「本專題於 2026-12-17 開始，12/17–12/20 壓縮開發」 |
| 7d | 決策日誌 | 自 12/17 起如實記錄，不補寫過去週次 |
| 7e | 紀錄原則 | 只寫真實發生的事；未發生的先留空白範本 |
| 7f | 範圍 | 必做第 1–3 關與所有交件文件；第 4 關可選 |
| 7g | 本人待辦 | 集中列在 `docs/todo_for_me.md`，每階段更新 |
| 8 | skill 名稱 | sim-validation |
| 9 | ZIP 與 manifest | 依指引：`115-1_StatSoft_G07_Final_v1.zip`、`G07_manifest.csv` |
| 10 | Claude 對話 | 模型 Claude Fable 5.2；Claude 訂閱方案（付費），未使用外部 API |
| 11 | 授權 | 程式 MIT；文件與原創圖片 CC BY-NC 4.0 |

### 11.5 第二輪調整（2026-12-18～12-20）

| # | 日期 | 事項 | 決定 |
|---|---|---|---|
| 1 | 12/18 | 組別 | 教師重新編組，改為**第 05 組**（一人組，課程網頁 2026-12-18 更新）。成果包、manifest、ZIP（`115-1_StatSoft_G05_Final_v1.zip`）、報告／簡報／影片檔名、網站、文件與測試一律改用 G05；R 亂數種子 115007 是組別變更前訂的，不改。上方 11.1～11.3 的 G07 為當時原文 |
| 2 | 12/19 | 本地檔案（教師課程 FB 公告） | MP4 上傳課程伺服器並提供本地連結（雲端可保留但不能只有雲端）；簡報、報告與附件都有本地連結；繳交前確認所有連結可開啟。MP4 放 `site/media/`、網頁直接播放、不進 git、列入 manifest；證據連結以本地檔案為主，GitHub 為補充（見第 1.2 節「本地檔案優先」） |
| 3 | 12/20 | 第 4 關 | **確定不做**（原為可選）。範圍為第 1–3 關與所有交件文件；網站移除第 4 關入口與總結列 |
| 3a | 12/20 | 第 4 關（v1.2） | 本人改為「三關與整合完成、測試全過後再加回，遇到問題就保留三關版本」（meeting_notes ⑪）。三關完成後加回並完成：`bayes.py`＋`test_bayes.py`、`level4_bayes.R`（涵蓋率 0.959）、交叉驗證 5/5、`level4_bayes.htm`；網站、提案與本文件的範圍改回四關（⑫） |
| 4 | 12/20 | 換行 | 新增 `.gitattributes`（文字檔一律 LF）；R 以 `write_lf_csv()` 寫 LF 的 csv，讓不同作業系統下載後 SHA-256 一致 |

### 11.4 待確認
- ZIP 是否需內含完整原始碼（向教師確認；確認前以 GitHub Release 原始碼 ZIP 提供）。
- 個人反思可否用 AI 協助整理（指引第 13 章與第 18 章說法不同，向教師確認）。
