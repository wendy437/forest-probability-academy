# ============================================================
# utils.R：四個關卡共用的小工具（只用 base R）
# 使用方式：在關卡腳本開頭寫 source("utils.R")
# 工作目錄：R/（用 RStudio 開啟 forest_probability.Rproj 會自動設定）
# ============================================================

# 所有關卡共用的亂數種子
# 115007 是 2026-12-17 依「課程 115、原第 07 組」訂的；2026-12-18 改為第 05 組後
# 刻意不改種子，讓已產生的結果可以原樣重現（見 docs/data_notes.md 第 3 節）。
SEED <- 115007

# 結果 csv 必須包含的欄位（順序固定，欄位說明見 docs/data_notes.md）
RESULT_COLUMNS <- c("level", "scenario", "n", "k", "d", "n_sim",
                    "estimate", "se", "ci_low", "ci_high", "theory", "seed")

# 色盲友善配色（Okabe-Ito 色盤）
COL_SIM    <- "#0072B2"   # 藍：模擬估計值
COL_THEORY <- "#D55E00"   # 橘紅：理論值
COL_BAND   <- "#BBBBBB"   # 灰：95% 範圍帶

# ------------------------------------------------------------
# mc_summary()：把一串模擬結果整理成「估計值、標準誤、95% 信賴區間」
#   values ：每次模擬的結果（比例題放 0/1，平均題放數字）
#   type   ："proportion"（比例）或 "mean"（平均）
# ------------------------------------------------------------
mc_summary <- function(values, type = "proportion") {
  n <- length(values)
  if (n < 2) stop("模擬次數至少要 2 次")
  estimate <- mean(values)
  if (type == "proportion") {
    se <- sqrt(estimate * (1 - estimate) / n)   # 比例的標準誤
  } else if (type == "mean") {
    se <- sd(values) / sqrt(n)                  # 平均的標準誤
  } else {
    stop("type 只能是 'proportion' 或 'mean'")
  }
  list(n_sim    = n,
       estimate = estimate,
       se       = se,
       ci_low   = estimate - 1.96 * se,
       ci_high  = estimate + 1.96 * se)
}

# ------------------------------------------------------------
# make_result_row()：做出一列符合 RESULT_COLUMNS 的結果
#   沒有用到的參數（例如第 3 關沒有 k、d）填 NA
# ------------------------------------------------------------
make_result_row <- function(level, scenario, summary, theory,
                            n = NA, k = NA, d = NA) {
  data.frame(level = level, scenario = scenario, n = n, k = k, d = d,
             n_sim = summary$n_sim, estimate = summary$estimate,
             se = summary$se, ci_low = summary$ci_low,
             ci_high = summary$ci_high, theory = theory, seed = SEED)
}

# ------------------------------------------------------------
# check_results()：寫出 csv 前的基本檢查（有問題就停下來）
# ------------------------------------------------------------
check_results <- function(df, is_probability = TRUE) {
  stopifnot(identical(names(df), RESULT_COLUMNS))      # 欄位名稱與順序
  stopifnot(!any(is.na(df$estimate)), !any(is.na(df$se)))
  stopifnot(all(df$se >= 0))                           # 標準誤不可為負
  stopifnot(all(df$ci_low <= df$ci_high))              # 區間上下界順序
  if (is_probability) {
    stopifnot(all(df$estimate >= 0 & df$estimate <= 1)) # 機率在 0 到 1
  }
  invisible(TRUE)
}

# ------------------------------------------------------------
# write_lf_csv()：寫出 csv，換行一律用 LF（\n）
#   Windows 上的 write.csv 預設寫 CRLF，Mac/Linux 寫 LF，
#   同一份結果在不同電腦的 SHA-256 會不同。用二進位模式開檔可固定為 LF。
# ------------------------------------------------------------
write_lf_csv <- function(df, path) {
  con <- file(path, open = "wb")
  on.exit(close(con))
  write.csv(df, con, row.names = FALSE, fileEncoding = "UTF-8", eol = "\n")
  invisible(path)
}

