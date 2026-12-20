# ============================================================
# level4_bayes.R：第 4 關「狐狸探長的警報器」（貝氏定理）
#
# 故事：森林裡有一部分動物是偷蜂蜜的盜賊（盛行率 p）。狐狸橘探長的警報器
#       敏感度 s（盜賊經過時響的機率）、誤報率 f（一般動物經過時誤響的機率）。
#       警報響了，這隻動物真的是盜賊的機率是多少？
#
# 理論值（貝氏定理；連響 m 次時假設每次警報互相獨立）：
#   P(盜賊 | 響 m 次) = p·s^m / [p·s^m + (1 − p)·f^m]
#
# 估計方法：模擬很多隻動物經過，只看「警報響了」的那些，算其中盜賊的比例。
#   所以 n_sim 欄位是「警報響的隻數」（條件機率的樣本數），不是動物總數。
#
# 輸出：
#   output/level4_bayes.csv         各情境的估計值、SE、95% CI、理論值
#   output/level4_coverage.csv      涵蓋率實驗結果
#   figures/level4_convergence.png  圖 4-1 收斂圖（盛行率 1%、響 1 次）
#   figures/level4_coverage.png     圖 4-2 涵蓋率實驗
#   figures/level4_frequency.png    圖 4-3 自然頻率：每 10,000 隻動物中警報響的有幾隻是盜賊
#
# 執行方式：工作目錄設在 R/，然後 source("level4_bayes.R")
# 只用 base R；模擬用 for 迴圈，一隻一隻動物經過
# ============================================================

source("utils.R")

# 情境：名稱、盛行率、敏感度、誤報率、連響次數
SCENARIOS <- data.frame(
  scenario = c("one_alarm_p01", "one_alarm_p10", "two_alarms_p01", "prev0", "perfect"),
  p = c(0.01, 0.10, 0.01, 0, 0.01),
  s = c(0.95, 0.95, 0.95, 0.95, 1),
  f = c(0.05, 0.05, 0.05, 0.05, 0),
  m = c(1, 1, 2, 1, 1),
  stringsAsFactors = FALSE)

# ------------------------------------------------------------
# theory_bayes()：貝氏公式
# ------------------------------------------------------------
theory_bayes <- function(p, s, f, m = 1) {
  hit <- p * s^m
  false_hit <- (1 - p) * f^m
  stopifnot(hit + false_hit > 0)
  hit / (hit + false_hit)
}

# ------------------------------------------------------------
# patrol()：n 隻動物一隻一隻經過警報器
#   回傳「警報響了的動物」是不是盜賊（1/0）的向量
# ------------------------------------------------------------
patrol <- function(n, p, s, f, m = 1) {
  stopifnot(n >= 1, p >= 0, p <= 1, s >= 0, s <= 1, f >= 0, f <= 1, m >= 1)
  thief <- logical(n)
  rang <- logical(n)
  for (i in 1:n) {
    thief[i] <- runif(1) < p                 # 這隻是不是盜賊
    rate <- if (thief[i]) s else f           # 警報響的機率
    ok <- TRUE
    for (j in 1:m) {                         # 連響 m 次（每次獨立）
      if (runif(1) >= rate) { ok <- FALSE; break }
    }
    rang[i] <- ok
  }
  as.integer(thief[rang])
}

# ------------------------------------------------------------
# alarms_sample()：一直巡邏到收集滿 n_alarm 次警報，回傳這些警報是不是盜賊
#   涵蓋率實驗用：每次實驗的樣本數固定為 n_alarm（條件機率的樣本數）
# ------------------------------------------------------------
alarms_sample <- function(n_alarm, p, s, f, m = 1, batch = 5000) {
  got <- integer(0)
  while (length(got) < n_alarm) got <- c(got, patrol(batch, p, s, f, m))
  got[1:n_alarm]
}

# ------------------------------------------------------------
# 1. 各情境模擬：每個情境 200,000 隻動物經過
# ------------------------------------------------------------
set.seed(SEED)
N_ANIMALS <- 200000
rows <- list()
classic <- NULL
for (r in 1:nrow(SCENARIOS)) {
  sc <- SCENARIOS[r, ]
  thief_among_alarms <- patrol(N_ANIMALS, sc$p, sc$s, sc$f, sc$m)
  if (sc$scenario == "one_alarm_p01") classic <- thief_among_alarms
  summ <- mc_summary(thief_among_alarms, type = "proportion")
  rows[[r]] <- make_result_row(level = 4, scenario = sc$scenario, summary = summ,
                               theory = theory_bayes(sc$p, sc$s, sc$f, sc$m), k = sc$m)
}
result <- do.call(rbind, rows)

