/* progress.js：猜測紀錄只存在這台裝置的瀏覽器（localStorage），不上傳、不用 cookie */
"use strict";

var FPA = window.FPA || {};
FPA.STORAGE_KEY = "fpa_guesses_v1";

/* 有些瀏覽器（例如部分無痕模式）不允許 localStorage，改存在記憶體 */
FPA._memoryStore = {};
FPA.storageAvailable = (function () {
  try {
    var t = "__fpa_test__";
    window.localStorage.setItem(t, t);
    window.localStorage.removeItem(t);
    return true;
  } catch (e) {
    return false;
  }
}());

FPA.loadProgress = function () {
  var raw = FPA.storageAvailable ? window.localStorage.getItem(FPA.STORAGE_KEY)
                                 : FPA._memoryStore[FPA.STORAGE_KEY];
  if (!raw) { return {}; }
  try { return JSON.parse(raw) || {}; } catch (e) { return {}; }
};

FPA.saveProgress = function (data) {
  var raw = JSON.stringify(data);
  if (FPA.storageAvailable) { window.localStorage.setItem(FPA.STORAGE_KEY, raw); }
  else { FPA._memoryStore[FPA.STORAGE_KEY] = raw; }
};

/* 記錄某一關的前測或後測：phase 為 "pre" 或 "post" */
FPA.recordGuess = function (levelId, phase, guess, truth, params) {
  var data = FPA.loadProgress();
  if (!data[levelId]) { data[levelId] = {}; }
  data[levelId][phase] = { guess: guess, truth: truth, params: params || {}, time: new Date().toISOString() };
  FPA.saveProgress(data);
};

FPA.clearProgress = function () {
  if (FPA.storageAvailable) { window.localStorage.removeItem(FPA.STORAGE_KEY); }
  FPA._memoryStore = {};
};

window.FPA = FPA;
