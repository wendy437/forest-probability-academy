/* level4_smoke.js：用 node 實際執行第 4 關的 JS，檢查主要流程。
   用法：node level4_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   vibe coding 第 2 輪後：前測拉桿＋「去巡邏」一次完成；自動巡邏 1,000 隻；模擬即揭曉；變化題拉一下就揭曉。 */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const SCRIPTS = ["assets/js/common.js", "assets/js/progress.js",
                 "assets/js/results_data.js", "assets/js/level4_bayes.js"];
const SUMMARY_SCRIPTS = ["assets/js/common.js", "assets/js/progress.js", "assets/js/summary.js"];
const html = fs.readFileSync(path.join(site, "level4_bayes.htm"), "utf8");
let p = loadPage(site, "level4_bayes.htm", SCRIPTS);
const $ = (id) => p.els[id];
const TRUTH_PRE = 1900 / 118;     // 19/118 ≈ 16.10%
const TRUTH_POST = 1900 / 28;     // 19/28 ≈ 67.86%
let clicks = 0;
const tap = (el) => { clicks++; el.fire("click"); };

/* 讓 Math.random 依序回傳指定的數字，用來測「讓 1 隻經過」的四種結果 */
const realRandom = Math.random;
function withRandom(seq, fn) {
  let i = 0;
  Math.random = () => (i < seq.length ? seq[i++] : realRandom());
  try { fn(); } finally { Math.random = realRandom; }
}

// 1. 一進來就是事件（警報響了）與前測；巡邏表全是 0；模擬與答案還沒出現
assert.ok(/id="play-story"[^>]*>[^<]*<strong>1%/.test(html), "一進來就是警報事件");
assert.ok(/id="play-msg"[^>]*>[^<]*<strong>警報響了/.test(html));
assert.strictEqual($("play-alarm").hidden, false, "一開始警報器在響");
assert.strictEqual($("pre").hidden, false);
assert.strictEqual($("patrol").hidden, true);
assert.strictEqual($("after-pre").hidden, true, "前測前不應顯示模擬與答案");
assert.strictEqual(String($("t-total").textContent), "0");

// 2. 防呆：拉桿值異常 → 提示、不記錄
for (const bad of ["", "abc", "0", "-3", "101"]) {
  $("pre-range").value = bad;
  $("pre-btn").fire("click");
  assert.ok($("pre-msg").textContent.includes("1 到 100"), "異常值應提示：" + bad);
  assert.strictEqual($("after-pre").hidden, true);
}
assert.strictEqual(p.store.fpa_guesses_v1, undefined, "異常值不應寫入紀錄");

// 3. 拉到 95、按一次「去巡邏」：真值 16.10%、誤差 5.90 倍、高估；自動巡邏 1,000 隻
$("pre-range").value = "95"; $("pre-range").fire("input");
assert.strictEqual(String($("pre-val").textContent), "95");
tap($("pre-btn"));
let saved = JSON.parse(p.store.fpa_guesses_v1);
assert.strictEqual(saved.level4.pre.guess, 95);
assert.ok(Math.abs(saved.level4.pre.truth - TRUTH_PRE) < 1e-9);
assert.ok($("explain-pre").textContent.includes("5.90 倍") && $("explain-pre").textContent.includes("高估"),
          $("explain-pre").textContent);
assert.strictEqual($("pre").hidden, true, "記下後前測框收起來");
assert.strictEqual($("patrol").hidden, false);
assert.strictEqual($("after-pre").hidden, false);
assert.strictEqual(String($("t-total").textContent), "1000", "自動巡邏 1,000 隻");
assert.ok($("play-msg").textContent.includes("95%"), $("play-msg").textContent);
const alarms0 = Number($("t-alarm").textContent);
const rowHtml = $("alarm-row").innerHTML;
assert.strictEqual((rowHtml.match(/<img/g) || []).length, Math.min(alarms0, 80), "每次警報一個圖示（最多 80）");
assert.ok($("patrol-cap").textContent.includes("巡邏了 1000 隻"), $("patrol-cap").textContent);

// 4. R 結果（收合區）：5 列、都通過；邊界列；涵蓋率 95.9%；大字 5 / 5
const rHtml = $("r-rows").innerHTML;
assert.strictEqual((rHtml.match(/<tr>/g) || []).length, 5);
assert.ok(!rHtml.includes("未通過"));
assert.ok(rHtml.includes("19/118") && rHtml.includes("19/28") && rHtml.includes("361/460"), rHtml);
assert.ok(rHtml.includes("沒有小偷") && rHtml.includes("完美警報器"));
assert.ok($("cov-sentence").textContent.includes("95.9%"), $("cov-sentence").textContent);
assert.ok($("r-big").textContent.includes("5 / 5"), $("r-big").textContent);
assert.ok(/<details class="more" id="r-results">/.test(html), "R 證據在收合區");

