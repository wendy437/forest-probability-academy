/* level1_smoke.js：用 node 實際執行第 1 關的 JS，檢查主要流程。
   用法：node level1_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level1_monty.js"];
let p = loadPage(site, "level1_monty.htm", SCRIPTS);
const $ = (id) => p.els[id];

// 1. 一開始只看得到前測
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");

// 2. 前測錯誤輸入：空白、文字、負數、超過 100 → 提示、不記錄
for (const bad of ["", "abc", "-5", "150", "１２０"]) {
  $("pre-input").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("0 到 100"), "錯誤輸入應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "錯誤輸入不應寫入紀錄");

// 3. 前測正確輸入（全形數字加 %）→ 記錄並解鎖
$("pre-input").value = "５０％";
$("pre-btn").fire("click");
assert.strictEqual($("after-pre").hidden, false);
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.pre.guess, 50);
assert.ok(Math.abs(saved.level1.pre.truth - 200 / 3) < 1e-9);
assert.ok($("explain-pre").textContent.includes("1.33 倍"), $("explain-pre").textContent);

// 4. R 結果表格：8 列、都通過交叉驗證
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 8);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("cov-sentence").textContent.includes("94.0%"));

// 5. 模擬參數防呆
const simCases = [["2", "1", "10000", "3 到 20"], ["5", "4", "10000", "1 到 3"],
                  ["5", "3", "50", "100 到 50000"], ["5", "3", "99999", "100 到 50000"],
                  ["4.5", "1", "1000", "3 到 20"]];
for (const [n, k, runs, hint] of simCases) {
  $("sim-n").value = n; $("sim-k").value = k; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `n=${n},k=${k},N=${runs} 應提示 ${hint}`);
}

// 6. n 改變時 k 自動設成 n − 2
$("sim-n").value = "7"; $("sim-n").fire("change");
assert.strictEqual(Number($("sim-k").value), 5);

// 7. 模擬 n = 5、k = 3、N = 50000：換洞估計值離 80% 在 4 個 SE 內
$("sim-n").value = "5"; $("sim-k").value = "3"; $("sim-runs").value = "50000";
$("sim-btn").fire("click");
assert.strictEqual($("sim-out").hidden, false);
const pcts = ($("sim-msg").textContent.match(/([\d.]+)%/g) || []).map(parseFloat);
const se = Math.sqrt(0.8 * 0.2 / 50000) * 100;
assert.ok(Math.abs(pcts[0] - 80) < 4 * se + 0.05, "換洞估計 " + pcts[0]);
assert.ok(Math.abs(pcts[1] - 20) < 4 * se + 0.05, "不換估計 " + pcts[1]);

// 8. 親手玩一局：選洞 → 老師開空洞 → 換 → 有結果
p.holes[0].fire("click");
const opened = p.holes.findIndex((h) => h.className === "hole hole-open");
assert.ok(opened > 0, "老師應打開一個不是你選的洞");
assert.ok(!p.holes[opened].textContent.includes("橡果"));
$("switch-btn").fire("click");
assert.ok($("play-tally").textContent.includes("換洞 1 次"));

// 9. 後測：80 → 接近正確；紀錄寫入
$("post-input").value = "80";
$("post-btn").fire("click");
assert.ok($("post-msg").textContent.includes("很接近"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.post.truth, 80);
assert.strictEqual($("next").hidden, false);

// 10. 重新開頁：前測答案保留、不可再改
p = loadPage(site, "level1_monty.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre-input"].disabled, true);
assert.strictEqual(p.els["after-pre"].hidden, false);

// 11. summary 頁讀得到第 1 關紀錄
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 50，正確 66.67"));
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 80，正確 80"));
assert.ok(s.els["owl-summary"].textContent.includes("第 1 關"));

console.log("OK");