# write_lf_lines()：寫出文字檔，換行一律用 LF
write_lf_lines <- function(lines, path) {
  con <- file(path, open = "wb")
  on.exit(close(con))
  writeLines(enc2utf8(lines), con, sep = "\n", useBytes = TRUE)
  invisible(path)
}

# ------------------------------------------------------------
# plot_convergence()：畫收斂圖並存成 png
#   values ：每次模擬的結果
#   theory ：理論值
#   file   ：輸出檔名（放在 figures/，檔名只用小寫英數底線）
#   main   ：圖標題（請包含圖號，例如「圖 1-1 …」）
#   ylab   ：y 軸名稱（含單位）
#   type   ："proportion" 或 "mean"（決定灰帶寬度怎麼算）
# ------------------------------------------------------------
plot_convergence <- function(values, theory, file, main, ylab,
                             type = "proportion") {
  i <- seq_along(values)
  running <- cumsum(values) / i            # 前 i 次的累積平均
  if (type == "proportion") {
    band_se <- sqrt(theory * (1 - theory) / i)
  } else {
    band_se <- sd(values) / sqrt(i)
  }
  upper <- theory + 1.96 * band_se
  lower <- theory - 1.96 * band_se

  png(file.path("figures", file), width = 1600, height = 1000, res = 200)
  plot(i, running, type = "n", log = "x",
       ylim = range(c(running[i >= 10], upper[i >= 10], lower[i >= 10])),
       main = main, xlab = "模擬次數（對數刻度）", ylab = ylab)
  polygon(c(i, rev(i)), c(upper, rev(lower)), col = COL_BAND, border = NA)
  lines(i, running, col = COL_SIM, lwd = 2)
  abline(h = theory, col = COL_THEORY, lty = 2, lwd = 2)
  legend("topright", bty = "n",
         legend = c("模擬累積估計值", "理論值", "理論值 ± 1.96 SE"),
         col = c(COL_SIM, COL_THEORY, COL_BAND),
         lty = c(1, 2, 1), lwd = c(2, 2, 8))
  mtext(paste0("N = ", length(values), "；種子 = ", SEED,
               "；資料來源：本組 R 模擬"), side = 1, line = 4, cex = 0.8)
  dev.off()
  invisible(file)
}

# ------------------------------------------------------------
# coverage_check()：涵蓋率實驗
#   重複 n_rep 次「做 n_sim 次模擬 → 算 95% CI」，
#   記錄每次 CI 有沒有包住理論值。
#   sim_once ：一個函式，給它 n_sim，回傳 n_sim 個模擬結果
# ------------------------------------------------------------
coverage_check <- function(sim_once, theory, n_sim = 1000, n_rep = 1000,
                           type = "proportion") {
  covered <- logical(n_rep)
  for (r in 1:n_rep) {
    s <- mc_summary(sim_once(n_sim), type = type)
    covered[r] <- (s$ci_low <= theory) && (theory <= s$ci_high)
  }
  covered
}

# ------------------------------------------------------------
# plot_coverage()：畫「涵蓋率隨重複次數變化」的圖
# ------------------------------------------------------------
plot_coverage <- function(covered, file, main) {
  r <- seq_along(covered)
  running <- cumsum(covered) / r
  png(file.path("figures", file), width = 1600, height = 1000, res = 200)
  plot(r, running, type = "l", col = COL_SIM, lwd = 2, ylim = c(0.85, 1),
       main = main, xlab = "重複次數", ylab = "95% CI 涵蓋率")
  abline(h = 0.95, col = COL_THEORY, lty = 2, lwd = 2)
  abline(h = c(0.935, 0.965), col = COL_BAND, lty = 3)
  legend("bottomright", bty = "n",
         legend = c("累積涵蓋率", "名目 95%", "合理範圍 93.5%–96.5%"),
         col = c(COL_SIM, COL_THEORY, COL_BAND), lty = c(1, 2, 3), lwd = 2)
  mtext(paste0("重複 ", length(covered), " 次；種子 = ", SEED,
               "；資料來源：本組 R 模擬"), side = 1, line = 4, cex = 0.8)
  dev.off()
  invisible(file)
}
