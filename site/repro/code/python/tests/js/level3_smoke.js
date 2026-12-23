/* level3_smoke.js：用 node 實際執行第 3 關的 JS，檢查主要流程。
   用法：node level3_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   vibe coding 第 2 輪後：前測拉桿＋「開始買」一次完成；自動買到集滿；模擬即揭曉；變化題拉一下就揭曉。 */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level3_coupon.js"];
const html = fs.readFileSync(path.join(site, "level3_coupon.htm"), "utf8");
let p = loadPage(site, "level3_coupon.htm", SCRIPTS);
const $ = (id) => p.els[id];
let clicks = 0;
const tap = (el) => { clicks++; el.fire("click"); };

// 1. 一進來就是事件與前測；收集冊全部是灰的；模擬與答案還沒出現
assert.ok(/id="play-story"[^>]*>[^<]*貼紙/.test(html), "一進來就是貼紙事件");
assert.strictEqual($("pre").hidden, false);
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");
for (let i = 1; i <= 6; i++) { assert.strictEqual($("sticker" + i).className, "sticker-missing"); }

// 2. 防呆：拉桿值異常 → 提示、不記錄
for (const bad of ["", "abc", "0", "-3", "1001"]) {
  $("pre-range").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 1000"), "異常值應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "異常值不應寫入紀錄");

// 3. 拉到 7.5、按一次「開始買」：真值 14.7、誤差 1.96 倍；自動買到集滿
$("pre-range").value = "7.5"; $("pre-range").fire("input");
tap($("pre-btn"));
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level3.pre.guess, 7.5);
assert.ok(Math.abs(saved.level3.pre.truth - 14.7) < 1e-9);
assert.ok($("explain-pre").textContent.includes("1.96 倍"), $("explain-pre").textContent);
assert.strictEqual($("after-pre").hidden, false);
assert.ok($("shop-msg").textContent.includes("集滿了"));
for (let i = 1; i <= 6; i++) { assert.strictEqual($("sticker" + i).className, "sticker-got"); }
assert.ok($("play-bear").src.includes("bear_happy"));
assert.ok($("play-tally").textContent.includes("集滿 1 次"));
const jarCount = ($("jar-row").innerHTML.match(/<img/g) || []).length;
assert.ok(jarCount >= 6, "每罐一個蜂蜜罐圖示：" + jarCount);
assert.strictEqual($("buy-btn").disabled, true);
assert.strictEqual($("after-reveal").hidden, true, "還沒模擬前不揭曉");

// 4. 重新收集、買一罐仍可用
$("reset-btn").fire("click");
assert.strictEqual($("sticker1").className, "sticker-missing");
$("buy-btn").fire("click");
assert.ok($("shop-msg").textContent.includes("第 1 罐"));

// 5. R 結果（收在最下面）：5 列、都通過；涵蓋率 95.8%
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 5);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("r-rows").innerHTML.includes("147/10"));
assert.ok($("cov-sentence").textContent.includes("95.8%"), $("cov-sentence").textContent);
assert.ok($("r-big").textContent.includes("5 / 5"));

// 6. 模擬參數防呆（收在「自己調參數」）
const simCases = [["0", "10000", "1 到 50"], ["51", "10000", "1 到 50"], ["2.5", "1000", "1 到 50"],
                  ["6", "50", "100 到 20000"], ["6", "30000", "100 到 20000"]];
for (const [n, runs, hint] of simCases) {
  $("sim-n").value = n; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `n=${n},N=${runs} 應提示 ${hint}`);
}
assert.strictEqual($("reveal").hidden, true, "參數錯誤時不揭曉");

// 7. 邊界：n = 1 每次都 1 罐
$("sim-n").value = "1"; $("sim-runs").value = "100";
$("sim-btn").fire("click");
assert.ok($("sim-msg").textContent.includes("平均買了 1.00 罐"));
assert.ok($("sim-rows").innerHTML.includes("<td>0.000</td>"));

// 8. 模擬 n = 6、N = 20000：平均離 14.7 在 4 個 SE 內（SD ≈ 6.24）；大數字、蜂蜜罐圖示
$("sim-n").value = "6"; $("sim-runs").value = "20000";
tap($("sim-btn"));
assert.strictEqual($("sim-out").hidden, false);
const est = parseFloat($("sim-msg").textContent.match(/平均買了 ([\d.]+) 罐/)[1]);
assert.ok(Math.abs(est - 14.7) < 4 * Math.sqrt(38.99 / 20000) + 0.01, "估計 " + est);
assert.ok($("sim-msg").textContent.includes("中位數"));
assert.strictEqual($("num-mean").className, "big-num pop");
assert.strictEqual(($("sim-icons").innerHTML.match(/<img/g) || []).length, 15);

// 9. 揭曉：7.5 對 14.7 差 1.96 倍 → 「差一點點」、蜜蜜一般表情
assert.strictEqual($("reveal").hidden, false);
assert.strictEqual($("reveal-guess").textContent, "7.5 罐");
assert.ok($("reveal-msg").textContent.includes("1.96 倍"));
assert.ok($("reveal-face").src.endsWith("bear.png"));
assert.strictEqual($("after-reveal").hidden, false);

// 10. 解釋三句以內；收合區保留統計內容與驗證證據
assert.ok((html.match(/id="explain-short">([^<]*)</)[1].match(/。/g) || []).length <= 3);
for (const word of ["標準誤", "95% 信賴區間", "限制", "推廣", "調和數", "長尾巴", "表 3-1", "表 3-2", "圖 3-1", "圖 3-2", "圖 3-3"]) {
  assert.ok(html.includes(word), "收合區應保留：" + word);
}

// 11. 變化題：28 → 接近正確（29.29/28 ≤ 1.25）；徽章出現
$("post-range").value = "28";
tap($("post-btn"));
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.ok(Math.abs(saved.level3.post.truth - 7381 / 252) < 1e-9);
assert.strictEqual($("next").hidden, false);

// 12. 點擊次數：開始買、模擬、變化題 = 3 次就能過關
assert.strictEqual(clicks, 3, "過關點擊數 " + clicks);

// 13. 重新開頁：從第 1 步重新玩、拉桿沒有鎖；按「直接看結果」才還原上次答案
p = loadPage(site, "level3_coupon.htm", SCRIPTS, p.store);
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

// 14. summary 頁讀得到第 3 關紀錄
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
