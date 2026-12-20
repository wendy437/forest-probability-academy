# ============================================================
# level2_birthday.R：第 2 關「森林生日派對」（生日問題，推廣到一年 d 天）
#
# 故事：森林裡辦生日派對，來了 k 隻動物。至少有兩隻同一天生日的機率是多少？
#
# 理論值：P = 1 − ∏_{i=0}^{k−1} (d − i)/d；k ≤ 1 時為 0，k > d 時為 1
#
# 輸出：
#   output/level2_birthday.csv      各情境的估計值、SE、95% CI、理論值
#   output/level2_coverage.csv      涵蓋率實驗結果
#   figures/level2_convergence.png  圖 2-1 收斂圖（d = 365、k = 23）
#   figures/level2_coverage.png     圖 2-2 涵蓋率實驗
#   figures/level2_curve.png        圖 2-3 機率隨動物隻數變化（模擬點 vs 理論曲線）
#
# 執行方式：工作目錄設在 R/，然後 source("level2_birthday.R")
# 只用 base R；模擬用 for 迴圈 + sample()
# ============================================================

source("utils.R")

# ------------------------------------------------------------
# theory_birthday()：理論值（for 迴圈連乘「全部不同天」的機率）
# ------------------------------------------------------------
theory_birthday <- function(k, d) {
  if (k > d) return(1)
  all_different <- 1
  if (k >= 1) {
    for (i in 0:(k - 1)) all_different <- all_different * (d - i) / d
  }
  1 - all_different
}

# ------------------------------------------------------------
# play_party()：辦 n_sim 次派對，回傳每次「有沒有人同一天生日」（1/0）
#   每隻動物的生日在 1..d 天中均勻隨機（sample 可重複抽）
# ------------------------------------------------------------
play_party <- function(k, d, n_sim) {
  stopifnot(k >= 0, d >= 1, n_sim >= 2)
  shared <- integer(n_sim)
  for (i in 1:n_sim) {
    days <- sample.int(d, k, replace = TRUE)       # k 隻動物的生日
    shared[i] <- as.integer(any(duplicated(days)))  # 有沒有重複的日子
  }
  shared
}

# ------------------------------------------------------------
# 1. 各情境模擬（每個情境 N = 10,000 次）
#    含兩個「答案一定是 0 或 1」的邊界情境：k = 1、以及 k > d（d = 7, k = 8）
# ------------------------------------------------------------
set.seed(SEED)
N <- 10000
settings <- data.frame(
  d = c(365, 365, 365, 365, 365, 365, 100, 100, 7),
  k = c(  1,  10,  22,  23,  30,  50,  12,  13, 8))

rows <- list()
party_classic <- NULL
for (s in 1:nrow(settings)) {
  d <- settings$d[s]
  k <- settings$k[s]
  shared <- play_party(k, d, N)
  if (d == 365 && k == 23) party_classic <- shared
  summ <- mc_summary(shared, type = "proportion")
  rows[[s]] <- make_result_row(level = 2, scenario = "shared", summary = summ,
                               theory = theory_birthday(k, d), k = k, d = d)
}
result <- do.call(rbind, rows)

# ------------------------------------------------------------
# 2. 檢查後寫出 csv
# ------------------------------------------------------------
check_results(result, is_probability = TRUE)
stopifnot(all(abs(result$estimate - result$theory) <= 4 * result$se))
# 邊界情境：答案必定是 0 或 1，模擬也必須剛好是 0 或 1（SE = 0）
stopifnot(result$estimate[result$k == 1] == 0,
          result$estimate[result$k > result$d] == 1,
          all(result$se[result$k == 1 | result$k > result$d] == 0))
# 同一種子重跑要得到一模一樣的結果
set.seed(SEED)
stopifnot(identical(mean(play_party(settings$k[1], settings$d[1], N)), result$estimate[1]))

dir.create("output", showWarnings = FALSE)
write_lf_csv(result, file.path("output", "level2_birthday.csv"))
print(result)

# ------------------------------------------------------------
# 3. 圖 2-1 收斂圖：d = 365、k = 23
# ------------------------------------------------------------
dir.create("figures", showWarnings = FALSE)
plot_convergence(party_classic, theory = theory_birthday(23, 365),
                 file = "level2_convergence.png",
                 main = "圖 2-1　23 隻動物：有人同一天生日的比例隨模擬次數收斂",
                 ylab = "有人同一天生日的比例（0–1）")

# ------------------------------------------------------------
# 4. 圖 2-2 涵蓋率實驗：重複 1,000 次「N = 1,000 的模擬＋95% CI」
# ------------------------------------------------------------
set.seed(SEED)
theory23 <- theory_birthday(23, 365)
covered <- coverage_check(function(m) play_party(23, 365, m),
                          theory = theory23, n_sim = 1000, n_rep = 1000)
coverage_rate <- mean(covered)
cat("第 2 關涵蓋率：", coverage_rate, "\n")
stopifnot(coverage_rate >= 0.935, coverage_rate <= 0.965)
plot_coverage(covered, file = "level2_coverage.png",
              main = "圖 2-2　生日問題（d = 365、k = 23）：95% 信賴區間的涵蓋率")
write_lf_csv(data.frame(level = 2, scenario = "shared", n = NA, k = 23, d = 365,
                        n_sim = 1000, n_rep = 1000, coverage = coverage_rate,
                        seed = SEED),
             file.path("output", "level2_coverage.csv"))

# ------------------------------------------------------------
# 5. 圖 2-3 機率隨動物隻數變化：k = 1..60，每個 k 模擬 2,000 次
# ------------------------------------------------------------
set.seed(SEED)
ks <- 1:60
sim_p <- numeric(length(ks))
theory_p <- numeric(length(ks))
for (j in seq_along(ks)) {
  sim_p[j] <- mean(play_party(ks[j], 365, 2000))
  theory_p[j] <- theory_birthday(ks[j], 365)
}
stopifnot(all(abs(sim_p - theory_p) <= 4 * sqrt(theory_p * (1 - theory_p) / 2000) + 1e-12))
png(file.path("figures", "level2_curve.png"), width = 1600, height = 1000, res = 200)
plot(ks, theory_p, type = "l", lwd = 2, lty = 2, col = COL_THEORY, ylim = c(0, 1),
     main = "圖 2-3　一年 365 天：有人同一天生日的機率隨動物隻數變化",
     xlab = "動物隻數 k（隻）", ylab = "有人同一天生日的機率（0–1）")
points(ks, sim_p, pch = 16, cex = 0.7, col = COL_SIM)
abline(h = 0.5, col = COL_BAND, lty = 3)
abline(v = 23, col = COL_BAND, lty = 3)
text(23, 0.08, "k = 23", pos = 4)
legend("bottomright", bty = "n", legend = c("模擬（每點 N = 2,000）", "理論值"),
       col = c(COL_SIM, COL_THEORY), pch = c(16, NA), lty = c(NA, 2), lwd = c(NA, 2))
mtext(paste0("種子 = ", SEED, "；資料來源：本組 R 模擬"), side = 1, line = 4, cex = 0.8)
dev.off()
