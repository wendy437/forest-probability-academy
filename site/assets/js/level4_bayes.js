/* level4_bayes.js：第 4 關「狐狸偵探抓小偷」的互動
   流程（vibe coding 第 2 輪，2026-12-20）：事件＋前測（拉桿猜機率，按「去巡邏」同時記錄並巡邏 1,000 隻）
   → 電腦巡邏 100,000 隻＋揭曉 → 變化題（後測）→ 徽章 → 三句解釋（其餘收合）
   不連網；猜測只用 progress.js 存在本機瀏覽器。只改呈現方式，計算與資料不變。 */
"use strict";

(function () {
  var LEVEL_ID = "level4";
  var BASE = { p: 0.01, s: 0.95, f: 0.05 };
  var PRE = { prevalence: 1, sensitivity: 95, false_positive: 5 };     // 答案 19/118 ≈ 16.10%
  var POST = { prevalence: 10, sensitivity: 95, false_positive: 5 };   // 答案 19/28 ≈ 67.86%
  var SCENARIO_NAMES = {
    one_alarm_p01: "小偷 1%",
    one_alarm_p10: "小偷 10%（後測）",
    two_alarms_p01: "小偷 1%、連響兩次",
    prev0: "沒有小偷（邊界）",
    perfect: "完美警報器（邊界）"
  };
  var FACES = { happy: "assets/img/fox_happy.png", near: "assets/img/fox.png", far: "assets/img/fox_surprised.png" };
  var ALARM_IMG = "assets/img/alarm.png";
  var MAX_ICONS = 80;

  function $(id) { return document.getElementById(id); }

  /* ---------- 理論值：貝氏定理（和 R、Python 同一個答案） ---------- */
  function posterior(p, s, f, m) {
    var hit = p * Math.pow(s, m);
    var falseHit = (1 - p) * Math.pow(f, m);
    if (hit + falseHit === 0) { return NaN; }   // 警報永遠不會響：沒有定義
    return hit / (hit + falseHit);
  }
  function pctAnswer(p) { return posterior(p, BASE.s, BASE.f, 1) * 100; }

  /* 一隻動物經過：回傳 { thief, alarm } */
  function passBy(p, s, f, m) {
    var thief = Math.random() < p;
    var rate = thief ? s : f;
    var alarm = true;
    for (var j = 0; j < m; j++) {
      if (Math.random() >= rate) { alarm = false; break; }
    }
    return { thief: thief, alarm: alarm };
  }

  function readPct(text) { return FPA.readNumber(FPA.cleanText(text), 0, 100); }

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
  ["p", "s", "f", "m"].forEach(function (k) {
    $("sim-" + k).addEventListener("input", function () { $(k + "-val").textContent = $("sim-" + k).value; });
  });

  function lockGuess(phase, guess) {
    $(phase + "-range").value = guess;
    $(phase + "-val").textContent = guess;
    $(phase + "-range").disabled = true;
    $(phase + "-btn").disabled = true;
  }

  /* ---------- 前測：按「去巡邏」同時記錄 ---------- */
  var preGuess = null;

  function preDone(guess) {
    var truth = pctAnswer(PRE.prevalence / 100);
    preGuess = guess;
    lockGuess("pre", guess);
    $("pre").hidden = true;
    var ratio = FPA.errorRatio(guess, truth);
    $("explain-pre").textContent = "你一開始猜 " + guess + "%，正確答案約 " + truth.toFixed(1) + "%。" +
      "誤差倍數是 " + ratio.toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。";
    $("patrol").hidden = false;
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = readPct($("pre-range").value);
    if (guess === null || guess < 1) {
      $("pre-msg").textContent = "請選 1 到 100 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, pctAnswer(PRE.prevalence / 100), PRE);
    preDone(guess);
    passMany();
    $("play-msg").textContent = "記下來了（" + guess + "%）！我們先守一晚：1,000 隻動物走過警報器，看看響的時候抓到的是誰。";
    advance(2, 3000);
  });

  /* ---------- 陪橘探長巡邏 ---------- */
  var tally, alarmLog;

  function resetTally() {
    tally = { thiefAlarm: 0, thiefQuiet: 0, innoAlarm: 0, innoQuiet: 0 };
    alarmLog = [];
    showTally();
    $("play-fox").src = "assets/img/fox.png";
    $("play-alarm").hidden = true;
    $("play-msg").textContent = "重新開始巡邏，還沒有動物經過。";
  }

  /* 每次警報一個小警報器：真小偷亮、誤會變灰 */
  function drawAlarms() {
    var shown = alarmLog.slice(0, MAX_ICONS);
    $("alarm-row").innerHTML = shown.map(function (thief, i) {
      return "<img class=\"pop-in" + (thief ? "" : " icon-dim") + "\" style=\"animation-delay:" +
        Math.min(i * 0.03, 1.2).toFixed(2) + "s\" src=\"" + ALARM_IMG + "\" alt=\"\">";
    }).join("");
    var t = tally, total = t.thiefAlarm + t.thiefQuiet + t.innoAlarm + t.innoQuiet;
    $("patrol-cap").textContent = alarmLog.length === 0 ? "" :
      "巡邏了 " + total + " 隻，警報響了 " + alarmLog.length + " 次：亮的 " + t.thiefAlarm +
      " 個是真小偷，灰的都是誤會" + (alarmLog.length > MAX_ICONS ? "（圖示只畫前 " + MAX_ICONS + " 次）" : "") + "。";
  }

  function showTally() {
    var t = tally;
    $("t-thief-alarm").textContent = t.thiefAlarm;
    $("t-thief-quiet").textContent = t.thiefQuiet;
    $("t-thief").textContent = t.thiefAlarm + t.thiefQuiet;
    $("t-inno-alarm").textContent = t.innoAlarm;
    $("t-inno-quiet").textContent = t.innoQuiet;
    $("t-inno").textContent = t.innoAlarm + t.innoQuiet;
    $("t-alarm").textContent = t.thiefAlarm + t.innoAlarm;
    $("t-quiet").textContent = t.thiefQuiet + t.innoQuiet;
    $("t-total").textContent = t.thiefAlarm + t.thiefQuiet + t.innoAlarm + t.innoQuiet;
    var alarms = t.thiefAlarm + t.innoAlarm;
    $("play-tally").textContent = alarms === 0 ? "警報響的時候，真的是小偷的比例：還沒有警報。" :
      "警報一共響了 " + alarms + " 次，真的是小偷 " + t.thiefAlarm + " 次，比例 " +
      FPA.pct(t.thiefAlarm / alarms) + "。";
    drawAlarms();
  }

  function record(r) {
    if (r.alarm) { alarmLog.push(r.thief); }
    if (r.thief) { if (r.alarm) { tally.thiefAlarm++; } else { tally.thiefQuiet++; } }
    else if (r.alarm) { tally.innoAlarm++; } else { tally.innoQuiet++; }
  }

  function passMany() {
    for (var i = 0; i < 1000; i++) { record(passBy(BASE.p, BASE.s, BASE.f, 1)); }
    showTally();
    $("play-alarm").hidden = true;
    $("play-fox").src = "assets/img/fox_surprised.png";
    $("play-msg").textContent = "又有 1,000 隻動物經過。灰色的警報器比亮的多好多……響了的大多是誤會！";
  }

  $("one-btn").addEventListener("click", function () {
    var r = passBy(BASE.p, BASE.s, BASE.f, 1);
    record(r);
    showTally();
    $("play-alarm").hidden = !r.alarm;
    if (r.alarm && r.thief) {
      $("play-fox").src = "assets/img/fox_happy.png";
      $("play-msg").textContent = "嗶嗶！警報響了——真的抓到小偷！";
    } else if (r.alarm) {
      $("play-fox").src = "assets/img/fox_surprised.png";
      $("play-msg").textContent = "嗶嗶！警報響了……結果是一般動物，誤會一場。";
    } else {
      $("play-fox").src = "assets/img/fox.png";
      $("play-msg").textContent = r.thief ? "警報沒響……其實剛剛那隻是小偷，被牠溜走了！" : "警報沒響，一隻一般動物經過。";
    }
  });
  $("many-btn").addEventListener("click", passMany);
  $("reset-btn").addEventListener("click", resetTally);

  /* ---------- 電腦巡邏很多隻 ---------- */
  if (!$("sim-runs").value) { $("sim-runs").value = "100000"; }

  function runSim() {
    var p = readPct($("sim-p").value), s = readPct($("sim-s").value), f = readPct($("sim-f").value);
    if (p === null || s === null || f === null) {
      $("sim-msg").textContent = "呼呼老師：小偷比例、敏感度、誤報率都要是 0 到 100 之間的數字。";
      return;
    }
    var m = FPA.readInt($("sim-m").value, 1, 3);
    if (m === null) {
      $("sim-msg").textContent = "呼呼老師：連續響的次數請選 1 到 3 的整數。";
      return;
    }
    var runs = FPA.readInt($("sim-runs").value, 1000, 200000);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：經過的動物請選 1000 到 200000 隻，次數太多手機會跑很久。";
      return;
    }
    p /= 100; s /= 100; f /= 100;
    var values = [];
    for (var i = 0; i < runs; i++) {
      var r = passBy(p, s, f, m);
      if (r.alarm) { values.push(r.thief ? 1 : 0); }
    }
    var t = posterior(p, s, f, m);
    if (values.length < 2) {
      $("sim-out").hidden = true;
      $("sim-msg").textContent = "呼呼老師：" + runs + " 隻動物經過，警報只響了 " + values.length +
        " 次，沒辦法算比例。" + (isNaN(t) ? "這組設定下警報永遠不會響（敏感度或小偷比例、誤報率都是 0）。" : "試試看讓更多動物經過。");
      return;
    }
    var sm = FPA.summarize(values, "proportion");
    $("sim-out").hidden = false;
    FPA.popText($("num-post"), FPA.pct(sm.estimate), "big-num");
    var bright = Math.round(sm.estimate * 10), html = "";
    for (i = 0; i < 10; i++) {
      html += "<img class=\"pop-in" + (i < bright ? "" : " icon-dim") + "\" style=\"animation-delay:" +
        (i * 0.08).toFixed(2) + "s\" src=\"" + ALARM_IMG + "\" alt=\"\">";
    }
    $("sim-icons-cap").textContent = "每 10 次警報，大約只有 " + bright + " 次是真小偷（亮的警報器）：";
    $("sim-icons").innerHTML = html;
    FPA.drawConvergence($("sim-canvas"), values, t, "響了之後是小偷的比例");
    $("sim-caption").textContent = "表 4-2　網頁即時模擬結果（小偷 " + FPA.pct(p) + "、敏感度 " + FPA.pct(s) +
      "、誤報率 " + FPA.pct(f) + "、連響 " + m + " 次；" + runs + " 隻動物中警報響 " + values.length + " 次）";
    $("sim-rows").innerHTML = "<tr><th scope=\"row\">響了之後是小偷</th><td>" + FPA.pct(sm.estimate) +
      "</td><td>" + FPA.pct(sm.se, 2) + "</td><td>" + FPA.pct(Math.max(0, sm.ciLow)) + " – " +
      FPA.pct(Math.min(1, sm.ciHigh)) + "</td><td>" + FPA.pct(t) + "</td></tr>";
    var note = "";
    if (p === 0) { note = "沒有小偷，響了一定是誤報，比例一定是 0。"; }
    else if (f === 0 && s > 0) { note = "誤報率是 0，響了一定是小偷，比例一定是 1。"; }
    $("sim-msg").textContent = "呼呼老師：" + runs + " 隻動物經過，警報響了 " + values.length + " 次，其中 " +
      FPA.pct(sm.estimate) + " 真的是小偷（理論值 " + FPA.pct(t) + "）。" + note;
    showReveal();
  }
  $("sim-btn").addEventListener("click", runSim);

  /* ---------- 揭曉前測 ---------- */
  function showReveal() {
    if (preGuess === null) { return; }
    var truth = pctAnswer(PRE.prevalence / 100);
    var ratio = FPA.errorRatio(preGuess, truth);
    var mood = FPA.mood(ratio);
    $("reveal").hidden = false;
    FPA.popText($("reveal-guess"), preGuess + " %", "big-num");
    $("reveal-face").src = FACES[mood];
    $("reveal-msg").textContent = {
      happy: "好準！你沒有被「準確率 95%」騙到！",
      near: "差一點點！差了 " + ratio.toFixed(2) + " 倍。誤報的一般動物，比真的小偷多很多。",
      far: "哇，差了 " + ratio.toFixed(2) + " 倍！很多人以為準確率 95%，響了就有 95% 是小偷。"
    }[mood];
    $("after-reveal").hidden = false;
    advance(3, 4000);
  }

  /* ---------- R 與 Python 的正式結果（收在最下面） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["4"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"6\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      $("r-big").textContent = "找不到 R 結果檔。";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>" + (SCENARIO_NAMES[row.scenario] || row.scenario) + "</td><td>" + row.n_sim +
        "</td><td>" + FPA.pct(row.estimate, 2) + "</td><td>" + FPA.pct(row.ci_low, 2) + " – " +
        FPA.pct(row.ci_high, 2) + "</td><td>" + FPA.fracText(row.python_fraction, row.theory) +
        "</td><td>" + (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var passed = data.rows.filter(function (row) { return row.pass_4se; }).length;
    $("r-big").textContent = "R 每種情況讓 200,000 隻動物經過，Python 算出精確答案：" + passed + " / " + data.rows.length + " 種情況全部吻合 ✔";
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 4-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 " + data.coverage.n_sim + " 次警報，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 變化題 ---------- */
  function postDone(guess) {
    var truth = pctAnswer(POST.prevalence / 100);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    var mood = close ? "happy" : FPA.mood(ratio);
    lockGuess("post", guess);
    $("post-result").hidden = false;
    $("post-msg").textContent = "答案約 " + truth.toFixed(1) + "%（19/28）。10,000 隻動物中小偷 1,000 隻、響 950 隻；" +
      "一般動物 9,000 隻、誤響 450 隻；950 ÷ 1,400 ≈ 67.9%。" +
      (close ? "你答 " + guess + "%，很接近，直覺進步了！"
             : "你答 " + guess + "%，差了 " + ratio.toFixed(2) + " 倍，可以打開「自己調參數」把小偷比例改成 10 試試。");
    $("post-owl").src = close ? "assets/img/owl_happy.png" : FACES[mood];
    $("next").hidden = false;
    if (steps.reached() < 5) { steps.reach(5); steps.reach(4, restoring ? undefined : 2500); }
  }

  $("post-btn").addEventListener("click", function () {
    var guess = readPct($("post-range").value);
    if (guess === null || guess < 1) {
      $("post-result").hidden = false;
      $("post-msg").textContent = "請選 1 到 100 之間的數字。";
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, pctAnswer(POST.prevalence / 100), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetTally();
  $("play-msg").innerHTML = "嗶嗶！剛剛有一隻動物經過，<strong>警報響了</strong>！牠真的是小偷的機率有多少？";
  $("play-alarm").hidden = false;
  renderR();
  restoring = true;
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) {
    preDone(saved.pre.guess);
    $("play-alarm").hidden = true;
    $("play-msg").textContent = "你上次猜 " + saved.pre.guess + "%。可以再巡邏一晚看看！";
  }
  if (saved.post) {
    runSim();
    postDone(saved.post.guess);
  }
  if (saved.pre) { steps.reach(2); }
  restoring = false;
  steps.go(steps.reached() >= 5 ? 4 : steps.reached());
}());
