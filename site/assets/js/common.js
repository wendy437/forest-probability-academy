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

/* ---------- vibe coding：讓呈現更像遊戲（計算不變） ---------- */

/* 數字「跳出來」：換文字並重新播放 CSS 跳動動畫（系統設定減少動態時由 CSS 關閉） */
FPA.popText = function (el, text, baseClass) {
  el.textContent = text;
  el.className = baseClass;
  void el.offsetWidth;            // 讓瀏覽器重新開始動畫
  el.className = baseClass + " pop";
};

/* 「跳過劇情」：在 root 元素加上 skip-story，CSS 隱藏 .story-only；設定存在本機 */
FPA.storyToggle = function (root, btn) {
  function apply(skip) {
    if (root.classList) { root.classList.toggle("skip-story", skip); }
    else { root.className = root.className.replace(/\s*skip-story/g, "") + (skip ? " skip-story" : ""); }
    btn.textContent = skip ? "顯示劇情" : "跳過劇情";
    btn.setAttribute("aria-pressed", skip ? "true" : "false");
  }
  apply(!!FPA.getSetting("skipStory"));
  btn.addEventListener("click", function () {
    var skip = !FPA.getSetting("skipStory");
    FPA.setSetting("skipStory", skip);
    apply(skip);
  });
};

/* 一次只顯示一個步驟（vibe coding 第 3 輪，2026-12-23）
   ids：五個步驟的區塊 id；titles：步驟名稱。上方顯示 ● ● ○ ○ ○ 與「2 / 5」，可按「上一步」「下一步」。
   reach(n, delay)：第 n 步可以去了；有 delay（毫秒）就在 delay 後自動換過去（中途按上一步會取消）。 */
FPA.STEP_IDS = ["play", "sim", "post", "next", "explain"];
FPA.STEP_TITLES = ["闖關", "呼呼老師的魔法", "慶典彩排", "過關", "為什麼？"];
FPA.steps = function (ids, titles) {
  var cur = 1, max = 1, timer = null;
  var $ = function (id) { return document.getElementById(id); };
  var later = (typeof window !== "undefined" && window.setTimeout) ? function (fn, ms) { return window.setTimeout(fn, ms); }
                                                                   : function (fn) { fn(); return null; };
  var cancel = function () {
    if (timer !== null && typeof window !== "undefined" && window.clearTimeout) { window.clearTimeout(timer); }
    timer = null;
  };
  function setOff(el, off) {
    var c = (el.className || "").replace(/\s*\bstep-off\b/g, "");
    el.className = off ? (c ? c + " step-off" : "step-off") : c;
  }
  function render() {
    ids.forEach(function (id, i) { setOff($(id), i + 1 !== cur); });
    var dots = "";
    for (var i = 1; i <= ids.length; i++) {
      dots += "<li class=\"" + (i === cur ? "dot-now" : (i <= max ? "dot-done" : "dot-todo")) + "\" title=\"" +
        titles[i - 1] + "\">" + (i <= max ? "●" : "○") + "</li>";
    }
    $("step-dots").innerHTML = dots;
    $("step-count").textContent = cur + " / " + ids.length + "　" + titles[cur - 1];
    $("step-prev").disabled = cur === 1;
    $("step-next").hidden = cur >= max;
    if (typeof window !== "undefined" && window.scrollTo) { window.scrollTo(0, 0); }
  }
  function go(n) {
    cancel();
    cur = Math.max(1, Math.min(n, max));
    render();
  }
  $("step-prev").addEventListener("click", function () { go(cur - 1); });
  $("step-next").addEventListener("click", function () { go(cur + 1); });
  render();
  return {
    go: go,
    reach: function (n, delay) {
      if (n > max) { max = Math.min(n, ids.length); }
      if (delay === undefined) { render(); return; }
      cancel();
      $("step-next").hidden = false;
      timer = later(function () { timer = null; go(n); }, delay);
    },
    current: function () { return cur; },
    reached: function () { return max; }
  };
};

/* 依誤差倍數決定角色表情：happy（≤ 1.25 倍，接近）、near（≤ 2 倍）、far（其他，含猜 0） */
FPA.mood = function (ratio) {
  if (isNaN(ratio)) { return "far"; }
  if (ratio <= FPA.CLOSE_ENOUGH) { return "happy"; }
  return ratio <= 2 ? "near" : "far";
};

/* 過關徽章：完成該關變化題（後測）即獲得；總結頁依本機紀錄顯示 */
FPA.BADGES = [
  { id: "level1", name: "橡果徽章", img: "acorn" },
  { id: "level2", name: "蛋糕徽章", img: "cake" },
  { id: "level3", name: "蜂蜜徽章", img: "honey_jar" },
  { id: "level4", name: "警報器徽章", img: "alarm" }
];

window.FPA = FPA;
