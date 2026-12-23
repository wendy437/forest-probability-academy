# 獨立重跑紀錄

> 依課程指引第 8 章：由非主要作者以全新資料夾下載固定版本，依 README 建立環境並重跑。
> 狀態：已進行 1 次（2026-12-23，同學 A）。以下依同學 A 的實際回報記錄，沒有回報的資訊不補寫。

| 欄位 | 內容 |
|---|---|
| 測試者（公開署名或代號） | 同學 A（外部同學，非本專題作者） |
| 日期 | 2026-12-23 |
| 環境（作業系統、R 版本、Python 版本） | Ubuntu 24.04.5 LTS（同學使用 Claude 的雲端環境執行）；R version 4.3.3 (2024-02-29)；未執行 Python 部分 |
| 版本（標籤與 commit SHA） | commit `80c82c41f51291ad69fe1c0543fa613b5db485b9`（下載該版本的 ZIP） |
| 執行的指令 | `renv::restore()`、`source("run_all.R")`、`read.csv("output/level1_monty.csv")[2, c("scenario","estimate","theory")]` |
| 結果（與 README 預期輸出比較） | switch 的 estimate 為 0.6601、theory 為 0.6666667，與 README 預期輸出一致 |
| 失敗與修正 | 無錯誤、無警告 |
| 確定性步驟與無法完全一致的步驟 | （同學 A 未回報） |
| 花費時間 | 全部約 5 分鐘，其中 `run_all.R` 3 分 6 秒 |
| 備註 | 本次重跑由同學透過 AI 工具在雲端 Linux 環境操作，與作者的 Windows 環境不同，結果相同。 |
