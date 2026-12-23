/* steps_smoke.js：vibe coding 第 3 輪「一次只顯示一個步驟」的檢查（四關共用）。
   用法：node steps_smoke.js <site 資料夾>；全部通過時印出 OK 並回傳 0。
   本人試玩後的調整（2026-12-23）：進關一律第 1 步、不自動換頁（按「下一步 →」才換）、
   玩過的關卡顯示「直接看結果 →」、拉桿重新玩時不鎖住、刻意鎖住的拉桿要寫原因。
   兩種狀態各測一次四關：全新瀏覽器（沒有紀錄）、四關都玩過。 */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadPage } = require("./dom_stub");

const site = process.argv[2];
const IDS = ["play", "sim", "post", "next", "explain"];
const PAGES = ["level1_monty", "level2_birthday", "level3_coupon", "level4_bayes"];
const ALL_PLAYED = JSON.stringify({
  level1: { pre: { guess: 50, truth: 200 / 3 }, post: { guess: 80, truth: 80 } },
  level2: { pre: { guess: 183, truth: 23 }, post: { guess: 14, truth: 13 } },
  level3: { pre: { guess: 8, truth: 14.7 }, post: { guess: 28, truth: 7381 / 252 } },
  level4: { pre: { guess: 95, truth: 1900 / 118 }, post: { guess: 60, truth: 1900 / 28 } },
});

/* 完成第 1 步的動作（第 1 關要選洞、回答把握、再選換不換） */
const STEP1 = {
  level1_monty: (p) => {
    p.holes[0].fire("click");
    p.els["pre-btn"].fire("click");
    assert.strictEqual(p.els["go-2"].hidden, true, "第 1 關：選完換不換才算完成第 1 步");
    p.els["switch-btn"].fire("click");
  },
  level2_birthday: (p) => p.els["pre-btn"].fire("click"),
  level3_coupon: (p) => p.els["pre-btn"].fire("click"),
  level4_bayes: (p) => p.els["pre-btn"].fire("click"),
};

/* 頁面上所有拉桿：id、min、max、step、旁邊顯示數字的元素 */
function ranges(page) {
  const html = fs.readFileSync(path.join(site, page + ".htm"), "utf8");
  return [...html.matchAll(/<input id="([^"]+)" type="range" min="([^"]+)" max="([^"]+)" step="([^"]+)" value="([^"]+)">/g)]
    .map((m) => ({ id: m[1], min: +m[2], max: +m[3], step: +m[4], value: +m[5],
                   label: m[1].endsWith("-range") ? m[1].replace("-range", "-val") : m[1].replace("sim-", "") + "-val" }));
}

function only(p, step, why) {
  IDS.forEach((id, i) => {
    const off = (p.els[id].className || "").includes("step-off");
    assert.strictEqual(off, i + 1 !== step, `${why}：${id} 在第 ${step} 步時 ${off ? "被收起" : "顯示"}`);
  });
  assert.ok(p.els["step-count"].textContent.startsWith(step + " / 5"), why + "：" + p.els["step-count"].textContent);
  assert.strictEqual(p.els["step-prev"].disabled, step === 1, why);
}

/* 每個拉桿：沒有鎖住（第 1 關 3 個樹洞時的 k 除外，要寫原因），拉了數字會跟著變 */
function checkRanges(p, page, why) {
  const html = fs.readFileSync(path.join(site, page + ".htm"), "utf8");
  assert.strictEqual(ranges(page).length, (html.match(/type="range"/g) || []).length, page + "：每個拉桿都要檢查到");
  for (const r of ranges(page)) {
    const el = p.els[r.id], label = p.els[r.label];
    if (page === "level1_monty" && r.id === "sim-k") {
      p.els["sim-n"].value = "3"; p.els["sim-n"].fire("input");
      assert.strictEqual(el.disabled, true, "3 個樹洞時 k 固定是 1，刻意鎖住");
      assert.ok(p.els["k-hint"].textContent.includes("鎖住") && p.els["k-hint"].textContent.includes("調大"), p.els["k-hint"].textContent);
      p.els["sim-n"].value = "6"; p.els["sim-n"].fire("input");
      assert.strictEqual(el.disabled, false, "樹洞變多後 k 可以拉");
      el.value = "2"; el.fire("input");
      assert.strictEqual(String(label.textContent), "2", why + "：sim-k 數字跟著變");
      continue;
    }
    assert.strictEqual(el.disabled, false, `${why}：${r.id} 不應鎖住`);
    for (const v of [r.max, r.min, r.min + r.step]) {
      el.value = String(v); el.fire("input");
      assert.strictEqual(String(label.textContent), String(v), `${why}：${r.id} 拉到 ${v}，${r.label} 應顯示 ${v}`);
    }
    el.value = String(r.value); el.fire("input");     // 拉回預設值，讓後面流程照常
  }
  if (page === "level1_monty") { p.els["sim-n"].value = "3"; p.els["sim-n"].fire("input"); }
}

