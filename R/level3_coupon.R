# ============================================================
# level3_coupon.R：第 3 關「小熊集蜂蜜貼紙」（集券問題，共 n 種貼紙）
#
# 故事：每罐蜂蜜隨機附 1 張貼紙（n 種機會相同、每罐獨立），
#       小熊蜜蜜平均要買幾罐，才能把 n 種貼紙集滿？
#
# 理論值：E[T] = n × H_n，H_n = 1 + 1/2 + … + 1/n
#         （已經有 i 種時，抽到新貼紙的機率是 (n − i)/n，平均要 n/(n − i) 罐）
#
# 輸出：
#   output/level3_coupon.csv        各情境的平均罐數估計值、SE、95% CI、理論值
#   output/level3_coupon_draws.csv  n = 6 的每次罐數（給網站與報告畫分布）
#   output/level3_coverage.csv      涵蓋率實驗結果
#   figures/level3_convergence.png  圖 3-1 收斂圖（n = 6）
#   figures/level3_coverage.png     圖 3-2 涵蓋率實驗
#   figures/level3_histogram.png    圖 3-3 罐數分布（n = 6）
#
# 執行方式：工作目錄設在 R/，然後 source("level3_coupon.R")
# 只用 base R；模擬用 while 迴圈 + sample()
# ============================================================

source("utils.R")

# ------------------------------------------------------------
# theory_coupon()：理論平均罐數 n × H_n
# ------------------------------------------------------------
theory_coupon <- function(n) {
  stopifnot(n >= 1)
  n * sum(1 / (1:n))
}

# ------------------------------------------------------------
# theory_pmf()：P(剛好第 t 罐集滿)，只用來在分布圖上畫理論點
#   P(T ≤ t) = Σ_{j=0}^{n} (−1)^j C(n, j) (1 − j/n)^t
# ------------------------------------------------------------
theory_cdf <- function(n, t) {
  j <- 0:n
  sum((-1)^j * choose(n, j) * (1 - j / n)^t)
}
theory_pmf <- function(n, t) {
  if (t <= 0) return(0)
  theory_cdf(n, t) - theory_cdf(n, t - 1)
}

# ------------------------------------------------------------
# collect_stickers()：模擬 n_sim 次「集滿 n 種」，回傳每次買了幾罐
# ------------------------------------------------------------
collect_stickers <- function(n, n_sim) {
  stopifnot(n >= 1, n_sim >= 2)
  jars <- integer(n_sim)
  for (i in 1:n_sim) {
    got <- logical(n)          # 每種貼紙有沒有拿到
    count <- 0
    while (!all(got)) {
      got[sample.int(n, 1)] <- TRUE
      count <- count + 1
    }
    jars[i] <- count
  }
  jars
}

# ------------------------------------------------------------
# 1. 各情境模擬（每個情境 N = 10,000 次）
#    n = 1 是邊界：一定第 1 罐就集滿（SE = 0）
#    n = 6 是前測（答案 14.7 罐）；n = 10 是後測（答案約 29.29 罐）
# ------------------------------------------------------------
set.seed(SEED)
N <- 10000
ns <- c(1, 2, 6, 10, 20)

rows <- list()
jars_six <- NULL
for (s in seq_along(ns)) {
  n <- ns[s]
  jars <- collect_stickers(n, N)
  if (n == 6) jars_six <- jars
  summ <- mc_summary(jars, type = "mean")
  rows[[s]] <- make_result_row(level = 3, scenario = "mean", summary = summ,
                               theory = theory_coupon(n), n = n)
}
result <- do.call(rbind, rows)

# ------------------------------------------------------------
# 2. 檢查後寫出 csv
# ------------------------------------------------------------
check_results(result, is_probability = FALSE)
stopifnot(all(abs(result$estimate - result$theory) <= 4 * result$se))
# 邊界情境：n = 1 一定剛好 1 罐
stopifnot(result$estimate[result$n == 1] == 1, result$se[result$n == 1] == 0)
# 至少要 n 罐才可能集滿
stopifnot(min(jars_six) >= 6)
# 同一種子重跑要得到一模一樣的結果
set.seed(SEED)
stopifnot(identical(mean(collect_stickers(ns[1], N)), result$estimate[1]))