// 5. 陪橘探長巡邏：重新巡邏後測四種結果
$("reset-btn").fire("click");
assert.strictEqual(String($("t-total").textContent), "0");
assert.strictEqual($("alarm-row").innerHTML, "");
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
assert.strictEqual(($("alarm-row").innerHTML.match(/<img/g) || []).length, 2);
assert.strictEqual(($("alarm-row").innerHTML.match(/icon-dim/g) || []).length, 1, "誤會那次是灰的");
$("many-btn").fire("click");
assert.strictEqual(String($("t-total").textContent), "1004");
$("reset-btn").fire("click");
assert.strictEqual(String($("t-total").textContent), "0");
assert.ok($("play-tally").textContent.includes("還沒有警報"));

// 6. 模擬參數防呆（收在「自己調參數」裡）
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
assert.strictEqual($("reveal").hidden, true, "防呆時不揭曉");
$("sim-p").value = "10"; $("sim-p").fire("input");
assert.strictEqual(String($("p-val").textContent), "10", "拉桿旁的數字跟著變");

// 7. 模擬 p = 1%、N = 200000：估計值離 16.10% 在 4 個 SE 內；大數字、10 個警報器圖示；揭曉
setSim("1", "95", "5", "1", "200000");
clicks++;
assert.strictEqual($("sim-out").hidden, false);
const m7 = $("sim-msg").textContent.match(/警報響了 (\d+) 次，其中 ([\d.]+)% 真的是小偷/);
assert.ok(m7, $("sim-msg").textContent);
const alarms = Number(m7[1]), est = Number(m7[2]) / 100, t = TRUTH_PRE / 100;
assert.ok(Math.abs(est - t) < 4 * Math.sqrt(t * (1 - t) / alarms) + 0.0005, "估計 " + est);
assert.ok($("sim-rows").innerHTML.includes("16.1%"), $("sim-rows").innerHTML);
assert.ok($("num-post").className.includes("pop"), "數字跳出來");
assert.ok(/1[5-7]\.\d%/.test($("num-post").textContent), $("num-post").textContent);
assert.strictEqual(($("sim-icons").innerHTML.match(/<img/g) || []).length, 10);
assert.strictEqual(($("sim-icons").innerHTML.match(/icon-dim/g) || []).length, 8, "10 次警報只有 2 次是真小偷");
assert.ok($("sim-icons-cap").textContent.includes("2 次"), $("sim-icons-cap").textContent);
assert.strictEqual($("reveal").hidden, false);
assert.ok($("reveal-guess").textContent.includes("95"));
assert.ok($("reveal-face").src.includes("fox_surprised"), "差 5.90 倍是驚訝臉");
assert.ok($("reveal-msg").textContent.includes("5.90 倍"), $("reveal-msg").textContent);
assert.strictEqual($("after-reveal").hidden, false);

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

// 10. 三句解釋放最後；完整解釋與限制在收合區
const short = html.match(/id="explain-short">([^<]*)</)[1];
assert.ok((short.match(/。/g) || []).length <= 3, short);
assert.ok(short.includes("16.1%"));
for (const kw of ["貝氏定理", "基本比率", "361/460", "限制", "SE ="]) { assert.ok(html.includes(kw), kw); }
assert.ok(html.indexOf('id="post"') < html.indexOf('id="explain"'), "解釋放在變化題之後");

// 11. 變化題：60 → 接近正確（67.86/60 ≤ 1.25）；紀錄寫入；過關徽章與通往慶典的連結
$("post-range").value = "60"; $("post-range").fire("input");
tap($("post-btn"));
assert.strictEqual($("post-result").hidden, false);
assert.ok($("post-msg").textContent.includes("很接近"), $("post-msg").textContent);
assert.ok($("post-owl").src.includes("owl_happy"));
saved = JSON.parse(p.store.fpa_guesses_v1);
assert.ok(Math.abs(saved.level4.post.truth - TRUTH_POST) < 1e-9);
assert.strictEqual($("next").hidden, false);
assert.ok(/id="next"[\s\S]*警報器徽章[\s\S]*href="summary.htm"/.test(html), "徽章與前往慶典");
assert.strictEqual(clicks, 3, "最少點擊：去巡邏、開始、決定");

// 12. 重新開頁：從第 1 步重新玩、拉桿沒有鎖；按「直接看結果」才還原上次答案與揭曉
p = loadPage(site, "level4_bayes.htm", SCRIPTS, p.store);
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
assert.strictEqual(p.els["reveal"].hidden, false);
assert.ok(p.els["play-msg"].textContent.includes("上次猜 95%"));

