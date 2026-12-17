# ============================================================
# run_all.R：依序執行所有關卡的模擬，並記錄執行環境
# 使用方式：用 RStudio 開啟 forest_probability.Rproj，
#           先 renv::restore()，再 source("run_all.R")
# 也可以在 R/ 資料夾用命令列執行：Rscript run_all.R
# ============================================================

cat("開始執行：", format(Sys.time()), "\n")

source("level1_monty.R")
# 之後完成的關卡依序加在這裡：
# source("level2_birthday.R")
# source("level3_coupon.R")
# source("level4_bayes.R")   # 第 4 關為可選

# 記錄執行環境（R 版本、作業系統、亂數方法、套件版本）
dir.create("output", showWarnings = FALSE)
writeLines(c(paste("執行時間：", format(Sys.time())),
             paste("RNGkind：", paste(RNGkind(), collapse = ", ")),
             "",
             capture.output(sessionInfo())),
           file.path("output", "session_info.txt"), useBytes = FALSE)

cat("全部完成：", format(Sys.time()), "\n")
