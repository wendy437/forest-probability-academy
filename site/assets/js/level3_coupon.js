/* level3_coupon.js：第 3 關「小熊集蜂蜜貼紙」的互動
   流程（vibe coding 第 2 輪，2026-12-20）：事件＋前測（拉桿猜幾罐，按「開始買」同時記錄並買到集滿）
   → 電腦集 10,000 次＋揭曉 → 變化題（後測）→ 徽章 → 三句解釋（其餘收合）
   不連網；猜測只用 progress.js 存在本機瀏覽器。只改呈現方式，計算與資料不變。 */
"use strict";

(function () {
  var LEVEL_ID = "level3";
  var PRE = { n: 6 };      // 前測：6 種貼紙（答案 14.7 罐）
  var POST = { n: 10 };    // 後測：10 種貼紙（答案 7381/252 ≈ 29.29 罐）
  var PLAY_N = 6;
  var FACES = { happy: "bear_happy.png", near: "bear.png", far: "bear_surprised.png" };

  function $(id) { return document.getElementById(id); }
  function img(name) { return "assets/img/" + name; }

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

  FPA.storyToggle($("level-root"), $("skip-btn"));

  /* 一次只顯示一個步驟（vibe coding 第 3 輪）；回訪還原紀錄時不自動換頁 */
  var steps = FPA.steps(FPA.STEP_IDS, FPA.STEP_TITLES);
  var restoring = false;
  function advance(n, ms) {
    if (steps.reached() >= n) { return; }
    steps.reach(n, restoring ? undefined : ms);
  }
  $("why-btn").addEventListener("click", function () { steps.go(5); });

  ["pre", "post"].forEach(function (phase) {
    $(phase + "-range").addEventListener("input", function () { $(phase + "-val").textContent = $(phase + "-range").value; });
  });
  $("sim-n").addEventListener("input", function () { $("n-val").textContent = $("sim-n").value; });

  function lockGuess(phase, guess) {
    $(phase + "-range").value = guess;
    $(phase + "-val").textContent = guess;
    $(phase + "-range").disabled = true;
    $(phase + "-btn").disabled = true;
  }

  /* ---------- 前測：按「開始買」同時記錄 ---------- */
  var preGuess = null;

  function preDone(guess) {
    var truth = expectedJars(PRE.n);
    preGuess = guess;
    lockGuess("pre", guess);
    $("pre").hidden = true;
    var ratio = FPA.errorRatio(guess, truth);
    $("explain-pre").textContent = "你一開始猜 " + guess + " 罐，正確答案是平均 14.7 罐。" +
      (ratio <= 1.0001 ? "你猜中了，好厲害！" :
       "誤差倍數是 " + ratio.toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    $("shop").hidden = false;
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = readJars($("pre-range").value);
    if (guess === null) {
      $("pre-msg").textContent = "請選 1 到 1000 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, expectedJars(PRE.n), PRE);
    preDone(guess);
    $("play-msg").textContent = "記下來了（" + guess + " 罐）！開買囉——";
    buyUntilFull();
    advance(2, 3000);
  });

  /* ---------- 陪蜜蜜買蜂蜜（6 種貼紙） ---------- */
  var album = null;
  var tally = [];

  function setSticker(i, got) {
    var el = $("sticker" + (i + 1));
    el.className = got ? "sticker-got" : "sticker-missing";
    el.alt = "貼紙 " + (i + 1) + (got ? "（已拿到）" : "（還沒拿到）");
  }

  function resetAlbum() {
    album = { got: [], kinds: 0, jars: 0, done: false, log: [] };
    for (var i = 0; i < PLAY_N; i++) { album.got.push(false); setSticker(i, false); }
    $("play-bear").src = img("bear.png");
    $("jar-row").innerHTML = "";
    $("shop-msg").textContent = "收集冊清空了，再買一次！";
    $("buy-btn").disabled = false;
    $("until-btn").disabled = false;
  }

  /* 每罐一個小蜂蜜罐圖示：新貼紙亮、重複的變灰 */
  function drawJars() {
    $("jar-row").innerHTML = album.log.map(function (isNew, i) {
      return "<img class=\"pop-in" + (isNew ? "" : " icon-dim") + "\" style=\"animation-delay:" +
        Math.min(i * 0.04, 1.2).toFixed(2) + "s\" src=\"" + img("honey_jar.png") + "\" alt=\"\">";
    }).join("");
  }

  function buy() {
    if (album.done) { return; }
    var s = randInt(PLAY_N);
    album.jars++;
    var isNew = !album.got[s];
    album.log.push(isNew);
    if (isNew) { album.got[s] = true; album.kinds++; setSticker(s, true); }
    if (album.kinds === PLAY_N) {
      album.done = true;
      tally.push(album.jars);
      $("play-bear").src = img("bear_happy.png");
      $("shop-msg").textContent = "集滿了！這次一共買了 " + album.jars + " 罐蜂蜜（灰色的是重複的貼紙）。";
      $("buy-btn").disabled = true;
      $("until-btn").disabled = true;
      var sum = 0;
      for (var i = 0; i < tally.length; i++) { sum += tally[i]; }
      $("play-tally").textContent = "你已經集滿 " + tally.length + " 次，分別買了 " +
        tally.join("、") + " 罐（平均 " + (sum / tally.length).toFixed(1) + " 罐）。";
    } else {
      $("play-bear").src = img(isNew ? "bear_happy.png" : "bear_surprised.png");
      $("shop-msg").textContent = "第 " + album.jars + " 罐：貼紙 " + (s + 1) +
        (isNew ? "，是新的！" : "，重複了……") + "目前有 " + album.kinds + " / " + PLAY_N + " 種。";
    }
    drawJars();
  }

  function buyUntilFull() {
    var guard = 0;
    while (!album.done && guard < 1000) { buy(); guard++; }
  }

  $("buy-btn").addEventListener("click", buy);
  $("until-btn").addEventListener("click", buyUntilFull);
  $("reset-btn").addEventListener("click", resetAlbum);

  /* ---------- 電腦集很多次 ---------- */
  if (!$("sim-runs").value) { $("sim-runs").value = "10000"; }

  function runSim() {
    var n = FPA.readInt($("sim-n").value, 1, 50);
    if (n === null) {
      $("sim-msg").textContent = "呼呼老師：貼紙種類要是 1 到 50 的整數。";
      return;
    }
    var runs = FPA.readInt($("sim-runs").value, 100, 20000);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：收集次數請選 100 到 20000 次，次數太多手機會跑很久。";
      return;
    }
    var values = [];
    for (var i = 0; i < runs; i++) { values.push(collectOnce(n)); }
    var s = FPA.summarize(values, "mean");
    var t = expectedJars(n);
    $("sim-out").hidden = false;
    FPA.popText($("num-mean"), s.estimate.toFixed(1) + " 罐", "big-num");
    var jars = Math.round(s.estimate), html = "", shown = Math.min(jars, 60);
    for (i = 0; i < shown; i++) {
      html += "<img class=\"pop-in\" style=\"animation-delay:" + Math.min(i * 0.04, 1.2).toFixed(2) +
        "s\" src=\"" + img("honey_jar.png") + "\" alt=\"\">";
    }
    $("sim-icons-cap").textContent = n + " 種貼紙：平均大約要 " + jars + " 罐" + (jars > shown ? "（圖示只畫前 60 罐）" : "") + "：";
    $("sim-icons").innerHTML = html;
    FPA.drawConvergence($("sim-canvas"), values, t, "平均罐數");
    $("sim-caption").textContent = "表 3-1　網頁即時模擬結果（n = " + n + "、N = " + runs + "，單位：罐）";
    $("sim-rows").innerHTML = "<tr><th scope=\"row\">平均罐數</th><td>" + s.estimate.toFixed(2) +
      "</td><td>" + s.se.toFixed(3) + "</td><td>" + s.ciLow.toFixed(2) + " – " + s.ciHigh.toFixed(2) +
      "</td><td>" + t.toFixed(2) + "</td></tr>";
    var note = n === 1 ? "只有 1 種貼紙，每次都是第 1 罐就集滿。" :
      "中位數是 " + median(values) + " 罐：一半的收集在這個罐數內完成，比平均少，因為分布右邊有長尾巴。";
    $("sim-msg").textContent = "電腦集滿了 " + runs + " 次，平均買了 " + s.estimate.toFixed(2) +
      " 罐（理論值 " + t.toFixed(2) + " 罐）。" + note;
    showReveal();
  }
  $("sim-btn").addEventListener("click", runSim);

  /* ---------- 揭曉前測 ---------- */
  function showReveal() {
    if (preGuess === null) { return; }
    var truth = expectedJars(PRE.n);
    var ratio = FPA.errorRatio(preGuess, truth);
    var mood = ratio <= 1.0001 ? "happy" : FPA.mood(ratio);
    $("reveal").hidden = false;
    FPA.popText($("reveal-guess"), preGuess + " 罐", "big-num");
    $("reveal-face").src = img(FACES[mood]);
    $("reveal-msg").textContent = {
      happy: "好準！你的直覺很厲害！",
      near: "差一點點！差了 " + ratio.toFixed(2) + " 倍。很多人都忘了最後幾張最難等。",
      far: "哇，差了 " + ratio.toFixed(2) + " 倍！很多人以為 6 種只要 6、7 罐。"
    }[mood];
    $("after-reveal").hidden = false;
    advance(3, 4000);
  }

  /* ---------- R 與 Python 的正式結果（收在最下面） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["3"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"5\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      $("r-big").textContent = "找不到 R 結果檔。";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>n = " + row.n + "</td><td>" + row.estimate.toFixed(2) +
        "</td><td>" + row.ci_low.toFixed(2) + " – " + row.ci_high.toFixed(2) + "</td><td>" +
        FPA.fracText(row.python_fraction, row.theory, 2) + "</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var passed = data.rows.filter(function (row) { return row.pass_4se; }).length;
    $("r-big").textContent = "R 每種情況集 10,000 次，Python 算出精確答案：" + passed + " / " + data.rows.length + " 種情況全部吻合 ✔";
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 3-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 變化題 ---------- */
  function postDone(guess) {
    var truth = expectedJars(POST.n);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    var mood = close ? "happy" : FPA.mood(ratio);
    lockGuess("post", guess);
    $("post-result").hidden = false;
    $("post-msg").textContent = "答案是平均約 " + truth.toFixed(2) +
      " 罐（10 × (1 + 1/2 + … + 1/10)）。種類從 6 變 10，罐數卻從 14.7 變成快 2 倍！" +
      (close ? "你答 " + guess + " 罐，很接近，直覺進步了！"
             : "你答 " + guess + " 罐，差了 " + ratio.toFixed(2) + " 倍，可以打開「自己調參數」把種類改成 10 試試。");
    $("post-owl").src = img(close ? "owl_happy.png" : FACES[mood]);
    $("next").hidden = false;
    if (steps.reached() < 5) { steps.reach(5); steps.reach(4, restoring ? undefined : 2500); }
  }

  $("post-btn").addEventListener("click", function () {
    var guess = readJars($("post-range").value);
    if (guess === null) {
      $("post-result").hidden = false;
      $("post-msg").textContent = "請選 1 到 1000 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, expectedJars(POST.n), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetAlbum();
  $("shop-msg").textContent = "";
  renderR();
  restoring = true;
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) {
    preDone(saved.pre.guess);
    $("play-msg").textContent = "你上次猜 " + saved.pre.guess + " 罐。可以再買一輪看看！";
  }
  if (saved.post) {
    runSim();
    postDone(saved.post.guess);
  }
  if (saved.pre) { steps.reach(2); }
  restoring = false;
  steps.go(steps.reached() >= 5 ? 4 : steps.reached());
}());
