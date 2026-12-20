/* level4_smoke.js：用 node 實際執行第 4 關的 JS，檢查主要流程。
   用法：node level4_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level4_bayes.js"];
let p = loadPage(site, "level4_bayes.htm", SCRIPTS);
const $ = (id) => p.els[id];
const TRUTH_PRE = 1900 / 118;     // 19/118 ≈ 16.10%
const TRUTH_POST = 1900 / 28;     // 19/28 ≈ 67.86%

/* 讓 Math.random 依序回傳指定的數字，用來測「讓 1 隻經過」的四種結果 */
const realRandom = Math.random;
function withRandom(seq, fn) {
  let i = 0;
  Math.random = () => (i < seq.length ? seq[i++] : realRandom());
  try { fn(); } finally { Math.random = realRandom; }
}

// 1. 一開始只看得到前測；巡邏表全是 0
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");
assert.strictEqual(String($("t-total").textContent), "0");

// 2. 前測錯誤輸入 → 提示、不記錄
for (const bad of ["", "abc", "0", "-3", "101"]) {
  $("pre-input").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 100"), "錯誤輸入應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "錯誤輸入不應寫入紀錄");

// 3. 前測正確輸入（全形、帶 %）：猜 95% → 真值 16.10%、誤差 5.90 倍、高估
$("pre-input").value = "９５％";
$("pre-btn").fire("click");
assert.strictEqual($("after-pre").hidden, false);
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level4.pre.guess, 95);
assert.ok(Math.abs(saved.level4.pre.truth - TRUTH_PRE) < 1e-9);
assert.ok($("explain-pre").textContent.includes("5.90 倍") && $("explain-pre").textContent.includes("高估"),
          $("explain-pre").textContent);

// 4. R 結果表格：5 列、都通過交叉驗證；邊界列是 0 和 1；涵蓋率 95.9%
const rHtml = $("r-rows").innerHTML;
assert.strictEqual((rHtml.match(/<tr>/g) || []).length, 5);
assert.ok(!rHtml.includes("未通過"));
assert.ok(rHtml.includes("19/118") && rHtml.includes("19/28") && rHtml.includes("361/460"), rHtml);
assert.ok(rHtml.includes("沒有小偷") && rHtml.includes("完美警報器"));
assert.ok($("cov-sentence").textContent.includes("95.9%"), $("cov-sentence").textContent);

// 5. 陪橘探長巡邏：四種結果
withRandom([0.005, 0.5], () => $("one-btn").fire("click"));      // 小偷、響
assert.ok($("play-msg").textContent.includes("真的抓到小偷"));
assert.ok($("play-fox").src.includes("fox_happy"));
assert.strictEqual($("play-alarm").hidden, false);
withRandom([0.5, 0.01], () => $("one-btn").fire("click"));       // 一般動物、誤響
assert.ok($("play-msg").textContent.includes("誤會一場"));
assert.ok($("play-fox").src.includes("fox_surprised"));
withRandom([0.5, 0.9], () => $("one-btn").fire("click"));        // 一般動物、沒響
assert.ok($("play-msg").textContent.includes("沒響"));
assert.strictEqual($("play-alarm").hidden, true);
withRandom([0.005, 0.99], () => $("one-btn").fire("click"));     // 小偷、沒響（溜走）
assert.ok($("play-msg").textContent.includes("溜走"));
assert.strictEqual(String($("t-thief-alarm").textContent), "1");
assert.strictEqual(String($("t-inno-alarm").textContent), "1");
assert.strictEqual(String($("t-total").textContent), "4");
assert.ok($("play-tally").textContent.includes("響了 2 次") && $("play-tally").textContent.includes("50.0%"),
          $("play-tally").textContent);
$("many-btn").fire("click");
assert.strictEqual(String($("t-total").textContent), "1004");
$("reset-btn").fire("click");
assert.strictEqual(String($("t-total").textContent), "0");
assert.ok($("play-tally").textContent.includes("還沒有警報"));

