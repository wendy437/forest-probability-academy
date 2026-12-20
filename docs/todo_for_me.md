# 我的待辦清單（需要本人親自做或親自填）

> 第 05 組　許伃萱（2026-12-18 由第 07 組改編）
> 由 Claude Code 更新；完成的項目打勾並保留，方便回顧。本檔是內部待辦，不轉成網頁。
> 最後更新：2026-12-20（連續作業模式完成第 2、3 關與整合之後）

---

## A. 先做：看成果、push

- [ ] **用 GitHub Desktop push**：從 `0d73401` 到最新一個 commit（12/20 連續作業共新增 20 多個 commit，`git log --oneline` 可看）
- [ ] 瀏覽一次 git diff 或下列頁面，能用自己的話說明 AI 做了什麼：
  - 網站：`site/index.htm` → 開始遊戲 → 四關（第 4 關是 12/20 加回的挑戰關）；`site/summary.htm`；`site/about.htm`；`site/docs/index.htm`（文件總覽）；`site/repro/reproduce.htm`
  - 文件：`docs/ai.md`（AI 協作總覽）、`docs/agent_workflow.md` 最後一張表與「反思」

## B. 試玩驗證與 vibe coding（12/20 起集中處理）

- [ ] **用手機和電腦試玩四關＋總結頁**（從首頁 → 開始遊戲）。特別注意：
  - 第 4 關：「準確率 95%」拆成敏感度與誤報率的說明是否清楚；巡邏表（2×2）在手機上是否看得懂
  - 手機 375 px：表格在窄螢幕是否擠在一起、按鈕好不好按（我只能用約 500 px 寬的無頭瀏覽器截圖，測試報告 T09 待測）
  - 第 2 關「一直邀請到撞生日」、第 3 關「一直買到集滿」的速度和清單長度是否合適
  - 總結頁的橫條圖看不看得懂（對數刻度、橘色對照線）
  - 試玩完想重來：到總結頁按「清除我的紀錄」
- [ ] **vibe coding（第 1 關）**：試玩後用**自己的話**寫下想改的地方告訴我（原文會記進 `docs/vibe_coding.md`）
  - 改之前先截圖存到 `docs/img/`（例如 `level1_before.png`），改完再截一張（`level1_after.png`）
- [ ] 看 R 圖 1-1：藍線在 50–600 次之間跑到灰帶外面，是單一條累積路徑的正常現象（前後相關）；網頁要不要加說明，試玩時決定

## C. 我要親自填的欄位（AI 都留白了）

- [ ] `docs/ai_log.md` **第 3、4、5、6 筆**的「人類判斷」四欄（原先想法、接受的內容與理由、修改或拒絕的內容與理由、我自己的驗證方式）
- [ ] `docs/skill_usage.md`：案例 1、2、3 與第 3、4 關補充紀錄的「結論（本人判斷）」與「後續處理」
- [ ] `docs/debug_log.md`：看 D03～D07 是否同意列為正式紀錄；D07 的涵蓋率合理範圍 93.5%–96.5%（約 ± 2.2 SE）要不要維持
- [ ] `docs/agent_workflow.md`：最後一張表的「反思」由 AI 整理，請確認或改寫成自己的話
- [ ] `docs/meeting_notes.md`：確認 ⑦、⑩、⑪、⑫ 符合事實（⑧、⑨ 你已確認）；⑫ 是 AI 依 ⑪ 的授權加回第 4 關後記錄的
- [ ] `docs/licenses.md`：引用文獻查核後確認

## D. 角色與道具圖

- [ ] **提供 30 張 PNG**，放進 `site/assets/img/`，用下列檔名直接覆蓋暫代圖即可生效（不用改程式）：
  owl_teacher, owl_explain, owl_happy, squirrel, squirrel_happy, squirrel_sad, bear, bear_happy, bear_surprised, fox, fox_happy, fox_surprised, hole_closed, hole_open, acorn, cake, honey_jar, alarm, blackboard, guest_rabbit, guest_hedgehog, guest_frog, sticker_1～sticker_6, bg_forest, title_banner（都是 `.png`）
  - 放好後告訴我 ChatGPT 的模型名稱與大概的提示內容（要寫進 `licenses.md` 與 ai_log）
  - 第 4 關用到 `fox`、`fox_happy`、`fox_surprised`、`alarm`（12/20 加回第 4 關後才實際出現在網頁上）
  - 建議尺寸：角色 512×512 左右、透明背景；`bg_forest` 寬 1600 以上；`title_banner` 橫幅
