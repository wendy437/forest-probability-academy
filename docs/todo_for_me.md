# 我的待辦清單（需要本人親自做或親自填）

> 第 07 組　許伃萱
> 每個階段結束時由 Claude Code 更新；完成的項目打勾並保留，方便回顧。
> 最後更新：2026-12-17（階段 2 第 1 關切片 ①～④ 完成）

---

## 階段 0（已完成）

- [x] 檢查 PLAN v1.0、requirements_checklist、ai_log
- [x] commit：`plan: 專題規劃 v1.0`（`0d73401`，由 Claude Code 依授權執行）
- [x] 填寫 ai_log 第 1 筆之二、之三的「我自己的驗證方式」
- [x] 補上 Claude 對話資訊：Claude Fable 5.2，訂閱方案（付費），未使用外部 API
- [x] 決定授權方式：程式 MIT；文件與原創圖片 CC BY-NC 4.0

## 階段 1（已完成）

- [x] 回覆「可以」讓 Claude Code commit 階段 1（`aa666ea`）
- [x] 填寫 ai_log 第 2 筆人類判斷；決定 Claude 對話審查只保留摘要
- [x] 決定 push 改用 GitHub Desktop 自己做

## 現在（階段 2 步驟 ①～④ 完成，vibe coding 之前）

- [ ] **用 GitHub Desktop push**：目前 `0d73401`、`aa666ea` 都還沒上傳（階段 2 commit 後也一起 push）
- [ ] **用手機和電腦試玩第 1 關**（`site/level1_monty.htm`，從首頁 → 開始遊戲 → 第 1 關進入）。手機版面請特別注意：表 1-2 在窄螢幕上欄位會擠在一起；我無法用 375 px 實際測試（測試報告 T09）。
  - 用**自己的話**記下想改的地方，告訴我（這段原文會記進 `docs/vibe_coding.md`）
  - 改之前先截圖，存到 `docs/img/`（例如 `level1_before.png`）
  - 試玩完想重來：到總結頁按「清除我的紀錄」
- [ ] **提供角色 PNG**：呼呼老師、松鼠栗栗（之後還有蜜蜜、橘探長）。檔名請用英文小寫加底線，例如 `owl_teacher.png`、`squirrel_lili.png`；並告訴我 ChatGPT 的模型名稱與大概的提示內容（要寫進 licenses 與 ai_log）
- [ ] **檢查 skill 案例 1 報告**（`docs/skill_usage.md` 最下方），填「結論（本人判斷）」與「後續處理」
- [ ] 在 `docs/ai_log.md` 第 3 筆填「人類判斷」四欄
- [ ] 看 `docs/debug_log.md` D03、D04 是否同意列為正式紀錄
- [ ] 看兩張 R 圖（`R/figures/`）：圖 1-1 中藍線在 50–600 次之間跑到灰帶外面，這是單一條累積路徑的正常現象（前後相關），我在網頁說明中沒有特別解釋，要不要加，試玩時一起決定
- [ ] `.vscode/settings.json` 是 VS Code 自己產生的，我沒有放進 commit；要不要加進 `.gitignore`，告訴我
- [ ] 回覆「可以」讓我 commit 階段 2 ①～④

## 階段 2 之後（vibe coding 與檢查點）

- [ ] 截圖：vibe coding 修改後一張（存到 `docs/img/`）
- [ ] 確認第 1 關流程可行，才開始第 2 關（檢查點）

## 每個階段都要做

- [ ] 閱讀 AI 改了哪些檔案（看 git diff），能用自己的話說明
- [ ] 在 `docs/ai_log.md` 填「人類判斷」欄
- [ ] 確認 `docs/meeting_notes.md` 當天的決策紀錄符合事實
- [ ] 看完變更摘要後回覆「可以」，Claude Code 才會 commit（push 由本人用 GitHub Desktop 執行）

## 12/19 檢查點

- [ ] 決定是否製作第 4 關（可選）

## 外部協助（人選待定，實際發生後再記錄）

- [ ] 找 1 位同學做獨立重跑：用全新資料夾下載 `rc1` 版本，照 README 重跑（範本 `docs/rerun_log.md`）
- [ ] 找 3–5 位試用者：先給他們看 `docs/consent_notice.md`，同意後再試玩；只記匿名結果（範本 `docs/user_testing.md`）
- [ ] 請 1 位同學做交件前交叉確認（指引第 14 章：1 人組邀外部同學協助）

## 自己製作的交件檔案

- [ ] 書面報告 Word＋PDF：`site/report/G07_Report.docx`、`G07_Report.pdf`（正文 8–12 頁）
- [ ] 簡報 PPTX＋PDF：`site/slides/G07_Slides.pptx`、`G07_Slides.pdf`（10–14 張）
- [ ] 影片 5–7 分鐘 MP4，上傳教師指定的 Google 雲端硬碟；把**觀看**連結告訴我
- [ ] 校對過的中文字幕 `site/media/G07_Subtitles.srt` 與文字稿 `site/media/G07_Transcript.pdf`
- [ ] 用另一個帳號（或無痕視窗）測試影片與文件的觀看權限

## 私密資料（只交教師私密收件區，不放進 repo，也不貼給任何 AI）

- [ ] 附錄 D 作品公開確認與授權表
- [ ] 個人反思 800–1200 字，附 2–4 項可查核證據（依教師公告期限）
- [ ] 保密的組內貢獻回饋（一人組，依教師指示）

## 要問老師

- [ ] 交件 ZIP 是否需要包含完整原始碼？
- [ ] 個人反思可以用 AI 協助整理文字嗎？（指引第 13 章與第 18 章說法不同）

## 交件與之後

- [ ] 12/23：確認 `docs/final_check.md` 每一項都打勾
- [ ] 同意建立 `final-v1.0` 標籤與 GitHub Release
- [ ] 上傳成果包到老師指定的位置，上傳後重新下載再測一次
- [ ] 12/24：上課互評其他組
- [ ] 準備回答指引第 7 章的五個問題
