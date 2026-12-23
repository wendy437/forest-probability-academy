/* level1_smoke.js：用 node 實際執行第 1 關的 JS，檢查主要流程。
   用法：node level1_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   vibe coding 第 2 輪後：一進來就選洞；老師開空洞後栗栗問把握（前測）；換／不換；
   電腦一口氣玩＋揭曉；變化題拉一下就揭曉；徽章；三句解釋；可跳過劇情。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level1_monty.js"];
let p = loadPage(site, "level1_monty.htm", SCRIPTS);
const $ = (id) => p.els[id];
let clicks = 0;
const tap = (el) => { clicks++; el.fire("click"); };

// 1. 一進來就是事件與樹洞：前測、模擬、答案都還沒出現
assert.strictEqual($("pre").hidden, true, "還沒選洞前不問把握");
assert.strictEqual($("after-pre").hidden, true, "玩第一局前不顯示模擬與答案");
assert.ok(/id="play-story"[^>]*>[^<]*橡果/.test(require("fs").readFileSync(require("path").join(site, "level1_monty.htm"), "utf8")), "一進來就是橡果事件");

// 2. 跳過劇情：切換 skip-story，設定存在本機
$("skip-btn").fire("click");
assert.ok($("level-root").className.includes("skip-story"));
assert.strictEqual($("skip-btn").textContent, "顯示劇情");
assert.ok(p.store.fpa_settings_v1.includes("\"skipStory\":true"));
$("skip-btn").fire("click");
assert.ok(!$("level-root").className.includes("skip-story"));

// 3. 選洞 → 老師開空洞 → 栗栗問把握（前測）
tap(p.holes[0]);
const opened = p.holes.findIndex((h) => h.className === "hole hole-open");
assert.ok(opened > 0, "老師應打開一個不是你選的洞");
assert.ok(!p.holes[opened].textContent.includes("橡果"));
assert.strictEqual($("pre").hidden, false, "老師開完空洞後問把握");
assert.strictEqual($("play-choice").hidden, true, "先回答把握才能選換不換");

// 4. 防呆：拉桿值異常（理論上不會發生）→ 提示、不記錄
for (const bad of ["", "abc", "-5", "150"]) {
  $("pre-range").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("0 到 100"), "異常值應提示：" + bad);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "異常值不應寫入紀錄");

// 5. 拉一下桿、按一次就記錄並繼續
$("pre-range").value = "50"; $("pre-range").fire("input");
assert.strictEqual(String($("pre-val").textContent), "50");
tap($("pre-btn"));
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.pre.guess, 50);
assert.ok(Math.abs(saved.level1.pre.truth - 200 / 3) < 1e-9);
assert.ok($("explain-pre").textContent.includes("1.33 倍"), $("explain-pre").textContent);
assert.strictEqual($("pre").hidden, true);
assert.strictEqual($("play-choice").hidden, false);

// 6. 換洞 → 有結果、小圖示、出現下一段
tap($("switch-btn"));
assert.ok($("play-tally").textContent.includes("換洞 1 次"));
assert.strictEqual(($("play-icons").innerHTML.match(/<img/g) || []).length, 1);
assert.strictEqual($("after-pre").hidden, false);
assert.strictEqual($("after-reveal").hidden, true, "還沒模擬前不揭曉");

// 7. R 結果（收在最下面）：8 列、都通過；大字摘要；涵蓋率
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 8);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("cov-sentence").textContent.includes("94.0%"));
assert.ok($("r-big").textContent.includes("8 / 8"), $("r-big").textContent);

// 8. 模擬參數防呆（收在「自己調參數」，拉桿與選單正常不會超出範圍）
const simCases = [["2", "1", "10000", "3 到 20"], ["5", "4", "10000", "1 到 3"],
                  ["5", "3", "50", "100 到 50000"], ["5", "3", "99999", "100 到 50000"],
                  ["4.5", "1", "1000", "3 到 20"]];
for (const [n, k, runs, hint] of simCases) {
  $("sim-n").value = n; $("sim-k").value = k; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `n=${n},k=${k},N=${runs} 應提示 ${hint}`);
}
assert.strictEqual($("reveal").hidden, true, "參數錯誤時不揭曉");

// 9. n 改變時 k 自動設成 n − 2
$("sim-n").value = "7"; $("sim-n").fire("input");
assert.strictEqual(Number($("sim-k").value), 5);
assert.strictEqual(String($("k-val").textContent), "5");

// 10. 模擬 n = 5、k = 3、N = 50000：換洞估計值離 80% 在 4 個 SE 內；長條、跳出的數字、小圖示
$("sim-n").value = "5"; $("sim-k").value = "3"; $("sim-runs").value = "50000";
tap($("sim-btn"));
assert.strictEqual($("sim-out").hidden, false);
const pcts = ($("sim-msg").textContent.match(/([\d.]+)%/g) || []).map(parseFloat);
const se = Math.sqrt(0.8 * 0.2 / 50000) * 100;
assert.ok(Math.abs(pcts[0] - 80) < 4 * se + 0.05, "換洞估計 " + pcts[0]);
assert.ok(Math.abs(pcts[1] - 20) < 4 * se + 0.05, "不換估計 " + pcts[1]);
assert.ok(/^\d+(\.\d)?%$/.test($("bar-sw").style.width), "長條寬度 " + $("bar-sw").style.width);
assert.strictEqual($("num-sw").className, "rbar-num pop", "數字要有跳出動畫");
assert.strictEqual(($("sim-icons").innerHTML.match(/<img/g) || []).length, 10);
assert.ok($("sim-icons").innerHTML.includes("animation-delay"));
assert.ok($("sim-icons-cap").textContent.includes("8 局"));
assert.ok($("sim-rows").innerHTML.includes("<tr>"), "詳細數字表仍在");

// 11. 模擬一跑完就揭曉：50% 對 66.7% 差 1.33 倍 → 「差一點點」、松鼠一般表情
assert.strictEqual($("reveal").hidden, false);
assert.strictEqual($("reveal-guess").textContent, "50%");
assert.ok($("reveal-msg").textContent.includes("1.33 倍"), $("reveal-msg").textContent);
assert.ok($("reveal-face").src.endsWith("squirrel.png"));
assert.strictEqual($("after-reveal").hidden, false);

// 12. 解釋：三句以內；完整解釋（統計小提醒、限制）在收合區
const shortText = $("explain-short").textContent;
assert.ok((shortText.match(/。/g) || []).length <= 3, "解釋最多 3 句：" + shortText);
const html = require("fs").readFileSync(require("path").join(site, "level1_monty.htm"), "utf8");
for (const word of ["標準誤", "95% 信賴區間", "限制", "推廣", "表 1-2", "圖 1-1", "圖 1-2", "表 1-1"]) {
  assert.ok(html.includes(word), "收合區應保留：" + word);
}

// 13. 變化題：拉一下、按一次就揭曉 → 接近正確、貓頭鷹開心、徽章出現；紀錄寫入
$("post-range").value = "80";
tap($("post-btn"));
assert.strictEqual($("post-result").hidden, false);
assert.ok($("post-msg").textContent.includes("很接近"));
assert.ok($("post-owl").src.endsWith("owl_happy.png"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.post.truth, 80);
assert.strictEqual($("next").hidden, false);

// 14. 點擊次數：選洞、把握、換、模擬、變化題 = 5 次就能過關
assert.strictEqual(clicks, 5, "過關點擊數 " + clicks);

// 15. 重新開頁：從第 1 步重新玩、拉桿沒有鎖；按「直接看結果」才還原上次答案
p = loadPage(site, "level1_monty.htm", SCRIPTS, p.store);
p.holes[1].fire("click");
assert.strictEqual(p.els["pre"].hidden, false, "重新玩：開完空洞後再問一次把握");
p = loadPage(site, "level1_monty.htm", SCRIPTS, p.store);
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
assert.ok(p.els["num-sw"].textContent.endsWith("%"));

// 16. 猜很遠（10%）→ 揭曉時松鼠難過
const far = loadPage(site, "level1_monty.htm", SCRIPTS);
far.holes[2].fire("click");
far.els["pre-range"].value = "10"; far.els["pre-btn"].fire("click");
far.els["stay-btn"].fire("click");
far.els["sim-btn"].fire("click");
assert.ok(far.els["reveal-face"].src.endsWith("squirrel_sad.png"));

// 17. summary 頁讀得到第 1 關紀錄，徽章 1 / 4
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 50，正確 66.67"));
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 80，正確 80"));
assert.ok(s.els["owl-summary"].textContent.includes("第 1 關"));
assert.ok(s.els["badge-count"].textContent.includes("1 / 4"), s.els["badge-count"].textContent);
assert.strictEqual((s.els["badge-row"].innerHTML.match(/badge-missing/g) || []).length, 3);

console.log("OK");
