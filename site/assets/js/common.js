/* common.js：各頁共用的計算與繪圖小工具（不連網、不存資料） */
"use strict";

var FPA = window.FPA || {};

/* 誤差倍數：max(猜測/正確, 正確/猜測)，1 代表完全猜中 */
FPA.errorRatio = function (guess, truth) {
  if (!(guess > 0) || !(truth > 0)) { return NaN; }
  return Math.max(guess / truth, truth / guess);
};

/* 高估或低估 */
FPA.direction = function (guess, truth) {
  if (guess > truth) { return "高估"; }
  if (guess < truth) { return "低估"; }
  return "猜中";
};

/* 後測誤差倍數 ≤ 1.25 視為「接近正確」（見 docs/PLAN.md 第 6 節） */
FPA.CLOSE_ENOUGH = 1.25;

/* 由 0/1 或數值陣列算出估計值、標準誤與 95% 信賴區間 */
FPA.summarize = function (values, type) {
  var n = values.length, sum = 0, i;
  for (i = 0; i < n; i++) { sum += values[i]; }
  var est = sum / n, se;
  if (type === "mean") {
    var ss = 0;
    for (i = 0; i < n; i++) { ss += (values[i] - est) * (values[i] - est); }
    se = Math.sqrt(ss / (n - 1)) / Math.sqrt(n);
  } else {
    se = Math.sqrt(est * (1 - est) / n);
  }
  return { n: n, estimate: est, se: se, ciLow: est - 1.96 * se, ciHigh: est + 1.96 * se };
};

/* 讀取數字輸入；不合法時回傳 null（由呼叫端讓呼呼老師提示） */
FPA.readNumber = function (text, min, max) {
  if (text === null || String(text).trim() === "") { return null; }
  var x = Number(text);
  if (!isFinite(x) || x < min || x > max) { return null; }
  return x;
};

/* 輸入整理：全形數字轉半形、全形句點轉半形、去掉 % 與空白 */
FPA.cleanText = function (text) {
  return String(text === null || text === undefined ? "" : text)
    .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/．/g, ".")
    .replace(/[%％\s]/g, "");
};

/* 讀整數（先整理輸入）；不合法回傳 null */
FPA.readInt = function (text, min, max) {
  var x = FPA.readNumber(FPA.cleanText(text), min, max);
  if (x === null || Math.floor(x) !== x) { return null; }
  return x;
};

/* 精確分數太長時改顯示小數（完整分數在 python/output/cross_validation.csv） */
FPA.fracText = function (frac, value, digits) {
  var dec = value.toFixed(digits === undefined ? 4 : digits);
  return String(frac).length <= 15 ? frac + "（" + dec + "）" : dec;
};

FPA.pct = function (p, digits) {
  return (p * 100).toFixed(digits === undefined ? 1 : digits) + "%";
};

/* 在 canvas 上畫收斂圖：累積估計值（藍線）與理論值（橘色虛線） */
FPA.drawConvergence = function (canvas, values, theory, yLabel) {
  var ctx = canvas.getContext("2d");
  var w = canvas.width, h = canvas.height, pad = 44;
  ctx.clearRect(0, 0, w, h);
  var running = [], sum = 0, i;
  for (i = 0; i < values.length; i++) { sum += values[i]; running.push(sum / (i + 1)); }
  var lo = theory, hi = theory;
  var start = Math.min(9, running.length - 1);
  for (i = start; i < running.length; i++) { lo = Math.min(lo, running[i]); hi = Math.max(hi, running[i]); }
  var margin = (hi - lo) * 0.15 || 0.05; lo -= margin; hi += margin;
  function x(k) { return pad + (w - 2 * pad) * (Math.log(k + 1) / Math.log(running.length)); }
  function y(v) { return h - pad - (h - 2 * pad) * (v - lo) / (hi - lo); }
  ctx.strokeStyle = "#999"; ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);
  ctx.setLineDash([8, 6]); ctx.strokeStyle = "#D55E00"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(pad, y(theory)); ctx.lineTo(w - pad, y(theory)); ctx.stroke();
  ctx.setLineDash([]); ctx.strokeStyle = "#0072B2"; ctx.lineWidth = 2; ctx.beginPath();
  for (i = start; i < running.length; i++) {
    if (i === start) { ctx.moveTo(x(i), y(running[i])); } else { ctx.lineTo(x(i), y(running[i])); }
  }
  ctx.stroke();
  ctx.fillStyle = "#1d1d1d"; ctx.font = "14px sans-serif";
  ctx.fillText(yLabel + "（藍：模擬累積估計；橘虛線：理論值）", pad, pad - 12);
  ctx.fillText("模擬次數（對數刻度）→ " + values.length, pad, h - 12);
};

window.FPA = FPA;
