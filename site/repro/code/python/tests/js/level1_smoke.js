/* level1_smoke.js：用 node 實際執行第 1 關的 JS，檢查主要流程。
   用法：node level1_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   vibe coding 第 1 輪後：前測改拉桿＋「確定嗎？」、故事與解釋改一次一句、揭曉換表情、過關徽章。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level1_monty.js"];
let p = loadPage(site, "level1_monty.htm", SCRIPTS);
const $ = (id) => p.els[id];

// 1. 一開始只看得到故事：前測與後面都還沒出現
assert.strictEqual($("pre").hidden, true, "故事講完前不顯示前測");
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");
assert.ok($("story-line").textContent.includes("栗栗"));

// 2. 故事一次一句：按 3 次「下一句」後出現前測
const firstLine = $("story-line").textContent;
$("story-next").fire("click");
assert.notStrictEqual($("story-line").textContent, firstLine, "按下一句要換句子");
$("story-next").fire("click");
assert.ok($("story-next").textContent.includes("好"), "最後一句的按鈕是「好！」");
$("story-next").fire("click");
assert.strictEqual($("story-next").hidden, true);
assert.strictEqual($("pre").hidden, false, "故事講完顯示前測");

// 3. 拉桿數值即時顯示
$("pre-range").value = "73"; $("pre-range").fire("input");
assert.strictEqual(String($("pre-val").textContent), "73");

// 4. 防呆：拉桿值異常（理論上不會發生）→ 提示、不記錄
for (const bad of ["", "abc", "-5", "150"]) {
  $("pre-range").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("0 到 100"), "異常值應提示：" + bad);
  assert.strictEqual($("pre-confirm").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "異常值不應寫入紀錄");

// 5. 「確定嗎？」：按「再想想」不記錄；按「確定！」才記錄並解鎖
$("pre-range").value = "50";
$("pre-btn").fire("click");
assert.ok($("pre-msg").textContent.includes("確定是 50% 嗎"));
assert.strictEqual($("pre-confirm").hidden, false);
$("pre-no").fire("click");
assert.strictEqual($("pre-confirm").hidden, true);
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "再想想不應記錄");
$("pre-btn").fire("click");
$("pre-yes").fire("click");
assert.strictEqual($("after-pre").hidden, false);
assert.strictEqual($("pre-range").disabled, true, "確定後拉桿鎖住");
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.pre.guess, 50);
assert.ok(Math.abs(saved.level1.pre.truth - 200 / 3) < 1e-9);
assert.ok($("explain-pre").textContent.includes("1.33 倍"), $("explain-pre").textContent);
assert.strictEqual($("reveal").hidden, true, "還沒模擬前不揭曉");

// 6. R 結果表格（收在詳細數字區）：8 列、都通過；大字摘要
const rRows = $("r-rows").innerHTML.match(/<tr>/g) || [];
assert.strictEqual(rRows.length, 8);
assert.ok(!$("r-rows").innerHTML.includes("未通過"));
assert.ok($("cov-sentence").textContent.includes("94.0%"));
assert.ok($("r-big").textContent.includes("8 / 8"), $("r-big").textContent);

// 7. 模擬參數防呆（拉桿與選單正常不會超出範圍，仍保留檢查）
const simCases = [["2", "1", "10000", "3 到 20"], ["5", "4", "10000", "1 到 3"],
                  ["5", "3", "50", "100 到 50000"], ["5", "3", "99999", "100 到 50000"],
                  ["4.5", "1", "1000", "3 到 20"]];
for (const [n, k, runs, hint] of simCases) {
  $("sim-n").value = n; $("sim-k").value = k; $("sim-runs").value = runs;
  $("sim-btn").fire("click");
  assert.ok($("sim-msg").textContent.includes(hint), `n=${n},k=${k},N=${runs} 應提示 ${hint}`);
}
assert.strictEqual($("reveal").hidden, true, "參數錯誤時不揭曉");

// 8. n 改變時 k 自動設成 n − 2，數值顯示跟著變
$("sim-n").value = "7"; $("sim-n").fire("input");
assert.strictEqual(Number($("sim-k").value), 5);
assert.strictEqual(String($("k-val").textContent), "5");

// 9. 模擬 n = 5、k = 3、N = 50000：換洞估計值離 80% 在 4 個 SE 內；長條與小圖示
$("sim-n").value = "5"; $("sim-k").value = "3"; $("sim-runs").value = "50000";
$("sim-btn").fire("click");
assert.strictEqual($("sim-out").hidden, false);
const pcts = ($("sim-msg").textContent.match(/([\d.]+)%/g) || []).map(parseFloat);
const se = Math.sqrt(0.8 * 0.2 / 50000) * 100;
assert.ok(Math.abs(pcts[0] - 80) < 4 * se + 0.05, "換洞估計 " + pcts[0]);
assert.ok(Math.abs(pcts[1] - 20) < 4 * se + 0.05, "不換估計 " + pcts[1]);
assert.ok(/^\d+(\.\d)?%$/.test($("bar-sw").style.width), "長條寬度 " + $("bar-sw").style.width);
assert.strictEqual(($("sim-icons").innerHTML.match(/<img/g) || []).length, 10);
assert.ok($("sim-icons-cap").textContent.includes("8 局"));
assert.ok($("sim-rows").innerHTML.includes("<tr>"), "詳細數字表仍在");

// 10. 模擬後出現揭曉；50% 對 66.7% 差 1.33 倍 → 「差一點點」、松鼠一般表情
assert.strictEqual($("reveal").hidden, false);
assert.strictEqual($("after-reveal").hidden, true);
$("reveal-btn").fire("click");
assert.strictEqual($("reveal-out").hidden, false);
assert.strictEqual($("reveal-guess").textContent, "50%");
assert.ok($("reveal-msg").textContent.includes("1.33 倍"), $("reveal-msg").textContent);
assert.ok($("reveal-face").src.endsWith("squirrel.png"));
assert.strictEqual($("after-reveal").hidden, false);

// 11. 解釋一次一句：8 句，內容含 2/3、標準誤、信賴區間、涵蓋率、限制
const lines = [$("explain-line").textContent];
for (let i = 0; i < 7; i++) { $("explain-next").fire("click"); lines.push($("explain-line").textContent); }
const all = lines.join("");
for (const word of ["2/3", "標準誤", "95% 信賴區間", "94.0%", "限制"]) {
  assert.ok(all.includes(word), "解釋應包含：" + word);
}
$("explain-next").fire("click");
assert.strictEqual($("explain-next").hidden, true);

// 12. 親手玩一局：選洞 → 老師開空洞 → 換 → 有結果與小圖示
p.holes[0].fire("click");
const opened = p.holes.findIndex((h) => h.className === "hole hole-open");
assert.ok(opened > 0, "老師應打開一個不是你選的洞");
assert.ok(!p.holes[opened].textContent.includes("橡果"));
$("switch-btn").fire("click");
assert.ok($("play-tally").textContent.includes("換洞 1 次"));
assert.strictEqual(($("play-icons").innerHTML.match(/<img/g) || []).length, 1);

// 13. 後測：80 → 確定 → 接近正確、貓頭鷹開心、徽章出現；紀錄寫入
$("post-range").value = "80";
$("post-btn").fire("click");
assert.ok($("post-msg").textContent.includes("確定是 80% 嗎"));
$("post-yes").fire("click");
assert.ok($("post-msg").textContent.includes("很接近"));
assert.ok($("post-owl").src.endsWith("owl_happy.png"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level1.post.truth, 80);
assert.strictEqual($("next").hidden, false);

// 14. 重新開頁：故事跳過、前測答案保留且不可再改、全部段落顯示
p = loadPage(site, "level1_monty.htm", SCRIPTS, p.store);
assert.strictEqual(p.els["pre"].hidden, false);
assert.strictEqual(p.els["pre-range"].disabled, true);
assert.strictEqual(p.els["after-pre"].hidden, false);
assert.strictEqual(p.els["after-reveal"].hidden, false);
assert.strictEqual(p.els["next"].hidden, false);

// 15. 猜很遠（10%）→ 松鼠難過
const far = loadPage(site, "level1_monty.htm", SCRIPTS);
for (let i = 0; i < 3; i++) { far.els["story-next"].fire("click"); }
far.els["pre-range"].value = "10"; far.els["pre-btn"].fire("click"); far.els["pre-yes"].fire("click");
far.els["sim-btn"].fire("click");
far.els["reveal-btn"].fire("click");
assert.ok(far.els["reveal-face"].src.endsWith("squirrel_sad.png"));

// 16. summary 頁讀得到第 1 關紀錄，徽章 1 / 4
const s = loadPage(site, "summary.htm", ["assets/js/common.js", "assets/js/progress.js",
                                          "assets/js/summary.js"], p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 50，正確 66.67"));
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 80，正確 80"));
assert.ok(s.els["owl-summary"].textContent.includes("第 1 關"));
assert.ok(s.els["badge-count"].textContent.includes("1 / 4"), s.els["badge-count"].textContent);
assert.strictEqual((s.els["badge-row"].innerHTML.match(/badge-missing/g) || []).length, 3);

console.log("OK");
