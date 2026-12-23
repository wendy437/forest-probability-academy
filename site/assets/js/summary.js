/* summary.js：森林慶典結局＋四關直覺誤差與前後測對照（只讀本機紀錄）
   vibe coding 第 2 輪（2026-12-20）：四關的變化題都完成，慶典就順利舉行；否則列出還差哪幾件事。 */
"use strict";

(function () {
  var LEVELS = [
    // common：常見直覺答案；truth：該題正確答案（用來畫橘色對照線）
    { id: "level1", name: "第 1 關 三個樹洞", unit: "%", common: 50, truth: 200 / 3,
      href: "level1_monty.htm", task: "幫栗栗找回橡果" },
    { id: "level2", name: "第 2 關 森林生日派對", unit: "隻", common: 183, truth: 23,
      href: "level2_birthday.htm", task: "幫蜜蜜準備生日蛋糕" },
    { id: "level3", name: "第 3 關 小熊集蜂蜜貼紙", unit: "罐", common: 6, truth: 14.7,
      href: "level3_coupon.htm", task: "集滿貼紙換慶典蜂蜜" },
    { id: "level4", name: "第 4 關 狐狸偵探抓小偷", unit: "%", common: 95, truth: 1900 / 118,
      href: "level4_bayes.htm", task: "陪橘探長找回蜂蜜" }
  ];
  var AXIS_MAX = 16;   // 橫軸上限 16 倍；超過的畫到最右邊並標示

  /* 誤差倍數 → 橫條長度（%）；對數刻度，1 倍為 0 */
  function barWidth(ratio) {
    var w = Math.log(Math.min(ratio, AXIS_MAX)) / Math.log(AXIS_MAX) * 100;
    return Math.max(w, 1.5);   // 完全猜中也留一點點長度，看得到
  }

  function barHtml(kind, label, rec) {
    if (!rec) {
      return "<div class=\"bar-line\"><span class=\"bar-kind\">" + label + "</span><span class=\"bar-none\">尚未挑戰</span></div>";
    }
    var r = FPA.errorRatio(rec.guess, rec.truth);
    if (isNaN(r)) { return ""; }
    return "<div class=\"bar-line\"><span class=\"bar-kind\">" + label + "</span>" +
      "<span class=\"bar-track\"><span class=\"bar bar-" + kind + "\" style=\"width:" + barWidth(r).toFixed(1) + "%\"></span></span>" +
      "<span class=\"bar-value\">" + r.toFixed(2) + " 倍" + (r > AXIS_MAX ? "（超出圖）" : "") + "</span></div>";
  }

  function renderChart(data) {
    var items = LEVELS.map(function (lv) {
      var d = data[lv.id] || {};
      var pre = d.pre ? FPA.errorRatio(d.pre.guess, d.pre.truth) : -1;
      return { lv: lv, d: d, pre: isNaN(pre) ? -1 : pre };
    });
    items.sort(function (a, b) { return b.pre - a.pre; });   // 前測誤差由大到小
    document.getElementById("summary-chart").innerHTML = items.map(function (it) {
      var common = FPA.errorRatio(it.lv.common, it.lv.truth);
      return "<div class=\"bar-group\"><p class=\"bar-title\">" + it.lv.name + "</p>" +
        "<div class=\"bar-area\"><span class=\"bar-common\" style=\"left:calc(3em + 0.5rem + (100% - 10.5em - 1rem) * " +
        (barWidth(common) / 100).toFixed(3) + ")\" " +
        "title=\"常見直覺答案 " + it.lv.common + " " + it.lv.unit + "：" + common.toFixed(2) + " 倍\"></span>" +
        barHtml("pre", "前測", it.d.pre) + barHtml("post", "後測", it.d.post) + "</div>" +
        "<p class=\"bar-note\">橘線：常見直覺答案 " + it.lv.common + " " + it.lv.unit + "，差 " + common.toFixed(2) + " 倍</p></div>";
    }).join("");
  }

  function cell(rec) {
    if (!rec) { return "<td>尚未挑戰</td><td>—</td>"; }
    var r = FPA.errorRatio(rec.guess, rec.truth);
    return "<td>猜 " + rec.guess + "，正確 " + (Math.round(rec.truth * 100) / 100) + "</td>" +
           "<td>" + (isNaN(r) ? "—" : r.toFixed(2) + " 倍（" + FPA.direction(rec.guess, rec.truth) + "）") + "</td>";
  }

  /* 徽章：完成變化題（有後測紀錄）就亮起來 */
  function renderBadges(data) {
    var got = 0;
    document.getElementById("badge-row").innerHTML = FPA.BADGES.map(function (b) {
      var has = !!(data[b.id] && data[b.id].post);
      if (has) { got++; }
      return "<div class=\"badge-item\"><span class=\"badge" + (has ? "" : " badge-missing") + "\">" +
        "<img src=\"assets/img/" + b.img + ".png\" alt=\"\"></span><br>" + b.name + (has ? "" : "（未獲得）") + "</div>";
    }).join("");
    document.getElementById("badge-count").textContent = "已集到 " + got + " / " + FPA.BADGES.length + " 枚徽章" +
      (got === FPA.BADGES.length ? "，全部集滿！" : "");
  }

  /* 慶典結局：完成變化題（有後測紀錄）才算解決那件事 */
  function done(data, id) { return !!(data[id] && data[id].post); }

  function castImg(file, alt) {
    return "<img class=\"bob\" src=\"assets/img/" + file + "\" alt=\"" + alt + "\">";
  }

  function renderFestival(data) {
    var todo = LEVELS.filter(function (lv) { return !done(data, lv.id); });
    var all = todo.length === 0;
    document.getElementById("festival-title").textContent = all ? "森林慶典順利舉行！" : "森林慶典還在準備中……";
    document.getElementById("festival-cast").innerHTML =
      castImg(all ? "owl_happy.png" : "owl_teacher.png", "呼呼老師") +
      castImg(done(data, "level1") ? "squirrel_happy.png" : "squirrel.png", "松鼠栗栗") +
      castImg(done(data, "level2") && done(data, "level3") ? "bear_happy.png" : "bear.png", "小熊蜜蜜") +
      castImg(done(data, "level4") ? "fox_happy.png" : "fox.png", "狐狸橘探長");
    var solved = LEVELS.length - todo.length;
    document.getElementById("festival-msg").textContent = all
      ? "慶典開始了！栗栗的橡果堆成小山，生日蛋糕點上了蠟燭，大罐蜂蜜擺在正中央，橘探長的警報器也安安靜靜。" +
        "呼呼老師舉起杯子：「謝謝新同學，用機率幫大家解決了四件事！」"
      : "明天就是森林慶典！" + (solved > 0 ? "你已經解決 " + solved + " 件事，" : "") +
        "還差 " + todo.length + " 件事要幫忙：";
    document.getElementById("festival-todo").innerHTML = todo.map(function (lv) {
      return "<li><a href=\"" + lv.href + "\">" + lv.name.slice(0, 5) + "：" + lv.task + "</a></li>";
    }).join("");
    document.getElementById("festival-confetti").hidden = !all;
  }

  function render() {
    var data = FPA.loadProgress();
    renderFestival(data);
    renderBadges(data);
    var rows = "", worst = null, both = 0, better = 0;
    LEVELS.forEach(function (lv) {
      var d = data[lv.id] || {};
      rows += "<tr><th scope=\"row\">" + lv.name.slice(0, 5) + "<span class=\"lv-long\">" + lv.name.slice(5) + "</span></th>" +
        cell(d.pre) + cell(d.post) + "</tr>";
      if (d.pre) {
        var r = FPA.errorRatio(d.pre.guess, d.pre.truth);
        if (!isNaN(r) && (worst === null || r > worst.ratio)) { worst = { name: lv.name, ratio: r }; }
        // 前測與後測都有的關卡：後測誤差比前測小才算變準
        var r2 = d.post ? FPA.errorRatio(d.post.guess, d.post.truth) : NaN;
        if (!isNaN(r) && !isNaN(r2)) { both += 1; if (r2 < r) { better += 1; } }
      }
    });
    document.getElementById("summary-rows").innerHTML = rows;
    renderChart(data);
    // 依實際結果：後測變準的關卡過半才說變準了，否則用中性說法，不預設玩家一定進步
    var after = (both > 0 && better * 2 > both)
      ? "換了數字之後，" + both + " 關裡有 " + better + " 關的後測誤差比前測小，你的直覺變準了！"
      : "比一比深綠和藍色：換了數字之後，你的直覺有變準嗎？";
    document.getElementById("owl-summary").textContent = worst
      ? "呼呼老師：你的直覺在「" + worst.name + "」差最多，一開始差了 " + worst.ratio.toFixed(2) + " 倍。" + after
      : "呼呼老師：你還沒有挑戰任何關卡，先去玩一關吧！";
    if (!FPA.storageAvailable) {
      document.getElementById("storage-note").textContent =
        "注意：這個瀏覽器不允許儲存紀錄，關閉頁面後紀錄會消失。";
    }
  }

  document.getElementById("clear-btn").addEventListener("click", function () {
    FPA.clearProgress();
    render();
  });
  render();
}());
