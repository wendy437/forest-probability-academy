/* level4_bayes.js：第 4 關「狐狸偵探抓小偷」的互動
   流程：前測 → 陪橘探長巡邏 → 網頁即時模擬 → R 與 Python 對照 → 解釋 → 後測
   不連網；猜測只用 progress.js 存在本機瀏覽器。 */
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

  /* ---------- 前測 ---------- */
  function preDone(guess) {
    var truth = pctAnswer(PRE.prevalence / 100);
    $("pre-input").value = guess;
    $("pre-input").disabled = true;
    $("pre-btn").disabled = true;
    $("pre-msg").textContent = "呼呼老師：已記下你的猜測 " + guess + "%。答案先保密，我們先陪橘探長巡邏！";
    var ratio = FPA.errorRatio(guess, truth);
    $("explain-pre").textContent = "你一開始猜 " + guess + "%，正確答案約 " + truth.toFixed(1) + "%。" +
      "誤差倍數是 " + ratio.toFixed(2) + " 倍（" + FPA.direction(guess, truth) + "）。";
    $("after-pre").hidden = false;
  }

  $("pre-btn").addEventListener("click", function () {
    var guess = readPct($("pre-input").value);
    if (guess === null || guess < 1) {
      $("pre-msg").textContent = "呼呼老師：請輸入 1 到 100 之間的數字（例如 90 或 90%）。";
      $("pre-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "pre", guess, pctAnswer(PRE.prevalence / 100), PRE);
    preDone(guess);
  });

  /* ---------- 陪橘探長巡邏 ---------- */
  var tally;

  function resetTally() {
    tally = { thiefAlarm: 0, thiefQuiet: 0, innoAlarm: 0, innoQuiet: 0 };
    showTally();
    $("play-fox").src = "assets/img/fox.png";
    $("play-alarm").hidden = true;
    $("play-msg").textContent = "還沒有動物經過。";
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
  }

  function record(r) {
    if (r.thief) { if (r.alarm) { tally.thiefAlarm++; } else { tally.thiefQuiet++; } }
    else if (r.alarm) { tally.innoAlarm++; } else { tally.innoQuiet++; }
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
  $("many-btn").addEventListener("click", function () {
    for (var i = 0; i < 1000; i++) { record(passBy(BASE.p, BASE.s, BASE.f, 1)); }
    showTally();
    $("play-alarm").hidden = true;
    $("play-fox").src = "assets/img/fox.png";
    $("play-msg").textContent = "又有 1,000 隻動物經過。看看表格：警報響的動物裡，一般動物是不是比小偷多？";
  });
  $("reset-btn").addEventListener("click", resetTally);

  /* ---------- 網頁即時模擬 ---------- */
  $("sim-btn").addEventListener("click", function () {
    var p = readPct($("sim-p").value), s = readPct($("sim-s").value), f = readPct($("sim-f").value);
    if (p === null || s === null || f === null) {
      $("sim-msg").textContent = "呼呼老師：小偷比例、敏感度、誤報率都要是 0 到 100 之間的數字。";
      return;
    }
    var m = FPA.readInt($("sim-m").value, 1, 3);
    if (m === null) {
      $("sim-msg").textContent = "呼呼老師：連續響的次數請填 1 到 3 的整數。";
      return;
    }
    var runs = FPA.readInt($("sim-runs").value, 1000, 200000);
    if (runs === null) {
      $("sim-msg").textContent = "呼呼老師：經過的動物請填 1000 到 200000 的整數，次數太多手機會跑很久。";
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
  });

  /* ---------- R 與 Python 的正式結果（來自 results_data.js） ---------- */
  function renderR() {
    var data = window.FPA_RESULTS && window.FPA_RESULTS.levels && window.FPA_RESULTS.levels["4"];
    if (!data) {
      $("r-rows").innerHTML = "<tr><td colspan=\"6\">找不到 R 結果檔（assets/js/results_data.js），請執行 python/build_site.py。</td></tr>";
      return;
    }
    $("r-rows").innerHTML = data.rows.map(function (row) {
      return "<tr><td>" + (SCENARIO_NAMES[row.scenario] || row.scenario) + "</td><td>" + row.n_sim +
        "</td><td>" + FPA.pct(row.estimate, 2) + "</td><td>" + FPA.pct(row.ci_low, 2) + " – " +
        FPA.pct(row.ci_high, 2) + "</td><td>" + FPA.fracText(row.python_fraction, row.theory) +
        "</td><td>" + (row.pass_4se ? "通過" : "未通過") + "</td></tr>";
    }).join("");
    var cov = FPA.pct(data.coverage.rate);
    $("cov-caption").textContent = "圖 4-2　95% 信賴區間的涵蓋率：重複 " + data.coverage.n_rep +
      " 次、每次 " + data.coverage.n_sim + " 次警報，有 " + cov + " 的區間包含理論值（本組 R 模擬）。";
    $("cov-sentence").textContent = "本組重複 1,000 次實驗，有 " + cov + " 的 95% 信賴區間包住了理論值，和「約 95%」相符。";
  }

  /* ---------- 後測 ---------- */
  function postDone(guess) {
    var truth = pctAnswer(POST.prevalence / 100);
    var ratio = FPA.errorRatio(guess, truth);
    var close = !isNaN(ratio) && ratio <= FPA.CLOSE_ENOUGH;
    $("post-input").value = guess;
    $("post-input").disabled = true;
    $("post-btn").disabled = true;
    $("post-msg").textContent = "呼呼老師：正確答案約 " + truth.toFixed(1) + "%（19/28）。10,000 隻動物中小偷 1,000 隻、響 950 隻；" +
      "一般動物 9,000 隻、誤響 450 隻；950 ÷ 1,400 ≈ 67.9%。" +
      (close ? "你的答案 " + guess + "% 很接近，直覺進步了！"
             : "你的答案是 " + guess + "%，誤差倍數 " + ratio.toFixed(2) + " 倍。");
    $("post-owl").src = close ? "assets/img/owl_happy.png" : "assets/img/owl_teacher.png";
    $("next").hidden = false;
  }

  $("post-btn").addEventListener("click", function () {
    var guess = readPct($("post-input").value);
    if (guess === null || guess < 1) {
      $("post-msg").textContent = "呼呼老師：請輸入 1 到 100 之間的數字。";
      $("post-input").focus();
      return;
    }
    FPA.recordGuess(LEVEL_ID, "post", guess, pctAnswer(POST.prevalence / 100), POST);
    postDone(guess);
  });

  /* ---------- 開啟頁面時 ---------- */
  resetTally();
  renderR();
  var saved = FPA.loadProgress()[LEVEL_ID] || {};
  if (saved.pre) { preDone(saved.pre.guess); }
  if (saved.post) { postDone(saved.post.guess); }
}());
