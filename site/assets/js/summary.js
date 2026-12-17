/* summary.js：四關直覺誤差與前後測對照（只讀本機紀錄） */
"use strict";

(function () {
  var LEVELS = [
    { id: "level1", name: "第 1 關 三個樹洞", unit: "%" },
    { id: "level2", name: "第 2 關 森林生日派對", unit: "隻" },
    { id: "level3", name: "第 3 關 小熊集蜂蜜貼紙", unit: "罐" },
    { id: "level4", name: "第 4 關 狐狸偵探抓小偷（可選）", unit: "%" }
  ];

  function cell(rec) {
    if (!rec) { return "<td>尚未挑戰</td><td>—</td>"; }
    var r = FPA.errorRatio(rec.guess, rec.truth);
    return "<td>猜 " + rec.guess + "，正確 " + (Math.round(rec.truth * 100) / 100) + "</td>" +
           "<td>" + (isNaN(r) ? "—" : r.toFixed(2) + " 倍（" + FPA.direction(rec.guess, rec.truth) + "）") + "</td>";
  }

  function render() {
    var data = FPA.loadProgress();
    var rows = "", worst = null;
    LEVELS.forEach(function (lv) {
      var d = data[lv.id] || {};
      rows += "<tr><th scope=\"row\">" + lv.name + "</th>" + cell(d.pre) + cell(d.post) + "</tr>";
      if (d.pre) {
        var r = FPA.errorRatio(d.pre.guess, d.pre.truth);
        if (!isNaN(r) && (worst === null || r > worst.ratio)) { worst = { name: lv.name, ratio: r }; }
      }
    });
    document.getElementById("summary-rows").innerHTML = rows;
    document.getElementById("owl-summary").textContent = worst
      ? "呼呼老師：目前你的直覺在「" + worst.name + "」差最多，前測差了 " + worst.ratio.toFixed(2) + " 倍。"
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
