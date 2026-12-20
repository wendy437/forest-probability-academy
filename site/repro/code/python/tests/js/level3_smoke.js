/* level3_smoke.js：用 node 實際執行第 3 關的 JS，檢查主要流程。
   用法：node level3_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level3_coupon.js"];
let p = loadPage(site, "level3_coupon.htm", SCRIPTS);
const $ = (id) => p.els[id];

// 1. 一開始只看得到前測；收集冊全部是灰的
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");
for (let i = 1; i <= 6; i++) { assert.strictEqual($("sticker" + i).className, "sticker-missing"); }

// 2. 前測錯誤輸入 → 提示、不記錄
for (const bad of ["", "abc", "0", "-3", "1001"]) {
  $("pre-input").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 1000"), "錯誤輸入應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "錯誤輸入不應寫入紀錄");

// 3. 前測正確輸入（全形小數）：猜 7.5 → 真值 14.7、誤差 1.96 倍
$("pre-input").value = "７．５";
$("pre-btn").fire("click");
assert.strictEqual($("after-pre").hidden, false);
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level3.pre.guess, 7.5);
assert.ok(Math.abs(saved.level3.pre.truth - 14.7) < 1e-9);
assert.ok($("explain-pre").textContent.includes("1.96 倍"), $("explain-pre").textContent);

// 4. R 結果表格：5 列、都通過交叉驗證；涵蓋率 95.8%
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 5);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("r-rows").innerHTML.includes("147/10"));
assert.ok($("cov-sentence").textContent.includes("95.8%"), $("cov-sentence").textContent);

// 5. 模擬參數防呆
const simCases = [["0", "10000", "1 到 50"], ["51", "10000", "1 到 50"], ["2.5", "1000", "1 到 50"],
                  ["6", "50", "100 到 20000"], ["6", "30000", "100 到 20000"]];
for (const [n, runs, hint] of simCases) {
  $("sim-n").value = n; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `n=${n},N=${runs} 應提示 ${hint}`);
}

// 6. 模擬 n = 6、N = 20000：平均離 14.7 在 4 個 SE 內（SD ≈ 6.24）
$("sim-n").value = "6"; $("sim-runs").value = "20000";
$("sim-btn").fire("click");
assert.strictEqual($("sim-out").hidden, false);
const est = parseFloat($("sim-msg").textContent.match(/平均買了 ([\d.]+) 罐/)[1]);
assert.ok(Math.abs(est - 14.7) < 4 * Math.sqrt(38.99 / 20000) + 0.01, "估計 " + est);
assert.ok($("sim-msg").textContent.includes("中位數"));

// 7. 邊界：n = 1 每次都 1 罐
$("sim-n").value = "1"; $("sim-runs").value = "100";
$("sim-btn").fire("click");
assert.ok($("sim-msg").textContent.includes("平均買了 1.00 罐"));
assert.ok($("sim-rows").innerHTML.includes("<td>0.000</td>"));

// 8. 親手買：一直買到集滿 → 6 張都亮、小熊開心；重新收集會清空
$("until-btn").fire("click");
assert.ok($("play-msg").textContent.includes("集滿了"));
for (let i = 1; i <= 6; i++) { assert.strictEqual($("sticker" + i).className, "sticker-got"); }
assert.ok($("play-bear").src.includes("bear_happy"));
assert.ok($("play-tally").textContent.includes("集滿 1 次"));
assert.strictEqual($("buy-btn").disabled, true);
$("reset-btn").fire("click");
assert.strictEqual($("sticker1").className, "sticker-missing");
$("buy-btn").fire("click");
assert.ok($("play-msg").textContent.includes("第 1 罐"));

// 9. 後測：28 → 接近正確（29.29/28 ≤ 1.25）；紀錄寫入
$("post-input").value = "28";
$("post-btn").fire("click");
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.ok(Math.abs(saved.level3.post.truth - 7381 / 252) < 1e-9);
assert.strictEqual($("next").hidden, false);

// 10. 重新開頁：答案保留、不可再改
p = loadPage(site, "level3_coupon.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre-input"].disabled, true);
assert.strictEqual(p.els["post-input"].disabled, true);

// 11. summary 頁讀得到第 3 關紀錄
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 7.5，正確 14.7"), s.els["summary-rows"].innerHTML);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 28，正確 29.29"));
assert.ok(s.els["owl-summary"].textContent.includes("第 3 關"));
// 四關比較橫條圖：只玩了第 3 關 → 第 3 關排第一、有前測與後測橫條，其他關顯示尚未挑戰
const chart = s.els["summary-chart"].innerHTML;
assert.ok(chart.indexOf("第 3 關") < chart.indexOf("第 1 關"), "前測誤差大的關卡要排前面");
assert.strictEqual((chart.match(/bar bar-pre/g) || []).length, 1);
assert.strictEqual((chart.match(/bar bar-post/g) || []).length, 1);
assert.strictEqual((chart.match(/尚未挑戰/g) || []).length, 6);
assert.strictEqual((chart.match(/bar-common/g) || []).length, 4, "每關一條常見直覺答案對照線");
assert.ok(chart.includes("差 7.96 倍") && chart.includes("差 2.45 倍") && chart.includes("差 1.33 倍") &&
          chart.includes("差 5.90 倍"));

console.log("OK");
