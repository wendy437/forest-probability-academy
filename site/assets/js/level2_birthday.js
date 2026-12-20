/* level2_birthday.js：第 2 關「森林生日派對」的互動
   流程：前測 → 親手辦派對 → 網頁即時模擬 → R 與 Python 對照 → 解釋 → 後測
   不連網；猜測只用 progress.js 存在本機瀏覽器。 */
"use strict";

(function () {
  var LEVEL_ID = "level2";
  var PRE = { d: 365 };            // 前測：一年 365 天，幾隻過半（答案 23）
  var POST = { d: 100 };           // 後測：一年 100 天（答案 13）
  var GUESTS = ["兔子", "刺蝟", "青蛙", "松鼠", "小熊", "狐狸", "鹿", "貓頭鷹", "烏龜", "浣熊"];
  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function $(id) { return document.getElementById(id); }

  /* ---------- 理論值（和 Python forest_prob/birthday.py 同一個公式） ---------- */
  function pShared(k, d) {
    if (k > d) { return 1; }
    var allDifferent = 1;
    for (var i = 0; i < k; i++) { allDifferent *= (d - i) / d; }
    return 1 - allDifferent;
  }
  function kStar(d) {
    var k = 0;
    while (pShared(k, d) < 0.5) { k++; }
    return k;
  }

  function randInt(m) { return Math.floor(Math.random() * m); }

  /* 一年中的第 n 天（0 起算）→「m 月 d 日」（不算閏年） */
  function dayName(n) {
    var m = 0;
    while (n >= MONTH_DAYS[m]) { n -= MONTH_DAYS[m]; m++; }
    return (m + 1) + " 月 " + (n + 1) + " 日";
  }

  /* 辦一場派對：k 隻動物有沒有人同一天生日 */
  function partyOnce(k, d) {
    if (k > d) { return 1; }
    var seen = {};
    for (var i = 0; i < k; i++) {
      var b = randInt(d);
      if (seen[b]) { return 1; }
      seen[b] = true;
    }
    return 0;
  }

  /* ---------- 前測 ---------- */
  function preDone(guess) {
    var truth = kStar(PRE.d);
    $("pre-input").value = guess;
    $("pre-input").disabled = true;
    $("pre-btn").disabled = true;
    $("pre-msg").textContent = "呼呼老師：已記下你的猜測 " + guess + " 隻。答案先保密，我們先辦幾場派對看看！";
    $("explain-pre").textContent = "你一開始猜 " + guess + " 隻，正確答案是 " + truth + " 隻。" +
      (guess === truth ? "你猜中了，好厲害！" :
       "誤差倍數是 " + FPA.errorRatio(guess, truth).toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = FPA.readInt($("pre-input").value, 1, 1000);
    if (guess === null) {
      $("pre-msg").textContent = "呼呼老師：請輸入 1 到 1000 之間的整數（例如 100）。";
      $("pre-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, kStar(PRE.d), PRE);
    preDone(guess);
  });

  /* ---------- 親手辦一場派對（365 天） ---------- */
  var party = null;
  var tally = [];          // 每場派對撞生日時是第幾隻

  function resetParty() {
    party = { days: {}, count: 0, done: false };
    $("guest-list").innerHTML = "";
    $("play-msg").textContent = "派對開始！按「邀請一隻動物」。";
    $("invite-btn").disabled = false;
    $("until-btn").disabled = false;
  }

  function invite() {
    if (party.done) { return; }
    var b = randInt(365);
    party.count++;
    var name = GUESTS[(party.count - 1) % GUESTS.length] + " " + party.count + " 號";
    var li = "<li" + (party.days[b] ? " class=\"clash\"" : "") + ">" + name + "：" + dayName(b) +
      (party.days[b] ? "（和 " + party.days[b] + " 同一天！）" : "") + "</li>";
    $("guest-list").innerHTML += li;
    if (party.days[b]) {
      party.done = true;
      tally.push(party.count);
      $("play-msg").textContent = "撞生日了！第 " + party.count + " 隻動物來的時候，就有兩隻同一天生日。";
      $("invite-btn").disabled = true;
      $("until-btn").disabled = true;
      var sum = 0;
      for (var i = 0; i < tally.length; i++) { sum += tally[i]; }
      $("play-tally").textContent = "你已經辦了 " + tally.length + " 場派對，撞生日時分別是第 " +
        tally.join("、") + " 隻（平均 " + (sum / tally.length).toFixed(1) + " 隻）。";
    } else {
      party.days[b] = name;
      $("play-msg").textContent = "目前來了 " + party.count + " 隻動物，還沒有人同一天生日。";
    }
  }

  $("invite-btn").addEventListener("click", invite);
  $("until-btn").addEventListener("click", function () {
    var guard = 0;
    while (!party.done && guard < 400) { invite(); guard++; }
  });
  $("reset-btn").addEventListener("click", resetParty);

  /* ---------- 網頁即時模擬 ---------- */
  function fmtCI(s) { return FPA.pct(Math.max(0, s.ciLow)) + " – " + FPA.pct(Math.min(1, s.ciHigh)); }

  $("sim-btn").addEventListener("click", function () {
    var d = FPA.readInt($("sim-d").value, 1, 1000);
    if (d === null) {
      $("sim-msg").textContent = "呼呼老師：一年天數要是 1 到 1000 的整數。";
      return;
    }
    var k = FPA.readInt($("sim-k").value, 0, 2000);
    if (k === null) {
      $("sim-msg").textContent = "呼呼老師：動物隻數要是 0 到 2000 的整數。";
      return;
    }
    var runs = FPA.readInt($("sim-runs").value, 100, 50000);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：派對場數請填 100 到 50000 的整數，次數太多手機會跑很久。";
      return;
    }
    var values = [];
    for (var i = 0; i < runs; i++) { values.push(partyOnce(k, d)); }
    var s = FPA.summarize(values, "proportion");
    var t = pShared(k, d);
    $("sim-out").hidden = false;
    FPA.drawConvergence($("sim-canvas"), values, t, "有人同一天生日的比例");
    $("sim-caption").textContent = "表 2-1　網頁即時模擬結果（d = " + d + "、k = " + k + "、N = " + runs + "）";
    $("sim-rows").innerHTML = "<tr><th scope=\"row\">有人同一天生日</th><td>" + FPA.pct(s.estimate) +
      "</td><td>" + FPA.pct(s.se, 2) + "</td><td>" + fmtCI(s) + "</td><td>" + FPA.pct(t) + "</td></tr>";
    var note = "";
    if (k <= 1) { note = "只有 " + k + " 隻動物，不可能撞生日，機率一定是 0。"; }
    else if (k > d) { note = "動物比天數還多，一定會撞生日（鴿籠原理），機率一定是 1。"; }
    $("sim-msg").textContent = "呼呼老師：電腦辦了 " + runs + " 場派對，有 " + FPA.pct(s.estimate) +
      " 出現撞生日。一年 " + d + " 天時，要 " + kStar(d) + " 隻動物機率才會過半。" + note;
  });

  /* ---------- R 與 Python 的正式結果（來自 results_data.js） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["2"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"5\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>d = " + row.d + "、k = " + row.k + "</td><td>" + FPA.pct(row.estimate, 2) +
        "</td><td>" + FPA.pct(row.ci_low, 2) + " – " + FPA.pct(row.ci_high, 2) + "</td><td>" +
        FPA.fracText(row.python_fraction, row.theory) + "</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 2-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 後測 ---------- */
  function postDone(guess) {
    var truth = kStar(POST.d);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    $("post-input").value = guess;
    $("post-input").disabled = true;
    $("post-btn").disabled = true;
    $("post-msg").textContent = "呼呼老師：正確答案是 " + truth + " 隻（機率約 " + FPA.pct(pShared(truth, POST.d)) +
      "；12 隻時約 " + FPA.pct(pShared(truth - 1, POST.d)) + "）。13 隻可以湊出 78 對，配對一多就容易撞。" +
      (close ? "你的答案 " + guess + " 隻很接近，直覺進步了！"
             : "你的答案是 " + guess + " 隻，誤差倍數 " + ratio.toFixed(2) + " 倍。");
    $("post-owl").src = close ? "assets/img/owl_happy.png" : "assets/img/owl_teacher.png";
    $("next").hidden = false;
  }

  $("post-btn").addEventListener("click", function () {
    var guess = FPA.readInt($("post-input").value, 1, 1000);
    if (guess === null) {
      $("post-msg").textContent = "呼呼老師：請輸入 1 到 1000 之間的整數。";
      $("post-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, kStar(POST.d), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetParty();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) { preDone(saved.pre.guess); }
  if (saved.post) { postDone(saved.post.guess); }
}());
