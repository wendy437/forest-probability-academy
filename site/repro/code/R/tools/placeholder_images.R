# ============================================================
# placeholder_images.R：產生網站用的「暫代圖」（PNG）
#
# 正式角色與道具圖由本人另外提供（同名 PNG 直接覆蓋即可生效）。
# 這支程式只畫簡單的幾何圖形，讓網站在正式圖放入前也能正常顯示。
# 不屬於統計分析流程，run_all.R 不會執行它。
#
# 2026-12-20：本人已放入 30 張正式 PNG。為避免誤執行蓋掉正式圖，
# 預設遇到已存在的檔案就停止；確定要重畫暫代圖時，先設定 OVERWRITE <- TRUE。
#
# 執行方式：工作目錄設在 R/，然後 source("tools/placeholder_images.R")
# 輸出位置：../site/assets/img/*.png
# ============================================================

OUT_DIR <- file.path("..", "site", "assets", "img")
if (!exists("OVERWRITE")) OVERWRITE <- FALSE

# 色盲友善、偏森林感的顏色
BROWN  <- "#8a5a33"; DARK <- "#5a3b20"; CREAM <- "#f3dcc0"; ORANGE <- "#d9822b"
GREEN  <- "#2e7d5b"; FOREST <- "#1f4d3a"; YELLOW <- "#E69F00"; BLUE <- "#0072B2"
RED    <- "#c0392b"; PINK <- "#f2a7b5"; GREY <- "#9e9e9e"

# ---- 共用：開一張透明畫布，座標 0–100 ----
canvas <- function(name, w = 400, h = 400) {
  target <- file.path(OUT_DIR, paste0(name, ".png"))
  if (file.exists(target) && !isTRUE(OVERWRITE))
    stop(target, " 已存在（可能是正式圖），停止；確定要覆蓋請先設定 OVERWRITE <- TRUE")
  png(file.path(OUT_DIR, paste0(name, ".png")), width = w, height = h,
      bg = "transparent", res = 96)
  par(mar = c(0, 0, 0, 0))
  plot.new()
  plot.window(xlim = c(0, 100 * w / h), ylim = c(0, 100), asp = 1)
}
done <- function(label) {
  text(par("usr")[2] / 2, 3, paste0("暫代圖：", label), cex = 0.8, col = "#555555")
  dev.off()
}
circle <- function(x, y, r, col, border = NA, lwd = 2) {
  t <- seq(0, 2 * pi, length.out = 120)
  polygon(x + r * cos(t), y + r * sin(t), col = col, border = border, lwd = lwd)
}
ellipse <- function(x, y, rx, ry, col, border = NA) {
  t <- seq(0, 2 * pi, length.out = 120)
  polygon(x + rx * cos(t), y + ry * sin(t), col = col, border = border)
}
# 嘴巴：mood = "happy"（笑）、"sad"（嘴角向下）、"surprised"（張嘴）、"neutral"
mouth <- function(x, y, w, mood = "neutral") {
  if (mood == "surprised") { circle(x, y, w * 0.35, DARK); return(invisible()) }
  t <- seq(0, pi, length.out = 30)
  dy <- if (mood == "happy") -w * 0.5 else if (mood == "sad") w * 0.5 else -w * 0.15
  lines(x + w * cos(t), y + dy * sin(t), lwd = 4, col = DARK)
}
eyes <- function(x1, x2, y, r, mood = "neutral") {
  if (mood == "happy") {
    t <- seq(0, pi, length.out = 20)
    for (x in c(x1, x2)) lines(x + r * cos(t), y + r * sin(t), lwd = 5, col = DARK)
  } else {
    for (x in c(x1, x2)) { circle(x, y, r, "#1d1d1d"); circle(x + r * 0.3, y + r * 0.3, r * 0.3, "white") }
  }
}

