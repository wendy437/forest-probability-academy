# ============================================================
# level1_monty.R：第 1 關「三個樹洞」（蒙提霍爾問題，推廣到 n 個樹洞）
#
# 故事：松鼠栗栗把橡果藏在 n 個樹洞之一。你先選一個洞，
#       知道答案的呼呼老師打開 k 個「沒有橡果、也不是你選的」洞，
#       問你要不要換到剩下的某個洞。
#
# 理論值：不換贏 = 1/n；換贏 = (n−1) / [n (n−1−k)]
#
# 輸出：
#   output/level1_monty.csv        每個情境的估計值、SE、95% CI、理論值
#   figures/level1_convergence.png 圖 1-1 收斂圖（n = 3、換洞）
#   figures/level1_coverage.png    圖 1-2 涵蓋率實驗
#
# 執行方式：工作目錄設在 R/，然後 source("level1_monty.R")
# 只用 base R；模擬用 for 迴圈 + sample()
# ============================================================

source("utils.R")

# ------------------------------------------------------------
# pick()：從 x 裡隨機抽 size 個（不重複）
# 注意：sample(x, 1) 在 x 只有一個數字時，會變成從 1:x 裡抽，
#       這是 R 的陷阱，所以只剩一個選項時直接回傳它。
# ------------------------------------------------------------
pick <- function(x, size) {
  if (length(x) == size) return(x)
  x[sample.int(length(x), size)]
}

# ------------------------------------------------------------
# theory_monty()：理論值
# ------------------------------------------------------------
theory_monty <- function(n, k, strategy) {
  if (strategy == "stay") return(1 / n)
  (n - 1) / (n * (n - 1 - k))
}

# ------------------------------------------------------------
# play_monty()：玩 n_sim 次，回傳一個表格，
#   stay 欄 = 不換有沒有贏（1/0），switch 欄 = 換洞有沒有贏（1/0）
# ------------------------------------------------------------
play_monty <- function(n, k, n_sim) {
  stopifnot(n >= 3, k >= 1, k <= n - 2, n_sim >= 2)
  holes <- 1:n
  stay_win   <- integer(n_sim)
  switch_win <- integer(n_sim)
  for (i in 1:n_sim) {
    acorn  <- sample.int(n, 1)                        # 橡果藏在哪個洞
    choice <- sample.int(n, 1)                        # 你第一次選的洞
    can_open <- setdiff(holes, c(choice, acorn))      # 老師可以開的洞
    opened   <- pick(can_open, k)                     # 老師開了哪些洞
    remaining <- setdiff(holes, c(choice, opened))    # 可以換過去的洞
    target   <- pick(remaining, 1)                    # 換到哪個洞
    stay_win[i]   <- as.integer(choice == acorn)
    switch_win[i] <- as.integer(target == acorn)
  }
  data.frame(stay = stay_win, switch = switch_win)
}

# ------------------------------------------------------------
# 1. 各情境模擬（每個情境 N = 10,000 次）
# ------------------------------------------------------------
set.seed(SEED)
N <- 10000

# n, k 的組合：經典版、四洞兩種開法、後測變化題（五洞開三個）
settings <- data.frame(n = c(3, 4, 4, 5),
                       k = c(1, 1, 2, 3))

rows <- list()
games_classic <- NULL                        # 留著畫收斂圖用
for (s in 1:nrow(settings)) {
  n <- settings$n[s]
  k <- settings$k[s]
  games <- play_monty(n, k, N)
  if (n == 3 && k == 1) games_classic <- games
  for (strategy in c("stay", "switch")) {
    summ <- mc_summary(games[[strategy]], type = "proportion")
    rows[[length(rows) + 1]] <- make_result_row(
      level = 1, scenario = strategy, summary = summ,
      theory = theory_monty(n, k, strategy), n = n, k = k)
  }
}
result <- do.call(rbind, rows)

# ------------------------------------------------------------
# 2. 檢查後寫出 csv
# ------------------------------------------------------------
check_results(result, is_probability = TRUE)
# 每個情境的估計值都應該離理論值不遠（4 個 SE 以內）
stopifnot(all(abs(result$estimate - result$theory) <= 4 * result$se))
# 同一種子重跑要得到一模一樣的結果（可重現性）
set.seed(SEED)
again <- play_monty(settings$n[1], settings$k[1], N)
stopifnot(identical(mean(again$switch), result$estimate[2]))

dir.create("output", showWarnings = FALSE)
write.csv(result, file.path("output", "level1_monty.csv"),
          row.names = FALSE, fileEncoding = "UTF-8")
print(result)

# ------------------------------------------------------------
# 3. 圖 1-1 收斂圖：n = 3、換洞贏的比例
# ------------------------------------------------------------
dir.create("figures", showWarnings = FALSE)
plot_convergence(games_classic$switch, theory = 2 / 3,
                 file = "level1_convergence.png",
                 main = "圖 1-1　三個樹洞：換洞贏的比例隨模擬次數收斂",
                 ylab = "換洞贏的比例（0–1）")

# ------------------------------------------------------------
# 4. 圖 1-2 涵蓋率實驗：重複 1,000 次「N = 1,000 的模擬＋95% CI」
# ------------------------------------------------------------
set.seed(SEED)
covered <- coverage_check(function(m) play_monty(3, 1, m)$switch,
                          theory = 2 / 3, n_sim = 1000, n_rep = 1000)
coverage_rate <- mean(covered)
cat("第 1 關涵蓋率：", coverage_rate, "\n")
stopifnot(coverage_rate >= 0.935, coverage_rate <= 0.965)
plot_coverage(covered, file = "level1_coverage.png",
              main = "圖 1-2　三個樹洞（換洞）：95% 信賴區間的涵蓋率")
write.csv(data.frame(level = 1, scenario = "switch", n = 3, k = 1,
                     n_sim = 1000, n_rep = 1000, coverage = coverage_rate,
                     seed = SEED),
          file.path("output", "level1_coverage.csv"),
          row.names = FALSE, fileEncoding = "UTF-8")