// 13. 跳過劇情
p.els["skip-btn"].fire("click");
assert.strictEqual(p.els["skip-btn"].attrs["aria-pressed"], "true");
assert.ok(JSON.parse(p.store.fpa_settings_v1).skipStory === true);
delete p.store.fpa_settings_v1;

// 14. summary 頁讀得到第 4 關紀錄，比較圖有四關；慶典還差 3 件事
let s = loadPage(site, "summary.htm", SUMMARY_SCRIPTS, p.store);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 95，正確 16.1"), s.els["summary-rows"].innerHTML);
assert.ok(s.els["summary-rows"].innerHTML.includes("猜 60，正確 67.86"));
assert.ok(s.els["owl-summary"].textContent.includes("第 4 關"));
const chart = s.els["summary-chart"].innerHTML;
assert.ok(chart.indexOf("第 4 關") < chart.indexOf("第 1 關"), "前測誤差大的關卡要排前面");
assert.strictEqual((chart.match(/bar-common/g) || []).length, 4);
assert.ok(chart.includes("常見直覺答案 95 %，差 5.90 倍"), chart);
assert.ok(s.els["badge-count"].textContent.includes("1 / 4"), s.els["badge-count"].textContent);
assert.ok(s.els["festival-msg"].textContent.includes("還差 3 件事"), s.els["festival-msg"].textContent);
const todo = s.els["festival-todo"].innerHTML;
assert.ok(todo.includes("level1_monty.htm") && todo.includes("level3_coupon.htm") && !todo.includes("level4_bayes.htm"), todo);
assert.ok(!s.els["festival-title"].textContent.includes("順利舉行"));

// 15. 四關都完成 → 慶典順利舉行
const all = JSON.parse(p.store.fpa_guesses_v1);
all.level1 = { pre: { guess: 50, truth: 200 / 3 }, post: { guess: 80, truth: 80 } };
all.level2 = { pre: { guess: 183, truth: 23 }, post: { guess: 14, truth: 13 } };
all.level3 = { pre: { guess: 7.5, truth: 14.7 }, post: { guess: 28, truth: 7381 / 252 } };
s = loadPage(site, "summary.htm", SUMMARY_SCRIPTS, { fpa_guesses_v1: JSON.stringify(all) });
assert.ok(s.els["festival-title"].textContent.includes("順利舉行"), s.els["festival-title"].textContent);
assert.ok(s.els["festival-msg"].textContent.includes("橡果") && s.els["festival-msg"].textContent.includes("蜂蜜"));
assert.strictEqual(s.els["festival-todo"].innerHTML, "");
assert.ok(s.els["badge-count"].textContent.includes("全部集滿"));
assert.strictEqual(s.els["festival-confetti"].hidden, false);

// 16. 沒有任何紀錄 → 慶典還沒準備好，四件事都在清單上
// 15. 呼呼老師的總結依實際結果：後測變準的關卡過半才說變準了，否則用中性說法
function owlFor(rec) { return loadPage(site, "summary.htm", SUMMARY_SCRIPTS, { fpa_guesses_v1: JSON.stringify(rec) }).els["owl-summary"].textContent; }
const P2 = { level1: { pre: { guess: 79, truth: 200 / 3 }, post: { guess: 73, truth: 80 } },
             level2: { pre: { guess: 100, truth: 23 }, post: { guess: 58, truth: 13 } },
             level3: { pre: { guess: 8, truth: 14.7 }, post: { guess: 71, truth: 7381 / 252 } },
             level4: { pre: { guess: 33, truth: 1900 / 118 }, post: { guess: 27, truth: 1900 / 28 } } };
let owl = owlFor(P2);   // 後測只有第 1 關變準（1/4）
assert.ok(owl.includes("比一比深綠和藍色") && !owl.includes("變準了"), owl);
owl = owlFor({ level1: P2.level1, level2: { pre: P2.level2.pre, post: { guess: 14, truth: 13 } }, level3: P2.level3 });   // 2/3 變準
assert.ok(owl.includes("3 關裡有 2 關的後測誤差比前測小，你的直覺變準了"), owl);
owl = owlFor({ level1: P2.level1, level2: P2.level2 });   // 1/2：剛好一半不算過半
assert.ok(owl.includes("比一比深綠和藍色") && !owl.includes("變準了"), owl);
owl = owlFor({ level2: { pre: P2.level2.pre } });   // 只有前測
assert.ok(owl.includes("第 2 關") && owl.includes("比一比深綠和藍色"), owl);
assert.ok(!owlFor(P2).includes("短多了"));

s = loadPage(site, "summary.htm", SUMMARY_SCRIPTS, {});
assert.ok(s.els["festival-msg"].textContent.includes("還差 4 件事"));
assert.strictEqual((s.els["festival-todo"].innerHTML.match(/<li>/g) || []).length, 4);
assert.strictEqual(s.els["festival-confetti"].hidden, true);

console.log("OK");
