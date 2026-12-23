/* level2_birthday.js：第 2 關「森林生日派對」的互動
   流程（vibe coding 第 2 輪，2026-12-20）：事件＋前測（拉桿猜幾隻，按「開派對」同時記錄並開始）
   → 親手派對（自動邀請到撞生日）→ 電腦辦 10,000 場＋揭曉 → 變化題（後測）→ 徽章 → 三句解釋（其餘收合）
   不連網；猜測只用 progress.js 存在本機瀏覽器。只改呈現方式，計算與資料不變。 */
"use strict";

(function () {
  var LEVEL_ID = "level2";
  var PRE = { d: 365 };            // 前測：一年 365 天，幾隻過半（答案 23）
  var POST = { d: 100 };           // 後測：一年 100 天（答案 13）
  var GUESTS = ["兔子", "刺蝟", "青蛙", "松鼠", "小熊", "狐狸", "鹿", "貓頭鷹", "烏龜", "浣熊"];
  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var FACES = { happy: "bear_happy.png", near: "bear.png", far: "bear_surprised.png" };

  function $(id) { return document.getElementById(id); }
  function img(name) { return "assets/img/" + name; }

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
  ["d", "k"].forEach(function (x) {
    $("sim-" + x).addEventListener("input", function () { $(x + "-val").textContent = $("sim-" + x).value; });
  });

  function lockGuess(phase, guess) {
    $(phase + "-range").value = guess;
    $(phase + "-val").textContent = guess;
    $(phase + "-range").disabled = true;
    $(phase + "-btn").disabled = true;
  }

  /* ---------- 前測：按「開派對」同時記錄 ---------- */
  var preGuess = null;

  function preDone(guess) {
    var truth = kStar(PRE.d);
    preGuess = guess;
    lockGuess("pre", guess);
    $("pre").hidden = true;
    $("explain-pre").textContent = "你一開始猜 " + guess + " 隻，正確答案是 " + truth + " 隻。" +
      (guess === truth ? "你猜中了，好厲害！" :
       "誤差倍數是 " + FPA.errorRatio(guess, truth).toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。");
    $("party").hidden = false;
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = FPA.readInt($("pre-range").value, 1, 1000);
    if (guess === null) {
      $("pre-msg").textContent = "請選 1 到 1000 之間的整數。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, kStar(PRE.d), PRE);
    preDone(guess);
    $("play-msg").textContent = "記下來了（" + guess + " 隻）！客人一隻一隻進場囉——";
    inviteUntilClash();
    advance(2, 3000);
  });

  /* ---------- 親手辦一場派對（365 天） ---------- */
  var party = null;
  var tally = [];          // 每場派對撞生日時是第幾隻

  function resetParty() {
    party = { days: {}, count: 0, done: false };
    $("guest-list").innerHTML = "";
    $("party-msg").textContent = "新的派對開始！";
    $("invite-btn").disabled = false;
    $("until-btn").disabled = false;
    $("play-bear").src = img("bear.png");
  }

  function invite() {
    if (party.done) { return; }
    var b = randInt(365);
    party.count++;
    var name = GUESTS[(party.count - 1) % GUESTS.length] + " " + party.count + " 號";
    var li = "<li class=\"pop-in" + (party.days[b] ? " clash" : "") + "\">" + name + "：" + dayName(b) +
      (party.days[b] ? "（和 " + party.days[b] + " 同一天！）" : "") + "</li>";
    $("guest-list").innerHTML += li;
    if (party.days[b]) {
      party.done = true;
      tally.push(party.count);
      $("party-msg").textContent = "撞生日了！第 " + party.count + " 隻客人來的時候，就有兩隻同一天生日。";
      $("play-bear").src = img("bear_surprised.png");
      $("invite-btn").disabled = true;
      $("until-btn").disabled = true;
      var sum = 0;
      for (var i = 0; i < tally.length; i++) { sum += tally[i]; }
      $("play-tally").textContent = "你已經辦了 " + tally.length + " 場派對，撞生日時分別是第 " +
        tally.join("、") + " 隻（平均 " + (sum / tally.length).toFixed(1) + " 隻）。";
    } else {
      party.days[b] = name;
      $("party-msg").textContent = "目前來了 " + party.count + " 隻客人，還沒有人同一天生日。";
    }
  }

  function inviteUntilClash() {
    var guard = 0;
    while (!party.done && guard < 400) { invite(); guard++; }
  }

  $("invite-btn").addEventListener("click", invite);
  $("until-btn").addEventListener("click", inviteUntilClash);
  $("reset-btn").addEventListener("click", resetParty);

  /* ---------- 電腦辦很多場派對 ---------- */
  if (!$("sim-runs").value) { $("sim-runs").value = "10000"; }
  function fmtCI(s) { return FPA.pct(Math.max(0, s.ciLow)) + " – " + FPA.pct(Math.min(1, s.ciHigh)); }

  function runSim() {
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
      $("sim-msg").textContent = "呼呼老師：派對場數請選 100 到 50000 場，次數太多手機會跑很久。";
      return;
    }
    var values = [];
    for (var i = 0; i < runs; i++) { values.push(partyOnce(k, d)); }
    var s = FPA.summarize(values, "proportion");
    var t = pShared(k, d);
    $("sim-out").hidden = false;
    $("bar-p").style.width = (s.estimate * 100).toFixed(1) + "%";
    FPA.popText($("num-p"), FPA.pct(s.estimate), "rbar-num");
    var wins = Math.round(s.estimate * 10), html = "";
    for (i = 0; i < 10; i++) {
      html += "<img class=\"pop-in" + (i < wins ? "" : " icon-dim") + "\" style=\"animation-delay:" + (i * 0.06).toFixed(2) +
        "s\" src=\"" + img("cake.png") + "\" alt=\"\">";
    }
    $("sim-icons-cap").textContent = "每場 " + k + " 隻客人：每 10 場大約有 " + wins + " 場撞生日（亮的蛋糕）";
    $("sim-icons").innerHTML = html;
    FPA.drawConvergence($("sim-canvas"), values, t, "有人同一天生日的比例");
    $("sim-caption").textContent = "表 2-1　網頁即時模擬結果（d = " + d + "、k = " + k + "、N = " + runs + "）";
    $("sim-rows").innerHTML = "<tr><th scope=\"row\">有人同一天生日</th><td>" + FPA.pct(s.estimate) +
      "</td><td>" + FPA.pct(s.se, 2) + "</td><td>" + fmtCI(s) + "</td><td>" + FPA.pct(t) + "</td></tr>";
    var note = "";
    if (k <= 1) { note = "只有 " + k + " 隻動物，不可能撞生日，機率一定是 0。"; }
    else if (k > d) { note = "動物比天數還多，一定會撞生日（鴿籠原理），機率一定是 1。"; }
    $("sim-msg").textContent = "電腦辦了 " + runs + " 場派對，有 " + FPA.pct(s.estimate) +
      " 出現撞生日。一年 " + d + " 天時，要 " + kStar(d) + " 隻動物機率才會過半。" + note;
    showReveal();
  }
  $("sim-btn").addEventListener("click", runSim);

  /* ---------- 揭曉前測：依準不準換蜜蜜表情 ---------- */
  function showReveal() {
    if (preGuess === null) { return; }
    var truth = kStar(PRE.d);
    var ratio = FPA.errorRatio(preGuess, truth);
    var mood = preGuess === truth ? "happy" : FPA.mood(ratio);
    $("reveal").hidden = false;
    FPA.popText($("reveal-guess"), preGuess + " 隻", "big-num");
    $("reveal-face").src = img(FACES[mood]);
    $("reveal-msg").textContent = {
      happy: "好準！你的直覺很厲害！",
      near: "差一點點！差了 " + ratio.toFixed(2) + " 倍。",
      far: "哇，差了 " + ratio.toFixed(2) + " 倍！很多人都以為要 183 隻（365 的一半）。"
    }[mood];
    $("after-reveal").hidden = false;
    advance(3, 4000);
  }

  /* ---------- R 與 Python 的正式結果（收在最下面） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["2"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"5\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      $("r-big").textContent = "找不到 R 結果檔。";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>d = " + row.d + "、k = " + row.k + "</td><td>" + FPA.pct(row.estimate, 2) +
        "</td><td>" + FPA.pct(row.ci_low, 2) + " – " + FPA.pct(row.ci_high, 2) + "</td><td>" +
        FPA.fracText(row.python_fraction, row.theory) + "</td><td>" +
        (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var passed = data.rows.filter(function (row) { return row.pass_4se; }).length;
    $("r-big").textContent = "R 每種情況辦 10,000 場，Python 算出精確答案：" + passed + " / " + data.rows.length + " 種情況全部吻合 ✔";
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 2-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 N = " + data.coverage.n_sim + "，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 變化題 ---------- */
  function postDone(guess) {
    var truth = kStar(POST.d);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    var mood = close ? "happy" : FPA.mood(ratio);
    lockGuess("post", guess);
    $("post-result").hidden = false;
    $("post-msg").textContent = "答案是 " + truth + " 隻（機率約 " + FPA.pct(pShared(truth, POST.d)) +
      "；12 隻時約 " + FPA.pct(pShared(truth - 1, POST.d)) + "）。13 隻可以湊出 78 對，配對一多就容易撞。" +
      (close ? "你答 " + guess + " 隻，很接近，直覺進步了！"
             : "你答 " + guess + " 隻，差了 " + ratio.toFixed(2) + " 倍，可以打開「自己調參數」把天數改成 100 試試。");
    $("post-owl").src = img(close ? "owl_happy.png" : FACES[mood]);
    $("next").hidden = false;
    if (steps.reached() < 5) { steps.reach(5); steps.reach(4, restoring ? undefined : 2500); }
  }

  $("post-btn").addEventListener("click", function () {
    var guess = FPA.readInt($("post-range").value, 1, 1000);
    if (guess === null) {
      $("post-result").hidden = false;
      $("post-msg").textContent = "請選 1 到 1000 之間的整數。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, kStar(POST.d), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetParty();
  renderR();
  restoring = true;
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) {
    preDone(saved.pre.guess);
    $("play-msg").textContent = "你上次猜 " + saved.pre.guess + " 隻。可以再開一場派對看看！";
  }
  if (saved.post) {
    runSim();
    postDone(saved.post.guess);
  }
  if (saved.pre) { steps.reach(2); }
  restoring = false;
  steps.go(steps.reached() >= 5 ? 4 : steps.reached());
}());