dir.create("output", showWarnings = FALSE)
write_lf_csv(result, file.path("output", "level3_coupon.csv"))
write_lf_csv(data.frame(n = 6, run = seq_along(jars_six), jars = jars_six, seed = SEED),
             file.path("output", "level3_coupon_draws.csv"))
print(result)

# ------------------------------------------------------------
# 3. 圖 3-1 收斂圖：n = 6
# ------------------------------------------------------------
dir.create("figures", showWarnings = FALSE)
plot_convergence(jars_six, theory = theory_coupon(6),
                 file = "level3_convergence.png",
                 main = "圖 3-1　6 種貼紙：平均罐數隨模擬次數收斂",
                 ylab = "平均罐數（罐）", type = "mean")

# ------------------------------------------------------------
# 4. 圖 3-2 涵蓋率實驗：重複 1,000 次「N = 1,000 的模擬＋95% CI」
# ------------------------------------------------------------
set.seed(SEED)
theory6 <- theory_coupon(6)
covered <- coverage_check(function(m) collect_stickers(6, m),
                          theory = theory6, n_sim = 1000, n_rep = 1000,
                          type = "mean")
coverage_rate <- mean(covered)
cat("第 3 關涵蓋率：", coverage_rate, "\n")
stopifnot(coverage_rate >= 0.935, coverage_rate <= 0.965)
plot_coverage(covered, file = "level3_coverage.png",
              main = "圖 3-2　集券問題（n = 6）：95% 信賴區間的涵蓋率")
write_lf_csv(data.frame(level = 3, scenario = "mean", n = 6, k = NA, d = NA,
                        n_sim = 1000, n_rep = 1000, coverage = coverage_rate,
                        seed = SEED),
             file.path("output", "level3_coverage.csv"))

# ------------------------------------------------------------
# 5. 圖 3-3 罐數分布：n = 6 的 10,000 次模擬 vs 理論機率
# ------------------------------------------------------------
max_t <- 45
counts <- table(factor(pmin(jars_six, max_t), levels = 6:max_t))
sim_prop <- as.numeric(counts) / N
theory_prop <- sapply(6:max_t, function(t) theory_pmf(6, t))
theory_prop[length(theory_prop)] <- 1 - theory_cdf(6, max_t - 1)   # 最後一格放「≥ 45」
stopifnot(abs(sum(theory_prop) - 1) < 1e-12)
median_six <- median(jars_six)
png(file.path("figures", "level3_histogram.png"), width = 1600, height = 1000, res = 200)
mids <- barplot(sim_prop, names.arg = c(6:(max_t - 1), paste0("≥", max_t)),
                col = COL_SIM, border = NA, ylim = c(0, max(sim_prop, theory_prop) * 1.15),
                main = "圖 3-3　6 種貼紙：集滿需要的罐數分布（N = 10,000）",
                xlab = "集滿時買了幾罐（罐）", ylab = "比例", las = 2, cex.names = 0.6)
points(mids, theory_prop, pch = 16, col = COL_THEORY, cex = 0.8)
x_mean <- approx(6:max_t, mids, xout = theory6)$y
abline(v = x_mean, col = COL_THEORY, lty = 2, lwd = 2)
text(x_mean, max(sim_prop) * 1.08, paste0("平均 ", round(theory6, 1), " 罐"), pos = 4)
legend("topright", bty = "n", legend = c("模擬比例", "理論機率", "理論平均"),
       col = c(COL_SIM, COL_THEORY, COL_THEORY), pch = c(15, 16, NA),
       lty = c(NA, NA, 2), lwd = c(NA, NA, 2))
mtext(paste0("模擬中位數 = ", median_six, " 罐；種子 = ", SEED, "；資料來源：本組 R 模擬"),
      side = 1, line = 4, cex = 0.8)
dev.off()
