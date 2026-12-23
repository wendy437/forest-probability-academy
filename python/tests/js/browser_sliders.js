/* browser_sliders.js：在真的瀏覽器（Microsoft Edge 無頭模式）裡逐一操作四關所有拉桿。
   用法：node browser_sliders.js <site 資料夾> <msedge 路徑>；全部通過時印出 OK 並回傳 0。
   用 Edge 內建的除錯介面（Chrome DevTools Protocol）送出真的滑鼠、鍵盤、觸控事件，不需安裝任何套件
   （Node 22 內建 WebSocket 與 fetch）。兩種狀態各測一次：全新瀏覽器、四關都玩過。
   每個拉桿檢查：① 沒有被其他元素蓋住（拉桿中心點最上層就是拉桿本身）② 滑鼠拖曳 ③ 直接點軌道
   ④ 鍵盤方向鍵 ⑤ 觸控拖曳；每一種都要讓數值改變，而且旁邊的數字跟著變。 */
"use strict";
const assert = require("assert");
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");

const site = path.resolve(process.argv[2]);
const edge = process.argv[3];
const PORT = 9300 + Math.floor(Math.random() * 500);
const PAGES = ["level1_monty", "level2_birthday", "level3_coupon", "level4_bayes"];
const ALL_PLAYED = JSON.stringify({
  level1: { pre: { guess: 50, truth: 200 / 3 }, post: { guess: 80, truth: 80 } },
  level2: { pre: { guess: 183, truth: 23 }, post: { guess: 14, truth: 13 } },
  level3: { pre: { guess: 8, truth: 14.7 }, post: { guess: 28, truth: 7381 / 252 } },
  level4: { pre: { guess: 95, truth: 1900 / 118 }, post: { guess: 60, truth: 1900 / 28 } },
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "fpa-edge-"));
  const proc = spawn(edge, ["--headless", "--disable-gpu", "--no-first-run", "--allow-file-access-from-files",
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, "--window-size=1000,900", "about:blank"],
    { stdio: "ignore" });
  try {
    let tabs = null;
    for (let i = 0; i < 60 && !tabs; i++) {
      try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch (e) { await sleep(250); }
    }
    assert.ok(tabs, "Edge 除錯介面沒有啟動");
    const tab = tabs.find((t) => t.type === "page");
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const waiting = {};
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && waiting[m.id]) { waiting[m.id](m); delete waiting[m.id]; } };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
    const js = async (expr) => {
      const m = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
      if (m.result.exceptionDetails) { throw new Error(expr + "\n" + JSON.stringify(m.result.exceptionDetails)); }
      return m.result.result.value;
    };
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 900, deviceScaleFactor: 1, mobile: false });

    async function open(page, seed) {
      await send("Page.navigate", { url: pathToFileURL(path.join(site, page + ".htm")).href });
      await sleep(600);
      await js(`localStorage.clear(); ${seed ? `localStorage.setItem("fpa_guesses_v1", ${JSON.stringify(seed)});` : ""} true`);
      await send("Page.reload");
      await sleep(800);
    }
    const mouse = (type, x, y) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, buttons: type === "mouseReleased" ? 0 : 1 });
    const touch = (type, x, y) => send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });

    /* 量拉桿位置：先捲到畫面中間，回傳矩形、數值、旁邊數字、中心點最上層的元素 */
    const info = (rid, label) => js(`(() => {
      const el = document.getElementById(${JSON.stringify(rid)});
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { x: r.left, y: r.top + r.height / 2, w: r.width, h: r.height, value: el.value, min: +el.min, max: +el.max,
               label: document.getElementById(${JSON.stringify(label)}).textContent.trim(),
               topId: top ? (top.id || top.tagName) : null, disabled: el.disabled };
    })()`);
    const thumbX = (s) => s.x + 17 + (s.w - 34) * ((+s.value - s.min) / (s.max - s.min));

    async function checkRange(why, rid, label) {
      let s = await info(rid, label);
      assert.ok(s.w > 50 && s.h > 20, `${why}：${rid} 看不到（寬 ${s.w}、高 ${s.h}）`);
      assert.strictEqual(s.topId, rid, `${why}：${rid} 被 ${s.topId} 蓋住`);
      assert.strictEqual(s.disabled, false, `${why}：${rid} 被鎖住`);
      const changed = async (how, before) => {
        await sleep(50);
        const a = await info(rid, label);
        assert.notStrictEqual(a.value, before, `${why}：${rid} ${how}後數值沒變（${before}）`);
        assert.strictEqual(a.label, a.value, `${why}：${rid} ${how}後旁邊數字 ${a.label} 和拉桿 ${a.value} 不一致`);
        return a;
      };
      // ① 滑鼠拖曳拇指（往中間拖）
      let x0 = thumbX(s), x1 = s.x + s.w * (+s.value - s.min < (s.max - s.min) / 2 ? 0.75 : 0.25);
      await mouse("mousePressed", x0, s.y);
      for (let k = 1; k <= 5; k++) { await mouse("mouseMoved", x0 + (x1 - x0) * k / 5, s.y); }
      await mouse("mouseReleased", x1, s.y);
      s = await changed("滑鼠拖曳", s.value);
      // ② 直接點軌道（點另一側）
      const xc = s.x + s.w * (+s.value - s.min < (s.max - s.min) / 2 ? 0.85 : 0.15);
      await mouse("mousePressed", xc, s.y); await mouse("mouseReleased", xc, s.y);
      s = await changed("點軌道", s.value);
      // ③ 鍵盤方向鍵
      await js(`document.getElementById(${JSON.stringify(rid)}).focus(); true`);
      const key = +s.value >= s.max ? ["ArrowLeft", 37] : ["ArrowRight", 39];
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: key[0], code: key[0], windowsVirtualKeyCode: key[1] });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: key[0], code: key[0], windowsVirtualKeyCode: key[1] });
      s = await changed("鍵盤方向鍵", s.value);
      // ④ 觸控拖曳
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
      x0 = thumbX(s); x1 = s.x + s.w * (+s.value - s.min < (s.max - s.min) / 2 ? 0.8 : 0.2);
      await touch("touchStart", x0, s.y);
      for (let k = 1; k <= 5; k++) { await touch("touchMove", x0 + (x1 - x0) * k / 5, s.y); }
      await touch("touchEnd", x1, s.y);
      await send("Emulation.setTouchEmulationEnabled", { enabled: false });
      await changed("觸控拖曳", s.value);
    }
    const click = (bid) => js(`document.getElementById(${JSON.stringify(bid)}).click(); true`);
    const openDetails = (sid) => js(`document.querySelectorAll("#${sid} details").forEach((d) => d.open = true); true`);
    const step = () => js(`document.getElementById("step-count").textContent`);

    let checked = 0;
    for (const [state, seed] of [["全新瀏覽器", null], ["四關都玩過", ALL_PLAYED]]) {
      for (const page of PAGES) {
        const why = `${state}／${page}`;
        await open(page, seed);
        assert.ok((await step()).startsWith("1 / 5"), why + "：進關要在第 1 步");
        // 第 1 步：前測拉桿（第 1 關要先選洞才會出現）
        if (page === "level1_monty") { await js(`document.querySelectorAll(".hole")[0].click(); true`); }
        await checkRange(why, "pre-range", "pre-val"); checked++;
        await click("pre-btn");
        if (page === "level1_monty") { await click("switch-btn"); }
        await sleep(300);
        assert.ok((await step()).startsWith("1 / 5"), why + "：完成第 1 步後不自動換頁");
        await sleep(3500);
        assert.ok((await step()).startsWith("1 / 5"), why + "：等 3.5 秒也不自動換頁");
        await click("go-2");
        assert.ok((await step()).startsWith("2 / 5"), why);
        // 第 2 步：「自己調參數」裡的拉桿
        await openDetails("sim");
        const simRanges = await js(`[...document.querySelectorAll("#sim input[type=range]")].map((e) => e.id)`);
        for (const rid of simRanges) {
          if (page === "level1_monty" && rid === "sim-k") {
            await js(`(() => { const n = document.getElementById("sim-n"); n.value = 3; n.dispatchEvent(new Event("input")); return true; })()`);
            const locked = await js(`(() => { const k = document.getElementById("sim-k");
              return { d: k.disabled, o: +getComputedStyle(k).opacity, hint: document.getElementById("k-hint").textContent }; })()`);
            assert.ok(locked.d && locked.o < 0.6 && locked.hint.includes("鎖住"), why + "：3 個樹洞時 k 要變灰並寫原因 " + JSON.stringify(locked));
            await js(`(() => { const n = document.getElementById("sim-n"); n.value = 6; n.dispatchEvent(new Event("input")); return true; })()`);
          }
          await checkRange(why, rid, rid.replace("sim-", "") + "-val"); checked++;
        }
        // 把參數放回預設，再跑模擬
        await open(page, seed);
        if (page === "level1_monty") { await js(`document.querySelectorAll(".hole")[0].click(); true`); }
        await click("pre-btn");
        if (page === "level1_monty") { await click("switch-btn"); }
        await click("go-2"); await click("sim-btn"); await sleep(300);
        assert.ok((await step()).startsWith("2 / 5"), why + "：模擬後不自動換頁");
        await click("go-3");
        // 第 3 步：變化題拉桿
        await checkRange(why, "post-range", "post-val"); checked++;
        await click("post-btn"); await sleep(200);
        const lock = await js(`(() => { const r = document.getElementById("post-range"), n = document.getElementById("post-lock");
          return { d: r.disabled, o: +getComputedStyle(r).opacity, note: n.hidden ? "" : n.textContent }; })()`);
        assert.ok(lock.d && lock.o < 0.6 && lock.note.includes("已送出答案"), why + "：送出後鎖住要變灰並寫原因 " + JSON.stringify(lock));
        assert.ok((await step()).startsWith("3 / 5"), why + "：作答後不自動換頁");
      }
    }
    assert.strictEqual(checked, 2 * (4 + 4 + 3 + 6), "拉桿數量");
    ws.close();
    console.log("checked " + checked + " sliders");
    console.log("OK");
  } finally {
    proc.kill();
    await sleep(500);
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { /* Edge 可能還在釋放檔案 */ }
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
