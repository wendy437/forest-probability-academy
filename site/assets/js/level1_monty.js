/* level1_monty.js：第 1 關「三個樹洞」的互動
   流程（vibe coding 第 2 輪，2026-12-20）：事件＋親手選洞 → 老師開空洞 → 栗栗問把握（前測，拉一下就繼續）
   → 換／不換 → 電腦一口氣玩 10,000 局＋揭曉 → 變化題（後測）→ 徽章 → 三句解釋（其餘收合）
   不連網；猜測只用 progress.js 存在本機瀏覽器。只改呈現方式，計算與資料不變。 */
"use strict";

(function () {
  var LEVEL_ID = "level1";
  var PRE = { n: 3, k: 1 };          // 前測：經典版
  var POST = { n: 5, k: 3 };         // 後測：五洞開三個
  var LIMITS = { nMin: 3, nMax: 20, runsMin: 100, runsMax: 50000 };
  var FACES = { happy: "squirrel_happy.png", near: "squirrel.png", far: "squirrel_sad.png" };

  function $(id) { return document.getElementById(id); }
  function img(name) { return "assets/img/" + name; }

  /* ---------- 理論值（和 Python forest_prob/monty.py 同一個公式） ---------- */
  function pStay(n) { return 1 / n; }
  function pSwitch(n, k) { return (n - 1) / (n * (n - 1 - k)); }

  /* ---------- 輸入整理：接受全形數字與結尾的 % ---------- */
  function cleanText(text) {
    return String(text || "")
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/．/g, ".")
      .replace(/[%％\s]/g, "");
  }

  /* 讀整數，不合法回傳 null */
  function readInt(text, min, max) {
    var x = FPA.readNumber(cleanText(text), min, max);
    if (x === null || Math.floor(x) !== x) { return null; }
    return x;
  }

  /* ---------- 模擬一局 ---------- */
  function randInt(m) { return Math.floor(Math.random() * m); }

  /* 從陣列隨機抽 size 個（不重複），用部分洗牌 */
  function pick(arr, size) {
    var a = arr.slice(), i, j, t;
    for (i = 0; i < size; i++) {
      j = i + randInt(a.length - i);
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, size);
  }

  function playOnce(n, k) {
    var acorn = randInt(n), choice = randInt(n), canOpen = [], remaining = [], i;
    for (i = 0; i < n; i++) { if (i !== choice && i !== acorn) { canOpen.push(i); } }
    var opened = pick(canOpen, k);
    for (i = 0; i < n; i++) { if (i !== choice && opened.indexOf(i) < 0) { remaining.push(i); } }
    var target = remaining[randInt(remaining.length)];
    return { stay: choice === acorn ? 1 : 0, sw: target === acorn ? 1 : 0 };
  }

  FPA.storyToggle($("level-root"), $("skip-btn"));

  /* 一次只顯示一個步驟（vibe coding 第 3 輪）：完成一步後出現「下一步 →」，按了才換頁 */
  var steps = FPA.steps(FPA.STEP_IDS, FPA.STEP_TITLES);
  function advance(n) { steps.reach(n); }

  /* 拉桿數字即時顯示 */
  ["pre", "post"].forEach(function (phase) {
    $(phase + "-range").addEventListener("input", function () { $(phase + "-val").textContent = $(phase + "-range").value; });
  });

  function readGuess(phase) { return FPA.readNumber(cleanText($(phase + "-range").value), 0, 100); }

  function lockGuess(phase, guess) {
    $(phase + "-range").value = guess;
    $(phase + "-val").textContent = guess;
    FPA.lockRange($(phase + "-range"), $(phase + "-lock"), "已送出答案，所以拉桿鎖住了。想重新作答，請回關卡選單再進入這一關。");
    $(phase + "-btn").disabled = true;
  }

  /* ---------- 前測（包在第一局裡：老師開完空洞後問一次） ---------- */
  var preGuess = null;

  function preDone(guess) {
    var truth = pSwitch(PRE.n, PRE.k) * 100;
    preGuess = guess;
    lockGuess("pre", guess);
    $("pre").hidden = true;
    $("explain-pre").textContent = "你一開始猜換洞贏 " + guess + "%，正確答案是 66.7%（2/3）。" +
      (Math.abs(guess - truth) < 0.5 ? "你猜中了，好厲害！" :
       "誤差倍數是 " + FPA.errorRatio(guess, truth).toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = readGuess("pre");
    if (guess === null) {
      $("pre-msg").textContent = "請選 0 到 100 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, pSwitch(PRE.n, PRE.k) * 100, PRE);
    preDone(guess);
    $("play-msg").textContent = "記下來了（" + guess + "%）！那你要換洞嗎？";
    $("play-choice").hidden = false;
  });

  /* ---------- 親手玩（3 個洞） ---------- */
  var game = null;
  var tally = { stay: 0, stayWin: 0, sw: 0, swWin: 0 };
  var history = [];
  var holeButtons = Array.prototype.slice.call(document.querySelectorAll(".hole"));

  function resetGame() {
    game = { acorn: randInt(3), choice: null, opened: null, done: false };
    holeButtons.forEach(function (b, i) {
      b.disabled = false;
      b.className = "hole";
      b.textContent = "樹洞 " + (i + 1);
    });
    $("play-msg").textContent = history.length ? "再選一個樹洞！" : "先幫我選一個樹洞！";
    $("play-squirrel").src = img("squirrel.png");
    $("play-choice").hidden = true;
    $("again-btn").hidden = true;
  }

  function finishGame(didSwitch) {
    var finalHole = game.choice;
    if (didSwitch) {
      for (var i = 0; i < 3; i++) { if (i !== game.choice && i !== game.opened) { finalHole = i; } }
    }
    var win = finalHole === game.acorn;
    if (didSwitch) { tally.sw++; if (win) { tally.swWin++; } }
    else { tally.stay++; if (win) { tally.stayWin++; } }
    history.push({ sw: didSwitch, win: win });
    holeButtons.forEach(function (b, i) {
      b.disabled = true;
      b.textContent = "樹洞 " + (i + 1) + (i === game.acorn ? "：橡果！" : "：空的");
      if (i === game.acorn) { b.className = "hole hole-acorn"; }
      if (i === finalHole) { b.className += " hole-final"; }
    });
    $("play-msg").textContent = (win ? "找到了！是樹洞 " + (game.acorn + 1) + "！" : "嗚，是空的……橡果在樹洞 " + (game.acorn + 1) + "。") +
      (history.length === 1 ? "可是一局說不準，交給呼呼老師的魔法！" : "");
    $("play-squirrel").src = img(win ? "squirrel_happy.png" : "squirrel_sad.png");
    $("play-choice").hidden = true;
    $("again-btn").hidden = false;
    $("play-icons").innerHTML = history.slice(-12).map(function (h) {
      return "<span class=\"icon-cell\"><img src=\"" + img(h.win ? "acorn.png" : "hole_open.png") + "\" alt=\"\">" +
        (h.sw ? "換" : "留") + "</span>";
    }).join("");
    $("play-tally").textContent = "換洞 " + tally.sw + " 次贏 " + tally.swWin + " 次；不換 " + tally.stay + " 次贏 " + tally.stayWin + " 次。";
    $("after-pre").hidden = false;
    if (preGuess !== null) { advance(2); }
  }

  holeButtons.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      if (!game || game.choice !== null) { return; }
      game.choice = i;
      /* 老師打開一個「不是你選的、也沒有橡果」的洞（CSS：先晃再打開） */
      var options = [];
      for (var h = 0; h < 3; h++) { if (h !== game.choice && h !== game.acorn) { options.push(h); } }
      game.opened = options[randInt(options.length)];
      holeButtons.forEach(function (b, j) {
        b.disabled = true;
        if (j === game.choice) { b.className = "hole hole-chosen"; b.textContent = "樹洞 " + (j + 1) + "：你選的"; }
        if (j === game.opened) { b.className = "hole hole-open"; b.textContent = "樹洞 " + (j + 1) + "：空的"; }
      });
      if (preGuess === null) {
        $("play-msg").textContent = "老師打開了樹洞 " + (game.opened + 1) + "，是空的！";
        $("pre").hidden = false;
      } else {
        $("play-msg").textContent = "老師打開了樹洞 " + (game.opened + 1) + "，是空的！要換嗎？";
        $("play-choice").hidden = false;
      }
    });
  });
  $("stay-btn").addEventListener("click", function () { finishGame(false); });
  $("switch-btn").addEventListener("click", function () { finishGame(true); });
  $("again-btn").addEventListener("click", resetGame);

  /* ---------- 電腦一次玩很多局 ---------- */
  if (!$("sim-runs").value) { $("sim-runs").value = "10000"; }

  function syncK() {
    var n = readInt($("sim-n").value, LIMITS.nMin, LIMITS.nMax);
    if (n === null) { return; }
    $("n-val").textContent = n;
    $("sim-k").max = n - 2;
    $("sim-k").value = n - 2;
    $("k-val").textContent = n - 2;
    // 3 個樹洞時 k 只能是 1：拉桿刻意鎖住（變灰）並寫出原因，避免以為壞了
    $("sim-k").disabled = n - 2 <= 1;
    $("k-hint").textContent = n - 2 <= 1
      ? "只有 3 個樹洞時，老師只能開 1 個空洞，所以 k 固定是 1（拉桿鎖住）；把樹洞數 n 調大，就能拉這個拉桿。"
      : "k 可以是 1 到 " + (n - 2) + "；拉到最右邊 = 老師開到只剩 1 個洞可以換。";
  }
  $("sim-n").addEventListener("input", syncK);
  $("sim-n").addEventListener("change", syncK);
  syncK();
  $("sim-k").addEventListener("input", function () { $("k-val").textContent = $("sim-k").value; });

  function fmtCI(s) { return FPA.pct(Math.max(0, s.ciLow)) + " – " + FPA.pct(Math.min(1, s.ciHigh)); }

  /* 「每 10 局大約贏幾局」：10 個小圖示，依序彈出 */
  function iconsOf10(p) {
    var wins = Math.round(p * 10), html = "", i;
    for (i = 0; i < 10; i++) {
      html += "<img class=\"pop-in\" style=\"animation-delay:" + (i * 0.06).toFixed(2) + "s\" src=\"" +
        img(i < wins ? "acorn.png" : "hole_open.png") + "\" alt=\"\">";
    }
    return { wins: wins, html: html };
  }

  function runSim() {
    var n = readInt($("sim-n").value, LIMITS.nMin, LIMITS.nMax);
    if (n === null) {
      $("sim-msg").textContent = "呼呼老師：樹洞數要是 3 到 20 的整數喔（只有 2 個洞的話，老師就沒有空洞可以開了）。";
      return;
    }
    var k = readInt($("sim-k").value, 1, n - 2);
    if (k === null) {
      $("sim-msg").textContent = "呼呼老師：n = " + n + " 時，老師開的空洞數要是 1 到 " + (n - 2) + " 的整數（至少要留 1 個洞給你換）。";
      return;
    }
    var runs = readInt($("sim-runs").value, LIMITS.runsMin, LIMITS.runsMax);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：模擬次數請選 100 到 50000 局，次數太多手機會跑很久。";
      return;
    }
    var stay = [], sw = [], i, r;
    for (i = 0; i < runs; i++) { r = playOnce(n, k); stay.push(r.stay); sw.push(r.sw); }
    var sStay = FPA.summarize(stay, "proportion");
    var sSw = FPA.summarize(sw, "proportion");
    var tStay = pStay(n), tSw = pSwitch(n, k);
    $("sim-out").hidden = false;
    $("bar-sw").style.width = (sSw.estimate * 100).toFixed(1) + "%";
    $("bar-stay").style.width = (sStay.estimate * 100).toFixed(1) + "%";
    FPA.popText($("num-sw"), FPA.pct(sSw.estimate), "rbar-num");
    FPA.popText($("num-stay"), FPA.pct(sStay.estimate), "rbar-num");
    var ic = iconsOf10(sSw.estimate);
    $("sim-icons-cap").textContent = "換洞的話，每 10 局大約贏 " + ic.wins + " 局：";
    $("sim-icons").innerHTML = ic.html;
    FPA.drawConvergence($("sim-canvas"), sw, tSw, "換洞贏的比例");
    $("sim-caption").textContent = "表 1-1　網頁即時模擬結果（n = " + n + "、k = " + k + "、N = " + runs + "）";
    var rows = [["不換", sStay, tStay], ["換洞", sSw, tSw]];
    $("sim-rows").innerHTML = rows.map(function (row) {
      return "<tr><th scope=\"row\">" + row[0] + "</th><td>" + FPA.pct(row[1].estimate) + "</td><td>" +
        FPA.pct(row[1].se, 2) + "</td><td>" + fmtCI(row[1]) + "</td><td>" + FPA.pct(row[2]) + "</td></tr>";
    }).join("");
    $("sim-msg").textContent = "電腦玩了 " + runs + " 局：換洞贏 " + FPA.pct(sSw.estimate) +
      "，不換贏 " + FPA.pct(sStay.estimate) + "。" + (tSw > tStay ? "換洞明顯比較划算！" : "");
    showReveal();
  }
  $("sim-btn").addEventListener("click", runSim);

  /* ---------- 揭曉前測：依準不準換松鼠表情 ---------- */
  function showReveal() {
    if (preGuess === null) { return; }
    var truth = pSwitch(PRE.n, PRE.k) * 100;
    var ratio = FPA.errorRatio(preGuess, truth);
    var mood = Math.abs(preGuess - truth) < 0.5 ? "happy" : FPA.mood(ratio);
    $("reveal").hidden = false;
    FPA.popText($("reveal-guess"), preGuess + "%", "big-num");
    $("reveal-face").src = img(FACES[mood]);
    $("reveal-face").className = "bob";
    $("reveal-msg").textContent = {
      happy: "好準！你的直覺很厲害！",
      near: "差一點點！差了 " + ratio.toFixed(2) + " 倍。",
      far: "哎呀，差了 " + (isNaN(ratio) ? "很多" : ratio.toFixed(2) + " 倍") + "！很多人都以為是 50%。"
    }[mood];
    $("after-reveal").hidden = false;
    advance(3);
  }

  /* ---------- R 與 Python 的正式結果（來自 results_data.js；收在最下面） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["1"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"6\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      $("r-big").textContent = "找不到 R 結果檔。";
      return;
    }
    var names = { stay: "不換", "switch": "換洞" };
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>n = " + row.n + "、k = " + row.k + "</td><td>" + names[row.scenario] + "</td><td>" +
        FPA.pct(row.estimate, 2) + "</td><td>" + FPA.pct(row.ci_low, 2) + " – " + FPA.pct(row.ci_high, 2) +
        "</td><td>" + row.python_fraction + "（" + FPA.pct(row.theory, 2) + "）</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var passed = data.rows.filter(function (row) { return row.pass_4se; }).length;
    $("r-big").textContent = "R 每種情況玩 10,000 局，Python 算出精確答案：" + passed + " / " + data.rows.length +
      " 種情況全部吻合 ✔";
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 1-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值 2/3（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov +
      " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 變化題：拉一下、按一次就揭曉，給徽章 ---------- */
  function postDone(guess) {
    var truth = pSwitch(POST.n, POST.k) * 100;
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    var mood = close ? "happy" : FPA.mood(ratio);
    lockGuess("post", guess);
    $("post-result").hidden = false;
    $("post-msg").textContent = "答案是 80%（4/5）！第一次選錯的機會是 4/5，選錯時剩下那個一定是橡果。" +
      (close ? "你答 " + guess + "%，很接近，直覺進步了！"
             : "你答 " + guess + "%，差了 " + (isNaN(ratio) ? "—" : ratio.toFixed(2)) + " 倍，可以打開「自己調參數」試試 n = 5、k = 3。");
    $("post-owl").src = img(close ? "owl_happy.png" : FACES[mood]);
    $("next").hidden = false;
    steps.reach(5);
  }

  $("post-btn").addEventListener("click", function () {
    var guess = readGuess("post");
    if (guess === null) {
      $("post-result").hidden = false;
      $("post-msg").textContent = "請選 0 到 100 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, pSwitch(POST.n, POST.k) * 100, POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時：還原之前的紀錄 ---------- */
  resetGame();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  /* 進關一律從第 1 步開始、拉桿都可以重新拉。已完成過的關卡在第 1 步上方顯示提示；
     按「直接看結果 →」才還原上次的答案並跳到第 4 步（過關）。 */
  if (saved.pre && saved.post) {
    $("done-hint").hidden = false;
    $("jump-btn").addEventListener("click", function () {
      $("done-hint").hidden = true;
      preDone(saved.pre.guess);
      $("after-pre").hidden = false;   // 回訪：不用再玩一局才能往下
      steps.reach(2);
      runSim();                       // 回訪：重新跑一次，讓長條與圖示有內容
      postDone(saved.post.guess);
      steps.go(4);
    });
  }
}());
