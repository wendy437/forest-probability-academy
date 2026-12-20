# 變更紀錄（CHANGELOG）

依課程指引第 14 章，交件後的修正分為三類：**安全修補**、**錯誤訂正**、**新增功能**。
交件前的開發過程以 git commit 為準，這裡只記重要版本。

## 未發布（開發中）

- 2026-12-17　`plan:` 專題規劃 v1.0（commit 0d73401）
- 2026-12-17　`chore:` 階段 1 環境與共用骨架（commit aa666ea）
- 2026-12-17　`feat(level1):` 第 1 關 Python、R、交叉驗證與關卡頁（commit 6ad7791）
- 2026-12-20　`chore:` 組別改為 G05；影片與附件改為本地端連結；第 4 關不做；統一 LF 換行（commit ef6b95e）
- 2026-12-20　`feat(site):` 角色與道具暫代圖 30 張 PNG（commit 7207aa9）
- 2026-12-20　`feat(level2):` 第 2 關 Python（0e5b386）、R 與涵蓋率（9edfd76）、交叉驗證與 skill 案例 2、3（824baff）、關卡頁（460984f）
- 2026-12-20　`feat(level3):` 第 3 關 Python（d8144a2）、R 與涵蓋率（01d4d2d）、交叉驗證（cf6839c）、關卡頁（5cb484e）
- 2026-12-20　`feat:` 總結頁三關比較圖（834bad0）、方法與結果頁（2597290）
- 2026-12-20　`chore(R):` run_all.R 完整重跑、session_info、renv::snapshot()（becbe75）
- 2026-12-20　`feat(site):` 文件轉網頁、AI 協作總覽頁、重現說明、成果包內附程式與資料（2b1b67a）
- 2026-12-20　`feat(release):` make_package.py、manifest、ZIP（d9735fc）
- 2026-12-20　`docs:` data_notes、test_report、debug_log、ai_log 第 5 筆、README 完稿等（318978f）
- 2026-12-20　`feat(level4):` 第 4 關加回：Python（588337d）、R 與涵蓋率（9aca19d）、交叉驗證（108dc1b）、關卡頁與網站改回四關（3732c89）
- 2026-12-20　`docs:` 範圍改回四關（PLAN v1.2、提案、README 等）、第 4 關資料說明與測試紀錄（bde2fa0）
- 2026-12-20　`feat(site):` 換上本人以 ChatGPT 生成的 30 張正式角色與道具圖；刪除舊暫代 SVG；解釋段落加小黑板；暫代圖程式預設不覆蓋（4fd45d7）
- 2026-12-20　`feat(site):` 角色圖縮為 512×512、背景寬 1600、標題圖裁掉上下透明邊；圖檔 24.75 MB → 4.65 MB，成果包 23.00 MB → 5.31 MB（d7e603e）
- 2026-12-20　`vibe:` vibe coding 第 1 輪（第 1 關）：拉桿猜測與「確定嗎？」、角色一次一句、圖像化結果、詳細數字收合、揭曉換表情、過關徽章與總結頁徽章（db5fe74）
- 2026-12-20　`vibe:` vibe coding 第 2 輪（第 1 關＋首頁）：森林慶典劇情、一進關就動手、前測包進劇情、CSS 動畫（減少動態時關閉）、跳過劇情、過關點擊 19 → 5（本則所在 commit）