# ---------------- 角色 ----------------
owl <- function(name, mood = "neutral", pointer = FALSE) {
  canvas(name)
  ellipse(50, 45, 32, 36, BROWN)                     # 身體
  ellipse(50, 38, 20, 24, CREAM)                     # 肚子
  polygon(c(22, 28, 38), c(70, 88, 74), col = DARK, border = NA)   # 耳羽
  polygon(c(78, 72, 62), c(70, 88, 74), col = DARK, border = NA)
  circle(38, 62, 11, "white", BROWN, 3); circle(62, 62, 11, "white", BROWN, 3)
  eyes(38, 62, 62, 5, if (mood == "happy") "happy" else "neutral")
  polygon(c(46, 54, 50), c(54, 54, 46), col = YELLOW, border = NA) # 嘴
  polygon(c(30, 70, 70, 30), c(90, 90, 96, 96), col = FOREST, border = NA) # 學士帽
  polygon(c(35, 65, 50), c(90, 90, 84), col = FOREST, border = NA)
  if (pointer) { segments(80, 30, 97, 70, lwd = 6, col = DARK); circle(97, 70, 3, YELLOW) }
  if (mood == "happy") mouth(50, 30, 6, "happy")
  done(switch(name, owl_teacher = "呼呼老師", owl_explain = "呼呼老師（解說）", owl_happy = "呼呼老師（開心）"))
}
squirrel <- function(name, mood = "neutral") {
  canvas(name)
  polygon(c(62, 95, 92, 70), c(15, 40, 85, 60), col = ORANGE, border = NA)  # 尾巴
  circle(85, 75, 12, ORANGE)
  ellipse(45, 35, 24, 28, "#c97436")                 # 身體
  ellipse(45, 30, 14, 18, CREAM)
  circle(45, 68, 20, "#c97436")                       # 頭
  polygon(c(30, 33, 40), c(80, 95, 84), col = "#b5652b", border = NA)
  polygon(c(50, 57, 60), c(84, 95, 80), col = "#b5652b", border = NA)
  ellipse(45, 62, 12, 8, CREAM)
  eyes(38, 52, 70, 3, if (mood == "happy") "happy" else "neutral")
  mouth(45, 60, 5, mood)
  if (mood == "sad") { segments(36, 66, 35, 62, col = BLUE, lwd = 3) }   # 眼淚
  done(switch(name, squirrel = "松鼠栗栗", squirrel_happy = "栗栗（開心）", squirrel_sad = "栗栗（難過）"))
}
bear <- function(name, mood = "neutral") {
  canvas(name)
  ellipse(50, 33, 30, 30, BROWN)                     # 身體
  ellipse(50, 30, 18, 20, CREAM)
  circle(30, 82, 9, BROWN); circle(70, 82, 9, BROWN) # 耳朵
  circle(30, 82, 5, CREAM); circle(70, 82, 5, CREAM)
  circle(50, 66, 22, BROWN)                           # 頭
  ellipse(50, 60, 10, 7, CREAM)
  eyes(42, 58, 71, 3, if (mood == "happy") "happy" else "neutral")
  circle(50, 63, 2.5, DARK)
  mouth(50, 56, 5, if (mood == "neutral") "neutral" else mood)
  done(switch(name, bear = "小熊蜜蜜", bear_happy = "蜜蜜（開心）", bear_surprised = "蜜蜜（驚訝）"))
}
fox <- function(name, mood = "neutral") {
  canvas(name)
  polygon(c(70, 98, 80), c(20, 30, 50), col = ORANGE, border = NA)    # 尾巴
  polygon(c(92, 98, 94), c(26, 30, 34), col = "white", border = NA)
  ellipse(50, 30, 24, 26, ORANGE)                     # 身體
  ellipse(50, 26, 13, 17, "white")
  polygon(c(25, 75, 50), c(78, 78, 48), col = ORANGE, border = NA)    # 臉
  polygon(c(25, 32, 40), c(78, 96, 78), col = ORANGE, border = NA)    # 耳朵
  polygon(c(60, 68, 75), c(78, 96, 78), col = ORANGE, border = NA)
  polygon(c(36, 64, 50), c(66, 66, 48), col = "white", border = NA)
  eyes(40, 60, 70, 3, if (mood == "happy") "happy" else "neutral")
  circle(50, 50, 2.5, DARK)
  if (mood == "surprised") circle(50, 44, 2.5, DARK)
  segments(30, 76, 70, 76, lwd = 4, col = FOREST)                       # 偵探帽沿
  polygon(c(35, 65, 60, 40), c(76, 76, 86, 86), col = FOREST, border = NA)
  done(switch(name, fox = "狐狸橘探長", fox_happy = "橘探長（開心）", fox_surprised = "橘探長（驚訝）"))
}
guest <- function(name, label, body, kind) {
  canvas(name)
  ellipse(50, 32, 22, 24, body)
  circle(50, 62, 18, body)
  if (kind == "rabbit") { ellipse(42, 88, 4, 14, body); ellipse(58, 88, 4, 14, body)
                          ellipse(42, 88, 2, 10, PINK); ellipse(58, 88, 2, 10, PINK) }
  if (kind == "hedgehog") for (a in seq(0.2, pi - 0.2, length.out = 9))
    polygon(c(50 + 16 * cos(a - 0.15), 50 + 30 * cos(a), 50 + 16 * cos(a + 0.15)),
            c(62 + 16 * sin(a - 0.15), 62 + 30 * sin(a), 62 + 16 * sin(a + 0.15)), col = DARK, border = NA)
  if (kind == "frog") { circle(38, 78, 8, body); circle(62, 78, 8, body) }
  eyes(43, 57, if (kind == "frog") 78 else 66, 3)
  mouth(50, 55, 5, "happy")
  done(label)
}