- [ ] **同意刪除舊的暫代 SVG** `site/assets/img/owl_teacher.svg`、`squirrel_lili.svg`？（網頁已不引用，但目前仍會被打包進成果包；刪除檔案要你同意）

## E. 自己製作的交件檔案

> 檔名一律用 **G05**。所有檔案都放進 `site/` 對應資料夾，隨成果包上傳課程伺服器（教師 2026-12-19 公告）。

- [ ] 書面報告 Word＋PDF：`site/report/G05_Report.docx`、`G05_Report.pdf`（正文 8–12 頁）
- [ ] 簡報 PPTX＋PDF：`site/slides/G05_Slides.pptx`、`G05_Slides.pdf`（10–14 張）
- [ ] 影片 5–7 分鐘 MP4：存成 **`site/media/G05_Video.mp4`**（網頁會直接播放；檔案不進 git，交件時隨成果包上傳）
  - 建議 H.264 編碼；放好後執行 `pytest` 會檢查它是不是有效的 MP4
  - 若也上傳雲端硬碟，打包時加 `--video-cloud-url <觀看連結>`，會寫進 manifest 備註
- [ ] 校對過的中文字幕 `site/media/G05_Subtitles.srt` 與文字稿 `site/media/G05_Transcript.pdf`（放好後執行 `python/build_site.py`，會自動轉出 `G05_Subtitles.vtt`）
- [ ] **問老師或看課程網頁：課程伺服器上傳的檔案大小上限**（目前成果包不含影片約 0.78 MB（四關）；MP4 超過上限要先壓縮）
- [ ] 若有雲端連結：用另一個帳號（或無痕視窗）測試觀看權限

## F. 外部協助（人選待定，實際發生後再記錄）

- [ ] 找 1 位同學做獨立重跑：用全新資料夾下載固定版本，照 README 重跑（範本 `docs/rerun_log.md`）
- [ ] 找 3–5 位試用者：先給他們看 `docs/consent_notice.md`，同意後再試玩；只記匿名結果（範本 `docs/user_testing.md`）
- [ ] 請 1 位同學做交件前交叉確認（指引第 14 章：1 人組邀外部同學協助）
- [ ] 程式與網站的 AI 審查（PLAN 7.5，原訂 12/20）：決定審查者後記錄到 `AIReview/`

## G. 私密資料（只交教師私密收件區，不放進 repo，也不貼給任何 AI）

- [ ] 附錄 D 作品公開確認與授權表
- [ ] 個人反思 800–1200 字，附 2–4 項可查核證據（依教師公告期限）
- [ ] 試用者同意書（若有試用）
- [ ] 保密的組內貢獻回饋（一人組，依教師指示）

## H. 要問老師

- [ ] 交件 ZIP 是否需要包含完整原始碼？（目前成果包已內附 `repro/code/` 的 R、Python 與測試程式）
- [ ] 個人反思可以用 AI 協助整理文字嗎？（指引第 13 章與第 18 章說法不同）

## I. 交件與之後

- [ ] 12/23：確認 `docs/final_check.md` 每一項都打勾；執行 `FPA_RELEASE=1 python -m pytest` 全部通過
- [ ] 同意建立 `final-v1.0` 標籤與 GitHub Release
- [ ] 執行 `python python/make_package.py --release --version final-v1.0`，產生 `dist/115-1_StatSoft_G05_Final_v1.zip`
- [ ] 上傳成果包到課程伺服器（含 MP4、報告、簡報與所有附件），上傳後：
  - [ ] 在伺服器上打開影片頁，確認 MP4 能直接播放、字幕正常
  - [ ] 逐一點開首頁所有本地連結
  - [ ] 執行 `python/list_external_links.py`，逐一點開列出的外部連結
  - [ ] 重新下載 ZIP 再測一次
- [ ] 12/24：上課互評其他組
- [ ] 準備回答指引第 7 章的五個問題

---

## 已完成

- [x] 階段 0：檢查 PLAN、決定授權、補 Claude 對話資訊、commit `0d73401`
- [x] 階段 1：同意 commit `aa666ea`；ai_log 第 2 筆人類判斷；push 改用 GitHub Desktop
- [x] 階段 2：同意 commit `6ad7791`；`.vscode/` 加進 `.gitignore`
- [x] 2026-12-20：決定第 4 關不做、同意 `.gitattributes`、同意 commit `ef6b95e`
- [x] 2026-12-20：確認 meeting_notes ⑧、⑨ 內容正確；授權連續作業模式
