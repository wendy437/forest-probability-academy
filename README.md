# 森林機率學院（forest-probability-academy）

115-1 程式設計與統計軟體　期末專題　第 05 組（一人一組；2026-12-18 由第 07 組改編）　成員：許伃萱

> 狀態：**開發中**（2026-12-17 開始；目標 12/20 完成，12/24 上課互評前交件）。本 README 會隨各階段補齊。

## 專題問題與功能範圍

用原創動物闖關遊戲測試機率直覺：使用者先猜 → 電腦模擬 → 對照理論值 → 貓頭鷹呼呼老師解釋 → 變化題。
研究問題：三類機率問題中，哪一類的直覺誤差最大？看完模擬與解釋後，變化題的誤差是否變小？

- 必做：第 1 關 蒙提霍爾、第 2 關 生日問題、第 3 關 集點問題
- 不做：第 4 關 貝氏定理（2026-12-20 決定）
- 詳細規劃：[docs/PLAN.md](docs/PLAN.md)；課程要求對照：[docs/requirements_checklist.md](docs/requirements_checklist.md)

## 成員與責任

許伃萱：全部角色（見 [docs/roles.md](docs/roles.md)）。AI 工具的使用與揭露見 [docs/ai_log.md](docs/ai_log.md)。

## 示範入口

用瀏覽器直接開啟 `site/index.htm`（不需要網路、伺服器或安裝任何東西）。

## 資料夾

| 資料夾 | 內容 |
|---|---|
| `site/` | 網站（成果包原始檔，打包時複製成 `G05/`） |
| `R/` | R 蒙地卡羅模擬（renv 管理環境） |
| `python/` | Python 精確計算、交叉驗證、網站資料產生、pytest |
| `docs/` | 規劃、提案、資料說明、測試、AI 揭露等文件 |
| `AIReview/` | AI 審查紀錄 |
| `.claude/skills/` | AI skill：sim-validation |

## 環境

- 作業系統：Windows 11（開發環境）
- R 4.3.3（只用 base R；套件管理 renv 1.3.1）
- Python 3.10.1（pytest 8.3.4、markdown 3.7）

### R

1. 用 RStudio 開啟 `R/forest_probability.Rproj`（工作目錄自動是 `R/`）。
2. 在 Console 執行 `renv::restore()`。
3. 執行 `source("run_all.R")`（目前包含第 1 關，約 1 分半；結果寫到 `R/output/` 與 `R/figures/`）。

### Python

在 repo 根目錄執行（Windows PowerShell）：

```
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r python/requirements.txt
python -m pytest
```

## 成果影片與附件

- 成果影片 MP4（`site/media/G05_Video.mp4`）檔案太大，**不放進 git**；交件時放進成果包，網頁可直接播放。雲端連結只是補充。
- 書面報告、簡報、字幕與文字稿都放在 `site/report/`、`site/slides/`、`site/media/`，網頁使用本地端連結。

## 資料來源與授權

- 資料：全部由本組程式模擬產生（參數為教學用假設），見 [docs/data_notes.md](docs/data_notes.md)。
- 授權：程式 MIT（[LICENSE](LICENSE)）；文件與原創圖片 CC BY-NC 4.0（[docs/licenses.md](docs/licenses.md)）。
- 不需要任何帳號、密碼、金鑰或外部 API；不需要網路即可執行。

## 待補（之後各階段完成）

- 最小示例的輸入、預期輸出、容差與大致執行時間
- 完整重跑順序與離線備援說明
- 已知問題與測試方法細節
