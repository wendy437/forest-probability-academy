/* about_smoke.js：用 node 執行方法與結果頁的 JS，檢查表格是否由 results_data.js 正確填入。 */
"use strict";
const assert = require("assert");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const p = loadPage(site, "about.htm", ["assets/js/common.js", "assets/js/results_data.js", "assets/js/about.js"]);
const expected = { 1: 8, 2: 9, 3: 5, 4: 5 };
for (const [lv, n] of Object.entries(expected)) {
  const html = p.els["rows-" + lv].innerHTML;
  assert.strictEqual((html.match(/<tr>/g) || []).length, n, "第 " + lv + " 關列數");
  assert.ok(!html.includes("未通過"), "第 " + lv + " 關全部通過交叉驗證");
  assert.ok(p.els["sha-" + lv].textContent.includes("SHA-256"));
}
assert.ok(p.els["rows-1"].innerHTML.includes("2/3"));
assert.ok(p.els["rows-3"].innerHTML.includes("147/10"));
assert.ok(p.els["rows-4"].innerHTML.includes("19/118") && p.els["rows-4"].innerHTML.includes("連響 2 次"));
const cov = p.els["coverage-rows"].innerHTML;
assert.ok(cov.includes("94.0%") && cov.includes("94.6%") && cov.includes("95.8%") && cov.includes("95.9%"), cov);
assert.strictEqual((cov.match(/<tr>/g) || []).length, 4);
assert.ok(!cov.includes("<td>否</td>"));
console.log("OK");
