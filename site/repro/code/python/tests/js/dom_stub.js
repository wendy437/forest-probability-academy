/* dom_stub.js：極簡的假瀏覽器環境，讓 node 可以直接執行網站的 JS（不需安裝任何套件）。
   只實作關卡頁用到的功能：getElementById、querySelectorAll、事件、localStorage、canvas。 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function makeElement(id) {
  const handlers = {};
  return {
    id, value: "", textContent: "", innerHTML: "", hidden: false, disabled: false,
    className: "", max: "", width: 640, height: 340, src: "", style: {},
    addEventListener(type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
    fire(type) { (handlers[type] || []).forEach((fn) => fn({ target: this })); },
    focus() {},
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getContext() {
      return new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
    },
  };
}

/* 從 htm 讀出所有 id，建立對應的假元素；初始 hidden 依 htm 的 hidden 屬性 */
function loadPage(siteRoot, htmName, scripts, storage) {
  const html = fs.readFileSync(path.join(siteRoot, htmName), "utf8");
  const els = {};
  const re = /<([a-z0-9]+)\b([^>]*)\bid="([^"]+)"([^>]*)>/gi;
  let m;
  while ((m = re.exec(html))) {
    const el = makeElement(m[3]);
    const attrs = m[2] + m[4];
    el.hidden = /\shidden(\s|$|>)/.test(" " + attrs + " ");
    const v = attrs.match(/\svalue="([^"]*)"/);
    if (v) { el.value = v[1]; }
    els[m[3]] = el;
  }
  const holes = [0, 1, 2].map((i) => makeElement("hole" + i));
  const store = storage || {};
  const window = {
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
  };
  const document = {
    getElementById: (id) => { if (!els[id]) { throw new Error("頁面沒有 id=" + id); } return els[id]; },
    querySelectorAll: (sel) => (sel === ".hole" ? holes : []),
  };
  const ctx = vm.createContext({ window, document, Math, JSON, Date, Number, String, Array, isFinite, isNaN, console, Proxy });
  for (const s of scripts) {
    vm.runInContext(fs.readFileSync(path.join(siteRoot, s), "utf8"), ctx, { filename: s });
    ctx.FPA = window.FPA;   // 各檔用 var FPA = window.FPA || {}，在 vm 中要手動共用
  }
  return { els, holes, store, window };
}

module.exports = { loadPage };
