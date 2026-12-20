/* level2_smoke.js：用 node 實際執行第 2 關的 JS，檢查主要流程。
   用法：node level2_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level2_birthday.js"];
let p = loadPage(site, "level2_birthday.htm", SCRIPTS);
const $ = (id) => p.els[id];

// 1. 一開始只看得到前測
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");

// 2. 前測錯誤輸入：空白、文字、0、小數、超過 1000 → 提示、不記錄
for (const bad of ["", "abc", "0", "22.5", "1001"]) {
  $("pre-input").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 1000"), "錯誤輸入應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "錯誤輸入不應寫入紀錄");

// 3. 前測正確輸入（全形數字）：猜 183 → 記錄真值 23 並解鎖
$("pre-input").value = "１８３";
$("pre-btn").fire("click");
assert.strictEqual($("after-pre").hidden, false);
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level2.pre.guess, 183);
assert.strictEqual(saved.level2.pre.truth, 23);
assert.ok($("explain-pre").textContent.includes("7.96 倍"), $("explain-pre").textContent);

// 4. R 結果表格：9 列、都通過交叉驗證；涵蓋率 94.6%
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 9);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("cov-sentence").textContent.includes("94.6%"), $("cov-sentence").textContent);

// 5. 模擬參數防呆
const simCases = [["0", "23", "10000", "1 到 1000"], ["365", "-1", "10000", "0 到 2000"],
                  ["365", "23", "50", "100 到 50000"], ["365", "23", "99999", "100 到 50000"],
                  ["36.5", "23", "1000", "1 到 1000"]];
for (const [d, k, runs, hint] of simCases) {
  $("sim-d").value = d; $("sim-k").value = k; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `d=${d},k=${k},N=${runs} 應提示 ${hint}`);
}

// 6. 模擬 d = 365、k = 23、N = 50000：估計值離 50.73% 在 4 個 SE 內；k* = 23
$("sim-d").value = "365"; $("sim-k").value = "23"; $("sim-runs").value = "50000";
$("sim-btn").fire("click");
assert.strictEqual($("sim-out").hidden, false);
const est = parseFloat($("sim-msg").textContent.match(/([\d.]+)%/)[1]);
const se = Math.sqrt(0.5073 * 0.4927 / 50000) * 100;
assert.ok(Math.abs(est - 50.73) < 4 * se + 0.05, "估計 " + est);
assert.ok($("sim-msg").textContent.includes("要 23 隻"));

// 7. 邊界：k = 1 → 一定是 0；d = 7、k = 8 → 一定是 1；d = 100 → k* = 13
$("sim-d").value = "365"; $("sim-k").value = "1"; $("sim-runs").value = "1000";
$("sim-btn").fire("click");
assert.ok($("sim-msg").textContent.includes("有 0.0% 出現撞生日"));
$("sim-d").value = "7"; $("sim-k").value = "8";
$("sim-btn").fire("click");
assert.ok($("sim-msg").textContent.includes("有 100.0% 出現撞生日"));
assert.ok($("sim-msg").textContent.includes("鴿籠原理"));
$("sim-d").value = "100"; $("sim-k").value = "13";
$("sim-btn").fire("click");
assert.ok($("sim-msg").textContent.includes("要 13 隻"));

// 8. 親手辦派對：一直邀請到撞生日 → 有結果；重新開派對可以再辦
$("until-btn").fire("click");
assert.ok($("play-msg").textContent.includes("撞生日了"));
assert.ok($("guest-list").innerHTML.includes("class=\"clash\""));
assert.ok($("play-tally").textContent.includes("辦了 1 場"));
assert.strictEqual($("invite-btn").disabled, true);
$("reset-btn").fire("click");
assert.strictEqual($("guest-list").innerHTML, "");
$("invite-btn").fire("click");
assert.ok($("guest-list").innerHTML.includes(" 月 "));

// 9. 後測：14 → 接近正確（14/13 ≤ 1.25）；紀錄寫入；貓頭鷹換開心圖
$("post-input").value = "14";
$("post-btn").fire("click");
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level2.post.truth, 13);
assert.strictEqual($("next").hidden, false);

// 10. 重新開頁：答案保留、不可再改
p = loadPage(site, "level2_birthday.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre-input"].disabled, true);
assert.strictEqual(p.els["post-input"].disabled, true);
assert.strictEqual(p.els["after-pre"].hidden, false);

// 11. summary 頁讀得到第 2 關紀錄
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 183，正確 23"), s.els["summary-rows"].innerHTML);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 14，正確 13"));

console.log("OK");
