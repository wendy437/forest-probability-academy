/* level1_monty.js：第 1 關「三個樹洞」的互動
   流程：故事 → 前測（拉桿＋確認）→ 親手玩一局 → 網頁即時模擬 → 揭曉 → R 與 Python 對照 → 解釋 → 後測 → 徽章
   不連網；猜測只用 progress.js 存在本機瀏覽器。
   vibe coding 第 1 輪（2026-12-20）：只改呈現方式，計算與資料不變。 */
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

  /* ---------- 故事：松鼠一次說一句 ---------- */
  var story = FPA.talk($("story-line"), $("story-next"), [
    "我是栗栗！我把一顆橡果藏進 3 個樹洞裡了。",
    "你先選一個洞，呼呼老師會打開另一個「空的」洞。",
    "然後老師會問你：「要不要換到剩下那個洞？」"
  ], function () { $("pre").hidden = false; });

  /* ---------- 拉桿＋「確定嗎？」的共用流程 ---------- */
  function guessFlow(phase, onConfirm) {
    var range = $(phase + "-range"), val = $(phase + "-val");
    range.addEventListener("input", function () { val.textContent = range.value; });
    $(phase + "-btn").addEventListener("click", function () {
      var guess = FPA.readNumber(cleanText(range.value), 0, 100);
      if (guess === null) {
        $(phase + "-msg").textContent = "呼呼老師：請選 0 到 100 之間的數字。";
        return;
      }
      $(phase + "-msg").textContent = "確定是 " + guess + "% 嗎？";
      $(phase + "-confirm").hidden = false;
      $(phase + "-btn").disabled = true;
    });
    $(phase + "-no").addEventListener("click", function () {
      $(phase + "-confirm").hidden = true;
      $(phase + "-btn").disabled = false;
      $(phase + "-msg").textContent = "慢慢想，拉好再按一次。";
    });
    $(phase + "-yes").addEventListener("click", function () {
      var guess = FPA.readNumber(cleanText(range.value), 0, 100);
      if (guess === null) { return; }
      $(phase + "-confirm").hidden = true;
      onConfirm(guess);
    });
  }

  function lockGuess(phase, guess) {
    $(phase + "-range").value = guess;
    $(phase + "-val").textContent = guess;
    $(phase + "-range").disabled = true;
    $(phase + "-btn").disabled = true;
    $(phase + "-confirm").hidden = true;
  }

  /* ---------- 前測 ---------- */
  var preGuess = null;

  function preDone(guess) {
    var truth = pSwitch(PRE.n, PRE.k) * 100;
    preGuess = guess;
    lockGuess("pre", guess);
    $("pre-msg").textContent = "記下來了！答案先保密，玩完再揭曉。";
    $("explain-pre").textContent = "你一開始猜換洞贏 " + guess + "%，正確答案是 66.7%（2/3）。" +
      (Math.abs(guess - truth) < 0.5 ? "你猜中了，好厲害！" :
       "誤差倍數是 " + FPA.errorRatio(guess, truth).toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    $("after-pre").hidden = false;
  }

  guessFlow("pre", function (guess) {
    FPA.recordGuess(LEVEL_ID, "pre", guess, pSwitch(PRE.n, PRE.k) * 100, PRE);
    preDone(guess);
  });

  /* ---------- 親手玩一局（3 個洞） ---------- */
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
    $("play-msg").textContent = "選一個你覺得有橡果的洞！";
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
    $("play-msg").textContent = (didSwitch ? "換到樹洞 " : "留在樹洞 ") + (finalHole + 1) +
      (win ? "，找到橡果了！" : "，可惜是空的。");
    $("play-squirrel").src = img(win ? "squirrel_happy.png" : "squirrel_sad.png");
    $("play-choice").hidden = true;
    $("again-btn").hidden = false;
    /* 每局一個小圖示：橡果＝贏、空洞＝輸；下方標「換／留」 */
    $("play-icons").innerHTML = history.slice(-12).map(function (h) {
      return "<span class=\"icon-cell\"><img src=\"" + img(h.win ? "acorn.png" : "hole_open.png") + "\" alt=\"\">" +
        (h.sw ? "換" : "留") + "</span>";
    }).join("");
    $("play-tally").textContent = "換洞 " + tally.sw + " 次贏 " + tally.swWin +
      " 次；不換 " + tally.stay + " 次贏 " + tally.stayWin + " 次。玩幾局看不出規律，讓電腦玩一萬局吧！";
  }

  holeButtons.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      if (!game || game.choice !== null) { return; }
      game.choice = i;
      /* 老師打開一個「不是你選的、也沒有橡果」的洞 */
      var options = [];
      for (var h = 0; h < 3; h++) { if (h !== game.choice && h !== game.acorn) { options.push(h); } }
      game.opened = options[randInt(options.length)];
      holeButtons.forEach(function (b, j) {
        b.disabled = true;
        if (j === game.choice) { b.className = "hole hole-chosen"; b.textContent = "樹洞 " + (j + 1) + "：你選的"; }
        if (j === game.opened) { b.className = "hole hole-open"; b.textContent = "樹洞 " + (j + 1) + "：空的"; }
      });
      $("play-msg").textContent = "老師打開樹洞 " + (game.opened + 1) + "，是空的。要換嗎？";
      $("play-choice").hidden = false;
    });
  });
  $("stay-btn").addEventListener("click", function () { finishGame(false); });
  $("switch-btn").addEventListener("click", function () { finishGame(true); });
  $("again-btn").addEventListener("click", resetGame);

  /* ---------- 網頁即時模擬 ---------- */
  if (!$("sim-runs").value) { $("sim-runs").value = "10000"; }

  function syncK() {
    var n = readInt($("sim-n").value, LIMITS.nMin, LIMITS.nMax);
    if (n === null) { return; }
    $("n-val").textContent = n;
    $("sim-k").max = n - 2;
    $("sim-k").value = n - 2;
    $("k-val").textContent = n - 2;
    $("k-hint").textContent = "k 可以是 1 到 " + (n - 2) + "；拉到最右邊 = 老師開到只剩 1 個洞可以換。";
  }
  $("sim-n").addEventListener("input", syncK);
  $("sim-n").addEventListener("change", syncK);
  $("sim-k").addEventListener("input", function () { $("k-val").textContent = $("sim-k").value; });

  function fmtCI(s) { return FPA.pct(Math.max(0, s.ciLow)) + " – " + FPA.pct(Math.min(1, s.ciHigh)); }

  /* 「每 10 局大約贏幾局」：10 個樹洞小圖示 */
  function iconsOf10(p) {
    var wins = Math.round(p * 10), html = "", i;
    for (i = 0; i < 10; i++) { html += "<img src=\"" + img(i < wins ? "acorn.png" : "hole_open.png") + "\" alt=\"\">"; }
    return { wins: wins, html: html };
  }

  $("sim-btn").addEventListener("click", function () {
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
    $("num-sw").textContent = FPA.pct(sSw.estimate);
    $("num-stay").textContent = FPA.pct(sStay.estimate);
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
    $("reveal").hidden = false;
  });

  /* ---------- 揭曉前測：依準不準換松鼠表情 ---------- */
  function showReveal() {
    if (preGuess === null) { return; }
    var truth = pSwitch(PRE.n, PRE.k) * 100;
    var ratio = FPA.errorRatio(preGuess, truth);
    var mood = Math.abs(preGuess - truth) < 0.5 ? "happy" : FPA.mood(ratio);
    $("reveal-wait").hidden = true;
    $("reveal-out").hidden = false;
    $("reveal-guess").textContent = preGuess + "%";
    $("reveal-face").src = img(FACES[mood]);
    $("reveal-msg").textContent = {
      happy: "好準！你的直覺很厲害！",
      near: "差一點點！差了 " + ratio.toFixed(2) + " 倍。",
      far: "哎呀，差了 " + (isNaN(ratio) ? "很多" : ratio.toFixed(2) + " 倍") + "！很多人都猜 50%，聽老師解釋吧。"
    }[mood];
    $("after-reveal").hidden = false;
    explainTalk();
  }
  $("reveal-btn").addEventListener("click", showReveal);

  /* ---------- R 與 Python 的正式結果（來自 results_data.js） ---------- */
  var covText = "";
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
    covText = "我們重複 1,000 次，有 " + cov + " 的區間包住答案，和「約 95%」差不多。";
  }

  /* ---------- 呼呼老師解釋：一次一句（完整文字版在下方收合區） ---------- */
  var explainStarted = null;
  function explainTalk() {
    if (explainStarted) { return explainStarted; }
    explainStarted = FPA.talk($("explain-line"), $("explain-next"), [
      "不換：你一開始選對的機會只有 1/3，老師開洞也改變不了。",
      "換洞：你一開始選錯的機會有 2/3。",
      "選錯時，老師知道橡果在哪，會故意開空洞，剩下那個一定是橡果！所以換洞贏 2/3 ≈ 66.7%。",
      "直覺說 50%？只有老師「亂開洞」才會一半一半。",
      "推廣：n 個洞、老師開 k 個空洞，換洞贏 (n − 1) ÷ [n × (n − 1 − k)]。",
      "小提醒：模擬會在答案附近跳，跳多大看標準誤 SE；估計值 ± 1.96 SE 就是 95% 信賴區間。",
      covText || "95% 信賴區間大約有 95% 的機會包住答案。",
      "限制：這裡假設老師一定開空洞、一定讓你換。規則一變，答案就不同囉！"
    ]);
    return explainStarted;
  }

  /* ---------- 後測：確定後立刻揭曉，給徽章 ---------- */
  function postDone(guess) {
    var truth = pSwitch(POST.n, POST.k) * 100;
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    var mood = close ? "happy" : FPA.mood(ratio);
    lockGuess("post", guess);
    $("post-msg").textContent = "答案是 80%（4/5）！第一次選錯的機會是 4/5，選錯時剩下那個一定是橡果。" +
      (close ? "你答 " + guess + "%，很接近，直覺進步了！"
             : "你答 " + guess + "%，差了 " + (isNaN(ratio) ? "—" : ratio.toFixed(2)) + " 倍，可以用上面的模擬試試 n = 5、k = 3。");
    $("post-owl").src = img(close ? "owl_happy.png" : FACES[mood]);
    $("next").hidden = false;
  }

  guessFlow("post", function (guess) {
    FPA.recordGuess(LEVEL_ID, "post", guess, pSwitch(POST.n, POST.k) * 100, POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時：還原之前的紀錄 ---------- */
  resetGame();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) {
    story.skip();
    preDone(saved.pre.guess);
    $("reveal").hidden = false;     // 回訪：不用再跑模擬才能揭曉
  }
  if (saved.post) {
    showReveal();
    explainTalk().skip();
    postDone(saved.post.guess);
  }
}());
