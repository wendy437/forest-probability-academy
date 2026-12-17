# 我的待辦清單（需要本人親自做或親自填）

> 第 07 組　許伃萱
> 每個階段結束時由 Claude Code 更新；完成的項目打勾並保留，方便回顧。
> 最後更新：2026-12-17（階段 1 環境與共用骨架結束）

---

## 階段 0（已完成）

- [x] 檢查 PLAN v1.0、requirements_checklist、ai_log
- [x] commit：`plan: 專題規劃 v1.0`（`0d73401`，由 Claude Code 依授權執行）
- [x] 填寫 ai_log 第 1 筆之二、之三的「我自己的驗證方式」
- [x] 補上 Claude 對話資訊：Claude Fable 5.2，訂閱方案（付費），未使用外部 API
- [x] 決定授權方式：程式 MIT；文件與原創圖片 CC BY-NC 4.0

## 現在（階段 1 結束，開始階段 2 之前）

- [ ] **重新登入 GitHub，讓 push 可以成功**：push 失敗訊息是「Invalid username or token」，代表電腦裡存的 GitHub 登入資料已失效。做法（擇一）：
  - 在 VS Code 左側「原始檔控制」按「同步變更」或「推送」，依畫面指示用瀏覽器登入 GitHub；或
  - 在終端機執行 `git push origin main`，跳出 Git Credential Manager 視窗時登入。
  - 登入後告訴我，我再 push（目前 `0d73401` 尚未上傳到 GitHub）。**不要把 token 或密碼貼給我。**
- [ ] 用瀏覽器打開 `site/index.htm`、`game.htm`、`summary.htm` 看一下（電腦和手機各一次），覺得版面或文字要改的地方告訴我
- [ ] 檢查呼呼老師（`site/assets/img/owl_teacher.svg`）的造型是否接受
- [ ] 閱讀本階段變更（git diff），在 `docs/ai_log.md` 第 2 筆填「接受的內容與理由」「修改或拒絕的內容與理由」
- [ ] 確認 `docs/meeting_notes.md` 12/17 的五則紀錄符合事實
- [ ] 確認 `docs/debug_log.md` 的 D01、D02 是否同意列為正式除錯紀錄
- [ ] 確認 `docs/prompt_quality.md` 評量 1 的草稿分數（可以自己改分數）
- [ ] 查核 `docs/proposal.md` 與 `docs/licenses.md` 中兩篇引用文獻（作者、年份、期刊、頁碼）是否正確，或告訴我刪掉
- [ ] 把 Claude 對話（claude.ai）規劃審查的對話整理成文字（刪掉個資），交給我放進 `AIReview/review_claude_chat.md`；或告訴我只保留目前的摘要
- [ ] 回覆「可以」讓我 commit 並 push 階段 1

## 階段 2：第 1 關切片

- [ ] 用手機試玩第 1 關原型，**用自己的話**描述想改的地方（這段原文會記進 `docs/vibe_coding.md`）
- [ ] 截圖：修改前、修改後各一張（存到 `docs/img/`）
- [ ] 檢查 skill 案例 1 的驗證報告，在 ai_log 寫下採納或拒絕的理由
- [ ] 確認第 1 關流程可行，才開始第 2 關（檢查點）

## 每個階段都要做

- [ ] 閱讀 AI 改了哪些檔案（看 git diff），能用自己的話說明
- [ ] 在 `docs/ai_log.md` 填「人類判斷」欄
- [ ] 確認 `docs/meeting_notes.md` 當天的決策紀錄符合事實
- [ ] 看完變更摘要後回覆「可以」，Claude Code 才會 commit 並 push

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