for (const state of ["全新瀏覽器", "四關都玩過"]) {
  for (const page of PAGES) {
    const why = `${state}／${page}`;
    const scripts = ["assets/js/common.js", "assets/js/progress.js", "assets/js/results_data.js", `assets/js/${page}.js`];
    const store = state === "全新瀏覽器" ? {} : { fpa_guesses_v1: ALL_PLAYED };
    let p = loadPage(site, page + ".htm", scripts, store);
    const $ = (id) => p.els[id];

    // 進關一律第 1 步；玩過的關卡顯示提示
    only(p, 1, why + " 進關");
    assert.strictEqual($("done-hint").hidden, state === "全新瀏覽器", why + "：已完成提示");
    assert.strictEqual(($("step-dots").innerHTML.match(/●/g) || []).length, 1, why);
    assert.strictEqual($("step-next").hidden, true, why + "：還沒完成不能按下一步");
    for (let n = 2; n <= 5; n++) { assert.strictEqual($("go-" + n).hidden, true, why + "：go-" + n + " 還不能按"); }
    checkRanges(p, page, why);

    // 每一步完成後停在原畫面、出現「下一步 →」，按了才換頁
    STEP1[page](p);
    only(p, 1, why + " 完成第 1 步後不自動換頁");
    assert.strictEqual($("go-2").hidden, false);
    $("go-2").fire("click"); only(p, 2, why);
    $("sim-btn").fire("click");
    only(p, 2, why + " 模擬後不自動換頁");
    assert.strictEqual($("go-3").hidden, false);
    $("go-3").fire("click"); only(p, 3, why);
    assert.strictEqual($("post-range").disabled, false, why + "：變化題可以作答");
    $("post-btn").fire("click");
    only(p, 3, why + " 作答後不自動換頁");
    assert.strictEqual($("post-range").disabled, true, why + "：送出後鎖住");
    assert.strictEqual($("post-lock").hidden, false, why + "：鎖住要寫原因");
    $("go-4").fire("click"); only(p, 4, why);
    $("go-5").fire("click"); only(p, 5, why);
    assert.strictEqual($("step-next").hidden, true, why + "：最後一步沒有下一步");

    // 上一步、下一步不跳錯頁；第 1 步再按上一步不動
    for (let s = 4; s >= 1; s--) { $("step-prev").fire("click"); only(p, s, why + " 上一步"); }
    $("step-prev").fire("click"); only(p, 1, why);
    for (let s = 2; s <= 5; s++) { $("step-next").fire("click"); only(p, s, why + " 下一步"); }
    $("step-next").fire("click"); only(p, 5, why);

    // 玩過的關卡：重新進來按「直接看結果 →」才到第 4 步，五步都能前後切換
    if (state === "四關都玩過") {
      p = loadPage(site, page + ".htm", scripts, p.store);
      only(p, 1, why + " 再次進關");
      p.els["jump-btn"].fire("click");
      only(p, 4, why + " 直接看結果");
      assert.strictEqual(p.els["done-hint"].hidden, true);
      p.els["step-prev"].fire("click"); only(p, 3, why);
      p.els["step-next"].fire("click"); only(p, 4, why);
      p.els["step-next"].fire("click"); only(p, 5, why);
    }
  }
}
console.log("OK");