# ---------------- 道具 ----------------
hole <- function(name, open) {
  canvas(name)
  polygon(c(10, 90, 90, 10), c(0, 0, 60, 60), col = "#6b4a2b", border = NA)  # 樹幹
  ellipse(50, 60, 40, 14, "#6b4a2b")
  ellipse(50, 38, 22, 26, if (open) "#1d1d1d" else "#4a3423")
  if (!open) { ellipse(50, 38, 22, 26, NA, "#2e2017"); for (y in c(28, 38, 48)) segments(32, y, 68, y, col = GREEN, lwd = 6) }
  done(if (open) "打開的樹洞" else "關著的樹洞")
}
acorn <- function() {
  canvas("acorn")
  ellipse(50, 40, 22, 28, BROWN)
  polygon(c(26, 74, 70, 30), c(60, 60, 72, 72), col = DARK, border = NA)
  ellipse(50, 70, 24, 8, DARK)
  segments(50, 76, 54, 88, lwd = 6, col = DARK)
  done("橡果")
}
cake <- function() {
  canvas("cake")
  polygon(c(15, 85, 85, 15), c(15, 15, 50, 50), col = CREAM, border = BROWN, lwd = 3)
  polygon(c(15, 85, 85, 15), c(50, 50, 60, 60), col = PINK, border = NA)
  for (x in c(30, 50, 70)) { polygon(c(x - 2, x + 2, x + 2, x - 2), c(60, 60, 78, 78), col = BLUE, border = NA)
                             polygon(c(x - 3, x + 3, x), c(80, 80, 90), col = YELLOW, border = NA) }
  done("生日蛋糕")
}
honey_jar <- function() {
  canvas("honey_jar")
  polygon(c(20, 80, 85, 15), c(10, 10, 65, 65), col = YELLOW, border = BROWN, lwd = 3)
  polygon(c(18, 82, 82, 18), c(65, 65, 78, 78), col = BROWN, border = NA)
  text(50, 38, "蜂蜜", cex = 2, col = DARK)
  done("蜂蜜罐")
}
alarm <- function() {
  canvas("alarm")
  polygon(c(25, 75, 70, 30), c(25, 25, 70, 70), col = RED, border = DARK, lwd = 3)
  ellipse(50, 70, 20, 10, RED, DARK)
  polygon(c(18, 82, 82, 18), c(15, 15, 25, 25), col = GREY, border = NA)
  for (a in c(-0.6, 0, 0.6)) segments(50 + 30 * sin(a), 80 + 4 * cos(a), 50 + 42 * sin(a), 92 + 4 * cos(a), lwd = 5, col = YELLOW)
  done("警報器")
}
blackboard <- function() {
  canvas("blackboard", 600, 400)
  polygon(c(5, 145, 145, 5), c(15, 15, 95, 95), col = BROWN, border = NA)
  polygon(c(10, 140, 140, 10), c(20, 20, 90, 90), col = FOREST, border = NA)
  text(75, 62, "P = ？", col = "white", cex = 3)
  done("黑板")
}
sticker <- function(i) {
  cols <- c("#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#CC79A7")
  canvas(paste0("sticker_", i), 200, 200)
  circle(50, 52, 42, cols[i], DARK, 3)
  for (a in seq(0, 2 * pi, length.out = 7)[-7]) circle(50 + 18 * cos(a), 55 + 18 * sin(a), 9, "white")
  circle(50, 55, 9, YELLOW)
  text(50, 22, i, cex = 2.2, font = 2, col = DARK)
  done(paste0("貼紙 ", i))
}
bg_forest <- function() {
  canvas("bg_forest", 1600, 600)
  w <- 100 * 1600 / 600
  for (k in 0:19) polygon(c(0, w, w, 0), c(k * 5, k * 5, k * 5 + 5, k * 5 + 5),
                          col = colorRampPalette(c("#cfe8d5", "#f7f3e3"))(20)[k + 1], border = NA)
  polygon(c(0, w, w, 0), c(0, 0, 18, 18), col = "#9cc69b", border = NA)
  set.seed(1)
  for (x in seq(5, w - 5, by = 14)) {
    h <- runif(1, 35, 60)
    polygon(c(x - 2, x + 2, x + 2, x - 2), c(10, 10, 22, 22), col = BROWN, border = NA)
    polygon(c(x - 9, x + 9, x), c(20, 20, 20 + h), col = GREEN, border = NA)
  }
  done("森林背景")
}
title_banner <- function() {
  canvas("title_banner", 1200, 300)
  w <- 400
  polygon(c(10, w - 10, w - 10, 10), c(20, 20, 85, 85), col = "#a8743f", border = DARK, lwd = 4)
  text(w / 2, 55, "森林機率學院", cex = 4.5, font = 2, col = "white")
  done("標題看板")
}

# ---------------- 產生全部 ----------------
dir.create(OUT_DIR, showWarnings = FALSE, recursive = TRUE)
owl("owl_teacher"); owl("owl_explain", pointer = TRUE); owl("owl_happy", "happy")
squirrel("squirrel"); squirrel("squirrel_happy", "happy"); squirrel("squirrel_sad", "sad")
bear("bear"); bear("bear_happy", "happy"); bear("bear_surprised", "surprised")
fox("fox"); fox("fox_happy", "happy"); fox("fox_surprised", "surprised")
hole("hole_closed", FALSE); hole("hole_open", TRUE); acorn(); cake(); honey_jar(); alarm(); blackboard()
guest("guest_rabbit", "客人：兔子", "#e8e0d8", "rabbit")
guest("guest_hedgehog", "客人：刺蝟", "#b08968", "hedgehog")
guest("guest_frog", "客人：青蛙", "#7fbf6a", "frog")
for (i in 1:6) sticker(i)
bg_forest(); title_banner()
cat("暫代圖已產生於", normalizePath(OUT_DIR), "\n")