# ------------------------------------------------------------
# 2. 檢查後寫出 csv
# ------------------------------------------------------------
check_results(result, is_probability = TRUE)
stopifnot(all(abs(result$estimate - result$theory) <= 4 * result$se))
# 邊界情境：沒有盜賊 → 響了也一定不是（0）；完美警報器 → 響了一定是（1）
stopifnot(result$estimate[result$scenario == "prev0"] == 0,
          result$estimate[result$scenario == "perfect"] == 1,
          all(result$se[result$scenario %in% c("prev0", "perfect")] == 0))
# 同一種子重跑要得到一模一樣的結果
set.seed(SEED)
sc1 <- SCENARIOS[1, ]
stopifnot(identical(mean(patrol(N_ANIMALS, sc1$p, sc1$s, sc1$f, sc1$m)), result$estimate[1]))

dir.create("output", showWarnings = FALSE)
write_lf_csv(result, file.path("output", "level4_bayes.csv"))
print(result)

# ------------------------------------------------------------
# 3. 圖 4-1 收斂圖：盛行率 1%、響 1 次（橫軸是「第幾次警報」）
# ------------------------------------------------------------
dir.create("figures", showWarnings = FALSE)
plot_convergence(classic, theory = theory_bayes(0.01, 0.95, 0.05),
                 file = "level4_convergence.png",
                 main = "圖 4-1　盛行率 1%：警報響時真的是盜賊的比例隨警報次數收斂",
                 ylab = "響了之後是盜賊的比例（0–1）")

# ------------------------------------------------------------
# 4. 圖 4-2 涵蓋率實驗：重複 1,000 次「收集 1,000 次警報＋95% CI」
# ------------------------------------------------------------
set.seed(SEED)
theory1 <- theory_bayes(0.01, 0.95, 0.05)
covered <- coverage_check(function(n_alarm) alarms_sample(n_alarm, 0.01, 0.95, 0.05),
                          theory = theory1, n_sim = 1000, n_rep = 1000)
coverage_rate <- mean(covered)
cat("第 4 關涵蓋率：", coverage_rate, "\n")
stopifnot(coverage_rate >= 0.935, coverage_rate <= 0.965)
plot_coverage(covered, file = "level4_coverage.png",
              main = "圖 4-2　貝氏定理（盛行率 1%）：95% 信賴區間的涵蓋率")
write_lf_csv(data.frame(level = 4, scenario = "one_alarm_p01", n = NA, k = 1, d = NA,
                        n_sim = 1000, n_rep = 1000, coverage = coverage_rate,
                        seed = SEED),
             file.path("output", "level4_coverage.csv"))

# ------------------------------------------------------------
# 5. 圖 4-3 自然頻率：每 10,000 隻動物中，警報響的有幾隻是盜賊、幾隻是誤報
#    理論：盜賊 100 隻、響 95 隻；一般動物 9,900 隻、誤響 495 隻
#    模擬：上面 200,000 隻的結果換算成每 10,000 隻
# ------------------------------------------------------------
n_thief_alarm <- sum(classic)
n_false_alarm <- length(classic) - n_thief_alarm
scale <- 10000 / N_ANIMALS
counts <- rbind(模擬 = c(n_thief_alarm, n_false_alarm) * scale,
                理論 = c(10000 * 0.01 * 0.95, 10000 * 0.99 * 0.05))
colnames(counts) <- c("真的是盜賊", "誤報（一般動物）")
stopifnot(abs(counts["理論", 1] - 95) < 1e-9, abs(counts["理論", 2] - 495) < 1e-9)
png(file.path("figures", "level4_frequency.png"), width = 1600, height = 1000, res = 200)
mids <- barplot(counts, beside = TRUE, col = c(COL_SIM, COL_THEORY), border = NA,
                ylim = c(0, 600),
                main = "圖 4-3　每 10,000 隻動物中，警報響了的是誰？（盛行率 1%）",
                ylab = "隻數（每 10,000 隻）", xlab = "")
text(mids, counts + 25, labels = round(counts), cex = 0.9)
legend("topleft", bty = "n", fill = c(COL_SIM, COL_THEORY),
       legend = c("模擬（200,000 隻換算）", "理論（95 與 495）"), border = NA)
mtext(paste0("響了 95 + 495 = 590 次，其中只有 95 次是盜賊：95 / 590 ≈ 16.1%；種子 = ",
             SEED, "；資料來源：本組 R 模擬"), side = 1, line = 3, cex = 0.8)
invisible(dev.off())
