/* level1_monty.js：第 1 關「三個樹洞」的互動
   流程：前測 → 親手玩一局 → 網頁即時模擬 → R 與 Python 對照 → 解釋 → 後測
   不連網；猜測只用 progress.js 存在本機瀏覽器。 */
"use strict";

(function () {
  var LEVEL_ID = "level1";
  var PRE = { n: 3, k: 1 };          // 前測：經典版
  var POST = { n: 5, k: 3 };         // 後測：五洞開三個
  var LIMITS = { nMin: 3, nMax: 20, runsMin: 100, runsMax: 50000 };

  function $(id) { return document.getElementById(id); }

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

  /* ---------- 前測 ---------- */
  function showAfterPre() {
    $("after-pre").hidden = false;
  }

  function preDone(guess) {
    var truth = pSwitch(PRE.n, PRE.k) * 100;
    $("pre-input").value = guess;
    $("pre-input").disabled = true;
    $("pre-btn").disabled = true;
    $("pre-msg").textContent = "呼呼老師：已記下你的猜測 " + guess + "%。答案先保密，我們先親手玩、再讓電腦玩很多次，最後對答案！";
    $("explain-pre").textContent = "你一開始猜換洞贏 " + guess + "%，正確答案是 66.7%（2/3）。" +
      (Math.abs(guess - truth) < 0.5 ? "你猜中了，好厲害！" :
       "誤差倍數是 " + FPA.errorRatio(guess, truth).toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    showAfterPre();
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = FPA.readNumber(cleanText($("pre-input").value), 0, 100);
    if (guess === null) {
      $("pre-msg").textContent = "呼呼老師：請輸入 0 到 100 之間的數字（例如 50），不用打 % 也可以。";
      $("pre-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, pSwitch(PRE.n, PRE.k) * 100, PRE);
    preDone(guess);
  });

  /* ---------- 親手玩一局（3 個洞） ---------- */
  var game = null;
  var tally = { stay: 0, stayWin: 0, sw: 0, swWin: 0 };
  var holeButtons = Array.prototype.slice.call(document.querySelectorAll(".hole"));

  function resetGame() {
    game = { acorn: randInt(3), choice: null, opened: null, done: false };
    holeButtons.forEach(function (b, i) {
      b.disabled = false;
      b.className = "hole";
      b.textContent = "樹洞 " + (i + 1);
    });
    $("play-msg").textContent = "選一個你覺得藏著橡果的樹洞。";
    $("play-squirrel").src = "assets/img/squirrel.png";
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
    holeButtons.forEach(function (b, i) {
      b.disabled = true;
      b.textContent = "樹洞 " + (i + 1) + (i === game.acorn ? "：橡果！" : "：空的");
      if (i === game.acorn) { b.className = "hole hole-acorn"; }
      if (i === finalHole) { b.className += " hole-final"; }
    });
    $("play-msg").textContent = (didSwitch ? "你換到了樹洞 " : "你留在樹洞 ") + (finalHole + 1) +
      (win ? "，找到橡果了！" : "，可惜是空的。");
    $("play-squirrel").src = win ? "assets/img/squirrel_happy.png" : "assets/img/squirrel_sad.png";
    $("play-choice").hidden = true;
    $("again-btn").hidden = false;
    $("play-tally").textContent = "你的紀錄：換洞 " + tally.sw + " 次、贏 " + tally.swWin +
      " 次；不換 " + tally.stay + " 次、贏 " + tally.stayWin + " 次。玩幾局很難看出規律，下一步讓電腦玩一萬局。";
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
      $("play-msg").textContent = "呼呼老師打開了樹洞 " + (game.opened + 1) + "，裡面是空的。你要換洞嗎？";
      $("play-choice").hidden = false;
    });
  });
  $("stay-btn").addEventListener("click", function () { finishGame(false); });
  $("switch-btn").addEventListener("click", function () { finishGame(true); });
  $("again-btn").addEventListener("click", resetGame);

  /* ---------- 網頁即時模擬 ---------- */
  function syncK() {
    var n = readInt($("sim-n").value, LIMITS.nMin, LIMITS.nMax);
    if (n === null) { return; }
    $("sim-k").max = n - 2;
    $("sim-k").value = n - 2;
    $("k-hint").textContent = "k 可以是 1 到 " + (n - 2) + "；預設 " + (n - 2) + "，也就是老師開到只剩 1 個洞可以換。";
  }
  $("sim-n").addEventListener("change", syncK);

  function fmtCI(s) { return FPA.pct(Math.max(0, s.ciLow)) + " – " + FPA.pct(Math.min(1, s.ciHigh)); }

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
      $("sim-msg").textContent = "呼呼老師：模擬次數請填 100 到 50000 的整數，次數太多手機會跑很久。";
      return;
    }
    var stay = [], sw = [], i, r;
    for (i = 0; i < runs; i++) { r = playOnce(n, k); stay.push(r.stay); sw.push(r.sw); }
    var sStay = FPA.summarize(stay, "proportion");
    var sSw = FPA.summarize(sw, "proportion");
    var tStay = pStay(n), tSw = pSwitch(n, k);
    $("sim-out").hidden = false;
    FPA.drawConvergence($("sim-canvas"), sw, tSw, "換洞贏的比例");
    $("sim-caption").textContent = "表 1-1　網頁即時模擬結果（n = " + n + "、k = " + k + "、N = " + runs + "）";
    var rows = [["不換", sStay, tStay], ["換洞", sSw, tSw]];
    $("sim-rows").innerHTML = rows.map(function (row) {
      return "<tr><th scope=\"row\">" + row[0] + "</th><td>" + FPA.pct(row[1].estimate) + "</td><td>" +
        FPA.pct(row[1].se, 2) + "</td><td>" + fmtCI(row[1]) + "</td><td>" + FPA.pct(row[2]) + "</td></tr>";
    }).join("");
    $("sim-msg").textContent = "呼呼老師：電腦玩了 " + runs + " 局，換洞贏了 " + FPA.pct(sSw.estimate) +
      "，不換贏了 " + FPA.pct(sStay.estimate) + "。" + (tSw > tStay ? "換洞明顯比較划算！" : "");
  });

  /* ---------- R 與 Python 的正式結果（來自 results_data.js） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["1"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"6\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      return;
    }
    var names = { stay: "不換", "switch": "換洞" };
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>n = " + row.n + "、k = " + row.k + "</td><td>" + names[row.scenario] + "</td><td>" +
        FPA.pct(row.estimate, 2) + "</td><td>" + FPA.pct(row.ci_low, 2) + " – " + FPA.pct(row.ci_high, 2) +
        "</td><td>" + row.python_fraction + "（" + FPA.pct(row.theory, 2) + "）</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 1-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值 2/3（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov +
      " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 後測 ---------- */
  function postDone(guess) {
    var truth = pSwitch(POST.n, POST.k) * 100;
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    $("post-input").value = guess;
    $("post-input").disabled = true;
    $("post-btn").disabled = true;
    $("post-msg").textContent = "呼呼老師：正確答案是 80%（4/5）。第一次選錯的機率是 4/5，選錯時老師把其他空洞都打開，剩下那個一定是橡果。" +
      (close ? "你的答案 " + guess + "% 很接近，直覺進步了！"
             : "你的答案是 " + guess + "%，誤差倍數 " + (isNaN(ratio) ? "—" : ratio.toFixed(2)) + " 倍，可以回頭用上面的模擬試試 n = 5、k = 3。");
    $("post-owl").src = close ? "assets/img/owl_happy.png" : "assets/img/owl_teacher.png";
    $("next").hidden = false;
  }

  $("post-btn").addEventListener("click", function () {
    var guess = FPA.readNumber(cleanText($("post-input").value), 0, 100);
    if (guess === null) {
      $("post-msg").textContent = "呼呼老師：請輸入 0 到 100 之間的數字。";
      $("post-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, pSwitch(POST.n, POST.k) * 100, POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時：還原之前的紀錄 ---------- */
  resetGame();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) { preDone(saved.pre.guess); }
  if (saved.post) { postDone(saved.post.guess); }
}());
