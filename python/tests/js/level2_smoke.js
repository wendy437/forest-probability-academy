/* level2_smoke.js：用 node 實際執行第 2 關的 JS，檢查主要流程。
   用法：node level2_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   vibe coding 第 2 輪後：前測拉桿＋「開派對」一次完成；自動邀請到撞生日；模擬即揭曉；變化題拉一下就揭曉。 */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level2_birthday.js"];
const html = fs.readFileSync(path.join(site, "level2_birthday.htm"), "utf8");
let p = loadPage(site, "level2_birthday.htm", SCRIPTS);
const $ = (id) => p.els[id];
let clicks = 0;
const tap = (el) => { clicks++; el.fire("click"); };

// 1. 一進來就是事件與前測；模擬、答案都還沒出現
assert.ok(/id="play-story"[^>]*>[^<]*生日蛋糕/.test(html), "一進來就是生日蛋糕事件");
assert.strictEqual($("pre").hidden, false);
assert.strictEqual($("party").hidden, true);
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");

// 2. 防呆：拉桿值異常（空白、文字、0、小數、超過 1000）→ 提示、不記錄
for (const bad of ["", "abc", "0", "22.5", "1001"]) {
  $("pre-range").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 1000"), "異常值應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "異常值不應寫入紀錄");

// 3. 拉到 183、按一次「開派對」：記錄真值 23、自動邀請到撞生日
$("pre-range").value = "183"; $("pre-range").fire("input");
assert.strictEqual(String($("pre-val").textContent), "183");
tap($("pre-btn"));
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level2.pre.guess, 183);
assert.strictEqual(saved.level2.pre.truth, 23);
assert.ok($("explain-pre").textContent.includes("7.96 倍"), $("explain-pre").textContent);
assert.strictEqual($("after-pre").hidden, false);
assert.ok($("party-msg").textContent.includes("撞生日了"));
assert.ok($("guest-list").innerHTML.includes("clash"));
assert.ok($("guest-list").innerHTML.includes("pop-in"), "客人進場有動畫");
assert.ok($("play-tally").textContent.includes("辦了 1 場"));
assert.ok($("play-bear").src.endsWith("bear_surprised.png"));
assert.strictEqual($("invite-btn").disabled, true);
assert.strictEqual($("after-reveal").hidden, true, "還沒模擬前不揭曉");

// 4. 重新開派對、一隻一隻邀請仍可用
$("reset-btn").fire("click");
assert.strictEqual($("guest-list").innerHTML, "");
$("invite-btn").fire("click");
assert.ok($("guest-list").innerHTML.includes(" 月 "));

// 5. R 結果（收在最下面）：9 列、都通過；涵蓋率 94.6%；大字摘要
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 9);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("cov-sentence").textContent.includes("94.6%"), $("cov-sentence").textContent);
assert.ok($("r-big").textContent.includes("9 / 9"));

// 6. 模擬參數防呆（收在「自己調參數」）
const simCases = [["0", "23", "10000", "1 到 1000"], ["365", "-1", "10000", "0 到 2000"],
                  ["365", "23", "50", "100 到 50000"], ["365", "23", "99999", "100 到 50000"],
                  ["36.5", "23", "1000", "1 到 1000"]];
for (const [d, k, runs, hint] of simCases) {
  $("sim-d").value = d; $("sim-k").value = k; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `d=${d},k=${k},N=${runs} 應提示 ${hint}`);
}
assert.strictEqual($("reveal").hidden, true, "參數錯誤時不揭曉");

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

// 8. 模擬 d = 365、k = 23、N = 50000：估計值離 50.73% 在 4 個 SE 內；長條、數字動畫、10 個蛋糕
$("sim-d").value = "365"; $("sim-k").value = "23"; $("sim-runs").value = "50000";
tap($("sim-btn"));
assert.strictEqual($("sim-out").hidden, false);
const est = parseFloat($("sim-msg").textContent.match(/([\d.]+)%/)[1]);
const se = Math.sqrt(0.5073 * 0.4927 / 50000) * 100;
assert.ok(Math.abs(est - 50.73) < 4 * se + 0.05, "估計 " + est);
assert.ok($("sim-msg").textContent.includes("要 23 隻"));
assert.strictEqual($("num-p").className, "rbar-num pop");
assert.strictEqual(($("sim-icons").innerHTML.match(/<img/g) || []).length, 10);
assert.ok($("sim-icons-cap").textContent.includes("5 場"), $("sim-icons-cap").textContent);
assert.ok($("sim-rows").innerHTML.includes("<tr>"), "詳細數字表仍在");

// 9. 揭曉：183 對 23 差 7.96 倍 → 蜜蜜驚訝
assert.strictEqual($("reveal").hidden, false);
assert.strictEqual($("reveal-guess").textContent, "183 隻");
assert.ok($("reveal-msg").textContent.includes("7.96 倍"));
assert.ok($("reveal-face").src.endsWith("bear_surprised.png"));
assert.strictEqual($("after-reveal").hidden, false);

// 10. 解釋三句以內；收合區保留統計內容與驗證證據
assert.ok((html.match(/id="explain-short">([^<]*)</)[1].match(/。/g) || []).length <= 3);
for (const word of ["標準誤", "95% 信賴區間", "限制", "推廣", "鴿籠原理", "表 2-1", "表 2-2", "圖 2-1", "圖 2-2", "圖 2-3"]) {
  assert.ok(html.includes(word), "收合區應保留：" + word);
}

// 11. 變化題：14 → 接近正確（14/13 ≤ 1.25）；貓頭鷹開心；徽章出現
$("post-range").value = "14";
tap($("post-btn"));
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level2.post.truth, 13);
assert.strictEqual($("next").hidden, false);

// 12. 點擊次數：開派對、模擬、變化題 = 3 次就能過關
assert.strictEqual(clicks, 3, "過關點擊數 " + clicks);

// 13. 重新開頁：從第 1 步重新玩、拉桿沒有鎖；按「直接看結果」才還原上次答案
p = loadPage(site, "level2_birthday.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre-range"].disabled, false, "回訪：前測拉桿可以重新拉");
assert.strictEqual(p.els["post-range"].disabled, false, "回訪：變化題拉桿可以重新拉");
assert.strictEqual(p.els["pre-lock"].hidden, true);
assert.strictEqual(p.els["done-hint"].hidden, false, "回訪：第 1 步上方顯示已完成提示");
assert.strictEqual(p.els["after-pre"].hidden, true, "回訪：從頭開始");
p.els["jump-btn"].fire("click");
assert.strictEqual(p.els["done-hint"].hidden, true);
assert.ok(p.els["step-count"].textContent.startsWith("4 / 5"));
assert.strictEqual(p.els["after-pre"].hidden, false);
assert.strictEqual(p.els["after-reveal"].hidden, false);
assert.strictEqual(p.els["next"].hidden, false);
assert.strictEqual(p.els["post-range"].disabled, true, "看結果時顯示上次的答案（鎖住）");
assert.ok(p.els["post-lock"].textContent.includes("已送出答案"), "鎖住時寫出原因");
assert.strictEqual(p.els["post-lock"].hidden, false);
assert.ok(p.els["num-p"].textContent.endsWith("%"));

// 14. summary 頁讀得到第 2 關紀錄
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 183，正確 23"), s.els["summary-rows"].innerHTML);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 14，正確 13"));

console.log("OK");
