/* level3_coupon.js：第 3 關「小熊集蜂蜜貼紙」的互動
   流程：前測 → 親手買蜂蜜 → 網頁即時模擬 → R 與 Python 對照 → 解釋 → 後測
   不連網；猜測只用 progress.js 存在本機瀏覽器。 */
"use strict";

(function () {
  var LEVEL_ID = "level3";
  var PRE = { n: 6 };      // 前測：6 種貼紙（答案 14.7 罐）
  var POST = { n: 10 };    // 後測：10 種貼紙（答案 7381/252 ≈ 29.29 罐）
  var PLAY_N = 6;

  function $(id) { return document.getElementById(id); }

  /* ---------- 理論值：n × H_n（和 R、Python 同一個答案） ---------- */
  function expectedJars(n) {
    var h = 0;
    for (var i = 1; i <= n; i++) { h += 1 / i; }
    return n * h;
  }

  function randInt(m) { return Math.floor(Math.random() * m); }

  /* 集滿一次，回傳買了幾罐 */
  function collectOnce(n) {
    var got = {}, kinds = 0, jars = 0;
    while (kinds < n) {
      var s = randInt(n);
      jars++;
      if (!got[s]) { got[s] = true; kinds++; }
    }
    return jars;
  }

  function median(values) {
    var v = values.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  /* 讀「罐數」猜測：可以有小數，1–1000 */
  function readJars(text) { return FPA.readNumber(FPA.cleanText(text), 1, 1000); }

  /* ---------- 前測 ---------- */
  function preDone(guess) {
    var truth = expectedJars(PRE.n);
    $("pre-input").value = guess;
    $("pre-input").disabled = true;
    $("pre-btn").disabled = true;
    $("pre-msg").textContent = "呼呼老師：已記下你的猜測 " + guess + " 罐。答案先保密，我們先陪蜜蜜買買看！";
    var ratio = FPA.errorRatio(guess, truth);
    $("explain-pre").textContent = "你一開始猜 " + guess + " 罐，正確答案是平均 14.7 罐。" +
      (ratio <= 1.0001 ? "你猜中了，好厲害！" :
       "誤差倍數是 " + ratio.toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = readJars($("pre-input").value);
    if (guess === null) {
      $("pre-msg").textContent = "呼呼老師：請輸入 1 到 1000 之間的數字（例如 8 或 9.5）。";
      $("pre-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, expectedJars(PRE.n), PRE);
    preDone(guess);
  });

  /* ---------- 陪蜜蜜買蜂蜜（6 種貼紙） ---------- */
  var album = null;
  var tally = [];

  function setSticker(i, got) {
    var img = $("sticker" + (i + 1));
    img.className = got ? "sticker-got" : "sticker-missing";
    img.alt = "貼紙 " + (i + 1) + (got ? "（已拿到）" : "（還沒拿到）");
  }

  function resetAlbum() {
    album = { got: [], kinds: 0, jars: 0, done: false };
    for (var i = 0; i < PLAY_N; i++) { album.got.push(false); setSticker(i, false); }
    $("play-bear").src = "assets/img/bear.png";
    $("play-msg").textContent = "收集冊是空的，按「買一罐」開始！";
    $("buy-btn").disabled = false;
    $("until-btn").disabled = false;
  }

  function buy() {
    if (album.done) { return; }
    var s = randInt(PLAY_N);
    album.jars++;
    var isNew = !album.got[s];
    if (isNew) { album.got[s] = true; album.kinds++; setSticker(s, true); }
    if (album.kinds === PLAY_N) {
      album.done = true;
      tally.push(album.jars);
      $("play-bear").src = "assets/img/bear_happy.png";
      $("play-msg").textContent = "集滿了！這次一共買了 " + album.jars + " 罐蜂蜜。";
      $("buy-btn").disabled = true;
      $("until-btn").disabled = true;
      var sum = 0;
      for (var i = 0; i < tally.length; i++) { sum += tally[i]; }
      $("play-tally").textContent = "你已經集滿 " + tally.length + " 次，分別買了 " +
        tally.join("、") + " 罐（平均 " + (sum / tally.length).toFixed(1) + " 罐）。";
    } else {
      $("play-bear").src = isNew ? "assets/img/bear_happy.png" : "assets/img/bear_surprised.png";
      $("play-msg").textContent = "第 " + album.jars + " 罐：貼紙 " + (s + 1) +
        (isNew ? "，是新的！" : "，重複了……") + "目前有 " + album.kinds + " / " + PLAY_N + " 種。";
    }
  }

  $("buy-btn").addEventListener("click", buy);
  $("until-btn").addEventListener("click", function () {
    var guard = 0;
    while (!album.done && guard < 1000) { buy(); guard++; }
  });
  $("reset-btn").addEventListener("click", resetAlbum);

  /* ---------- 網頁即時模擬 ---------- */
  $("sim-btn").addEventListener("click", function () {
    var n = FPA.readInt($("sim-n").value, 1, 50);
    if (n === null) {
      $("sim-msg").textContent = "呼呼老師：貼紙種類要是 1 到 50 的整數。";
      return;
    }
    var runs = FPA.readInt($("sim-runs").value, 100, 20000);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：收集次數請填 100 到 20000 的整數，次數太多手機會跑很久。";
      return;
    }
    var values = [];
    for (var i = 0; i < runs; i++) { values.push(collectOnce(n)); }
    var s = FPA.summarize(values, "mean");
    var t = expectedJars(n);
    $("sim-out").hidden = false;
    FPA.drawConvergence($("sim-canvas"), values, t, "平均罐數");
    $("sim-caption").textContent = "表 3-1　網頁即時模擬結果（n = " + n + "、N = " + runs + "，單位：罐）";
    $("sim-rows").innerHTML = "<tr><th scope=\"row\">平均罐數</th><td>" + s.estimate.toFixed(2) +
      "</td><td>" + s.se.toFixed(3) + "</td><td>" + s.ciLow.toFixed(2) + " – " + s.ciHigh.toFixed(2) +
      "</td><td>" + t.toFixed(2) + "</td></tr>";
    var note = n === 1 ? "只有 1 種貼紙，每次都是第 1 罐就集滿。" :
      "中位數是 " + median(values) + " 罐：一半的收集在這個罐數內完成，比平均少，因為分布右邊有長尾巴。";
    $("sim-msg").textContent = "呼呼老師：電腦集滿了 " + runs + " 次，平均買了 " + s.estimate.toFixed(2) +
      " 罐（理論值 " + t.toFixed(2) + " 罐）。" + note;
  });

  /* ---------- R 與 Python 的正式結果（來自 results_data.js） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["3"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"5\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>n = " + row.n + "</td><td>" + row.estimate.toFixed(2) +
        "</td><td>" + row.ci_low.toFixed(2) + " – " + row.ci_high.toFixed(2) + "</td><td>" +
        FPA.fracText(row.python_fraction, row.theory, 2) + "</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 3-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 後測 ---------- */
  function postDone(guess) {
    var truth = expectedJars(POST.n);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    $("post-input").value = guess;
    $("post-input").disabled = true;
    $("post-btn").disabled = true;
    $("post-msg").textContent = "呼呼老師：正確答案是平均約 " + truth.toFixed(2) +
      " 罐（10 × (1 + 1/2 + … + 1/10)）。種類從 6 變 10，罐數卻從 14.7 變成快 2 倍！" +
      (close ? "你的答案 " + guess + " 罐很接近，直覺進步了！"
             : "你的答案是 " + guess + " 罐，誤差倍數 " + ratio.toFixed(2) + " 倍。");
    $("post-owl").src = close ? "assets/img/owl_happy.png" : "assets/img/owl_teacher.png";
    $("next").hidden = false;
  }

  $("post-btn").addEventListener("click", function () {
    var guess = readJars($("post-input").value);
    if (guess === null) {
      $("post-msg").textContent = "呼呼老師：請輸入 1 到 1000 之間的數字。";
      $("post-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, expectedJars(POST.n), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetAlbum();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) { preDone(saved.pre.guess); }
  if (saved.post) { postDone(saved.post.guess); }
}());