// 6. 模擬參數防呆
function setSim(pv, s, f, m, runs) {
  $("sim-p").value = pv; $("sim-s").value = s; $("sim-f").value = f; $("sim-m").value = m; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
}
const bad = [["101", "95", "5", "1", "100000", "0 到 100"], ["1", "abc", "5", "1", "100000", "0 到 100"],
             ["1", "95", "-1", "1", "100000", "0 到 100"], ["1", "95", "5", "4", "100000", "1 到 3"],
             ["1", "95", "5", "1.5", "100000", "1 到 3"], ["1", "95", "5", "1", "500", "1000 到 200000"],
             ["1", "95", "5", "1", "300000", "1000 到 200000"]];
for (const [pv, s, f, m, runs, hint] of bad) {
  setSim(pv, s, f, m, runs);
  assert.ok($("sim-msg").textContent.includes(hint), `${pv},${s},${f},${m},${runs} 應提示 ${hint}`);
}

// 7. 模擬 p = 1%、N = 200000：估計值離 16.10% 在 4 個 SE 內（約 11,800 次警報，SE ≈ 0.34 個百分點）
setSim("1", "95", "5", "1", "200000");
assert.strictEqual($("sim-out").hidden, false);
const m7 = $("sim-msg").textContent.match(/警報響了 (\d+) 次，其中 ([\d.]+)% 真的是小偷/);
assert.ok(m7, $("sim-msg").textContent);
const alarms = Number(m7[1]), est = Number(m7[2]) / 100, t = TRUTH_PRE / 100;
assert.ok(Math.abs(est - t) < 4 * Math.sqrt(t * (1 - t) / alarms) + 0.0005, "估計 " + est);
assert.ok($("sim-rows").innerHTML.includes("16.1%"), $("sim-rows").innerHTML);

// 8. 連響 2 次：理論值 78.5%
setSim("1", "95", "5", "2", "200000");
assert.ok($("sim-rows").innerHTML.includes("78.5%"));

// 9. 邊界：沒有小偷 → 一定是 0；誤報率 0 → 一定是 1；警報永遠不響 → 提示、不畫圖
setSim("0", "95", "5", "1", "10000");
assert.ok($("sim-msg").textContent.includes("一定是 0"));
assert.ok($("sim-rows").innerHTML.includes("<td>0.0%</td>"));
setSim("10", "95", "0", "1", "10000");
assert.ok($("sim-msg").textContent.includes("一定是 1"));
setSim("0", "95", "0", "1", "10000");
assert.ok($("sim-msg").textContent.includes("永遠不會響"), $("sim-msg").textContent);
assert.strictEqual($("sim-out").hidden, true);

// 10. 後測：60 → 接近正確（67.86/60 ≤ 1.25）；紀錄寫入
$("post-input").value = "60";
$("post-btn").fire("click");
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.ok(Math.abs(saved.level4.post.truth - TRUTH_POST) < 1e-9);
assert.strictEqual($("next").hidden, false);

// 11. 重新開頁：答案保留、不可再改
p = loadPage(site, "level4_bayes.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre-input"].disabled, true);
assert.strictEqual(p.els["post-input"].disabled, true);

// 12. summary 頁讀得到第 4 關紀錄，比較圖有四關
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 95，正確 16.1"), s.els["summary-rows"].innerHTML);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 60，正確 67.86"));
assert.ok(s.els["owl-summary"].textContent.includes("第 4 關"));
const chart = s.els["summary-chart"].innerHTML;
assert.ok(chart.indexOf("第 4 關") < chart.indexOf("第 1 關"), "前測誤差大的關卡要排前面");
assert.strictEqual((chart.match(/bar-common/g) || []).length, 4);
assert.ok(chart.includes("常見直覺答案 95 %，差 5.90 倍"), chart);

console.log("OK");
