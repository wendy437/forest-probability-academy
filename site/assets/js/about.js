/* about.js：方法與結果頁，從 results_data.js 填入各關 R 結果與 Python 精確值 */
"use strict";

(function () {
  var data = window.FPA_RESULTS && window.FPA_RESULTS.levels;

  /* 每一關的「情境」怎麼寫 */
  function label(level, row) {
    if (level === "1") { return (row.scenario === "switch" ? "換洞" : "不換") + "（n = " + row.n + "、k = " + row.k + "）"; }
    if (level === "2") { return "d = " + row.d + "、k = " + row.k; }
    if (level === "3") { return "n = " + row.n; }
    return row.scenario;
  }

  function fmt(level, x) {
    return level === "3" ? x.toFixed(2) : FPA.pct(x, 2);
  }
  function fmtSe(level, x) {
    return level === "3" ? x.toFixed(3) : FPA.pct(x, 2);
  }

  function render(level) {
    var body = document.getElementById("rows-" + level);
    if (!body) { return; }
    var lv = data && data[level];
    if (!lv) {
      body.innerHTML = "<tr><td colspan=\"6\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      return;
    }
    body.innerHTML = lv.rows.map(function (row) {
      return "<tr><td>" + label(level, row) + "</td><td>" + fmt(level, row.estimate) + "</td><td>" +
        fmtSe(level, row.se) + "</td><td>" + fmt(level, row.ci_low) + " – " + fmt(level, row.ci_high) +
        "</td><td>" + FPA.fracText(row.python_fraction, row.theory) + "</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    document.getElementById("sha-" + level).textContent = "資料來源：" + lv.csv +
      "（SHA-256 " + lv.csv_sha256.slice(0, 16) + "…，完整值見資料說明）。";
  }

  if (data) { Object.keys(data).forEach(render); }   // 只畫有結果的關卡

  var names = { "1": "第 1 關 三個樹洞", "2": "第 2 關 森林生日派對", "3": "第 3 關 小熊集蜂蜜貼紙", "4": "第 4 關 狐狸探長的警報器" };
  var cov = document.getElementById("coverage-rows");
  if (data) {
    cov.innerHTML = Object.keys(data).sort().map(function (k) {
      var r = data[k].coverage.rate;
      return "<tr><th scope=\"row\">" + names[k] + "</th><td>" + FPA.pct(r) + "</td><td>" +
        (r >= 0.935 && r <= 0.965 ? "是" : "否") + "</td></tr>";
    }).join("");
  }
}());
