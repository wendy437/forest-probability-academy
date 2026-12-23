/* steps_smoke.js：vibe coding 第 3 輪「一次只顯示一個步驟」的檢查（四關共用）。
   用法：node steps_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   測試用假 DOM 沒有 setTimeout，所以「完成後自動換到下一步」會立刻發生。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const IDS = ["play", "sim", "post", "next", "explain"];
const LEVELS = {
  level1_monty: (p) => {
    p.holes[0].fire("click");
    p.els["pre-range"].value = "50";
    p.els["pre-btn"].fire("click");
    assert.ok(p.els["step-count"].textContent.startsWith("1 / 5"), "第 1 關：選完換不換才算完成第 1 步");
    p.els["switch-btn"].fire("click");
  },
  level2_birthday: (p) => { p.els["pre-range"].value = "100"; p.els["pre-btn"].fire("click"); },
  level3_coupon: (p) => { p.els["pre-range"].value = "8"; p.els["pre-btn"].fire("click"); },
  level4_bayes: (p) => { p.els["pre-range"].value = "50"; p.els["pre-btn"].fire("click"); },
};
const JS = { level1_monty: "level1_monty", level2_birthday: "level2_birthday", level3_coupon: "level3_coupon", level4_bayes: "level4_bayes" };

function only(p, step) {
  IDS.forEach((id, i) => {
    const off = (p.els[id].className || "").includes("step-off");
    assert.strictEqual(off, i + 1 !== step, `${id} 在第 ${step} 步時 ${off ? "被收起" : "顯示"}`);
  });
  assert.ok(p.els["step-count"].textContent.startsWith(step + " / 5"), p.els["step-count"].textContent);
  assert.strictEqual(p.els["step-prev"].disabled, step === 1);
}

for (const [page, act] of Object.entries(LEVELS)) {
  const scripts = ["assets/js/common.js", "assets/js/progress.js", "assets/js/results_data.js", `assets/js/${JS[page]}.js`];
  let p = loadPage(site, page + ".htm", scripts);
  const $ = (id) => p.els[id];
  // 一開始只有第 1 步；進度 ● ○ ○ ○ ○
  only(p, 1);
  assert.strictEqual(($("step-dots").innerHTML.match(/<li/g) || []).length, 5);
  assert.strictEqual(($("step-dots").innerHTML.match(/●/g) || []).length, 1);
  assert.strictEqual($("step-next").hidden, true, "還沒完成不能按下一步");
  // 完成第 1 步 → 自動到第 2 步；上一步回去、下一步回來
  act(p);
  only(p, 2);
  assert.strictEqual(($("step-dots").innerHTML.match(/●/g) || []).length, 2);
  $("step-prev").fire("click"); only(p, 1);
  assert.strictEqual($("step-next").hidden, false);
  $("step-next").fire("click"); only(p, 2);
  // 模擬揭曉 → 第 3 步（變化題）
  $("sim-btn").fire("click");
  only(p, 3);
  // 變化題 → 第 4 步（過關）；「想知道為什麼？」→ 第 5 步
  $("post-btn").fire("click");
  only(p, 4);
  assert.strictEqual($("next").hidden, false);
  $("why-btn").fire("click");
  only(p, 5);
  assert.strictEqual($("step-next").hidden, true, "最後一步沒有下一步");
  for (let s = 4; s >= 1; s--) { $("step-prev").fire("click"); only(p, s); }
  $("step-prev").fire("click"); only(p, 1);      // 第 1 步再按上一步不會出錯
  // 回訪：直接到過關那一步，五步都可以回去看
  p = loadPage(site, page + ".htm", scripts, p.store);
  only(p, 4);
  assert.strictEqual((p.els["step-dots"].innerHTML.match(/●/g) || []).length, 5);
  p.els["step-next"].fire("click"); only(p, 5);
}
console.log("OK");
