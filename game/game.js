// game.js — state, modes, scoring, hints, sharing and the ?shot= demo
// states. Rules live in ladder.js, drawing in ui.js; this file only
// wires them together and remembers where the climb stands.
(function () {
  "use strict";

  var W = window.WordLadderWords;
  var L = window.WordLadder;
  var UI = window.TowerUI;

  var DAILY_FLOORS = 10;
  var HINTS_PER_TOWER = 3;
  var DEMO_DATE = "2026-12-03";

  var S = null; // the live climb

  function todayStr() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
  }

  function wordList(len) { return len === 4 ? W.WORDS4 : W.WORDS5; }

  function newInput(floor) {
    var arr = [];
    for (var i = 0; i < floor.start.length; i++) arr.push(i === floor.locked ? floor.start[i] : "");
    return arr;
  }

  function currentFloor() { return S.tower[S.floorIdx]; }

  function startTower(mode) {
    var tower;
    if (mode === "daily") {
      tower = W.buildTower(W.dailySeed(todayStr()), DAILY_FLOORS);
    } else {
      tower = W.buildTower((Math.random() * 4294967295) >>> 0, 3);
    }
    S = {
      mode: mode, tower: tower, floorIdx: 0,
      steps: [tower[0].start], input: newInput(tower[0]),
      hintsLeft: HINTS_PER_TOWER, streak: 0, floorsDone: 0,
      results: [], startedAt: Date.now(), soundOn: false,
    };
    UI.setMode(mode, mode === "daily"
      ? "今天的塔：" + todayStr() + " · 10 层 · 全服同题"
      : "随机出题 · 每爬 5 层词长 +1 · 看看你能爬多高");
    renderAll("输入一个单词，每次只改一个字母。", "info");
  }

  // Endless mode grows the tower on demand, chained from the last target.
  function ensureFloor(idx) {
    while (S.tower.length <= idx) {
      var prev = S.tower[S.tower.length - 1];
      var len = S.tower.length < 5 ? 4 : 5;
      var list = wordList(len);
      var rng = W.mulberry32(((Math.random() * 4294967295) >>> 0) ^ (Date.now() & 0xffff));
      var pair = null;
      var guard = 0;
      while (!pair && guard < 60) {
        guard++;
        if (prev.target.length === len) {
          var locked = Math.floor(rng() * len);
          var dist = L.bfsDistances(prev.target, list, locked);
          var cands = [];
          for (var w in dist) if (dist[w] >= 3 && dist[w] <= 6 && w !== prev.target) cands.push(w);
          if (cands.length) {
            var t = cands[Math.floor(rng() * cands.length)];
            pair = { start: prev.target, target: t, locked: locked, par: dist[t] };
          }
        } else {
          pair = W.pickPair(list, len, rng, 3, 6);
        }
      }
      if (!pair) break;
      S.tower.push({
        floor: S.tower.length + 1, length: len, start: pair.start,
        target: pair.target, locked: pair.locked, par: pair.par,
      });
    }
  }

  function fmtTime(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function renderAll(feedbackText, kind) {
    var f = currentFloor();
    UI.renderTower(S.tower, S.floorIdx, S.floorIdx);
    UI.renderFloor(f, S.steps, S.input, { text: feedbackText, kind: kind });
    UI.setHints(S.hintsLeft);
    UI.setStats(S.streak, S.floorsDone, fmtTime(Date.now() - S.startedAt));
    UI.setSubmitEnabled(true);
  }

  function blip(ok) {
    if (!S.soundOn) return;
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = ok ? 660 : 160;
      g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.12);
      o.onended = function () { ctx.close(); };
    } catch (e) { /* sound is best-effort */ }
  }

  function submitGuess() {
    var f = currentFloor();
    var guess = S.input.join("");
    for (var i = 0; i < S.input.length; i++) {
      if (S.input[i] === "") {
        UI.setFeedback("还没输完：再填 " + (f.start.length - filledCount()) + " 个字母。", "bad");
        return;
      }
    }
    var set = new Set(wordList(f.start.length));
    var cur = S.steps[S.steps.length - 1];
    var v = L.validateStep(cur, guess, set, f.locked);
    if (!v.ok) {
      blip(false);
      UI.setFeedback(L.reasonText(v.reason, f.locked), "bad");
      return;
    }
    S.steps.push(guess);
    S.input = newInput(f);
    blip(true);
    if (guess === f.target) {
      floorComplete();
      return;
    }
    renderAll("很好！" + guess.toUpperCase() + " 只改了一个字母，继续往目标爬。", "good");
  }

  function filledCount() {
    var n = 0;
    for (var i = 0; i < S.input.length; i++) if (S.input[i] !== "") n++;
    return n;
  }

  function floorComplete() {
    var f = currentFloor();
    var steps = S.steps.length - 1;
    var stars = L.starsFor(steps, f.par);
    S.floorsDone++;
    S.streak++;
    S.results.push({ floor: f.floor, steps: steps, par: f.par, stars: stars });
    var isLastDaily = S.mode === "daily" && S.floorIdx >= S.tower.length - 1;
    var starStr = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
    var share = shareText();
    if (isLastDaily) {
      UI.showEnd({
        title: "登顶！你爬完了今日之塔 🏆",
        stars: totalStars(),
        detail: "10 层全部通关，用时 " + fmtTime(Date.now() - S.startedAt)
          + "，共 " + totalSteps() + " 步。明天同一时间来爬新塔。",
        share: share, hasNext: false,
      });
    } else {
      UI.showEnd({
        title: "第 " + f.floor + " 层通关！",
        stars: starStr,
        detail: f.start.toUpperCase() + " → " + f.target.toUpperCase()
          + "，用了 " + steps + " 步（最优 " + f.par + " 步）。"
          + (steps <= f.par ? "完美路线！" : steps === f.par + 1 ? "就差一步到最优。" : "通关了，下次可以更省步。"),
        share: share, hasNext: true,
      });
    }
    renderAll("第 " + f.floor + " 层通关！", "good");
  }

  function totalStars() {
    var s = "";
    for (var i = 0; i < S.results.length; i++) s += "★".repeat(S.results[i].stars) + "☆".repeat(3 - S.results[i].stars) + " ";
    return s.trim();
  }

  function totalSteps() {
    var n = 0;
    for (var i = 0; i < S.results.length; i++) n += S.results[i].steps;
    return n;
  }

  function shareText() {
    var lines = ["🗼 Word Ladder Tower · " + (S.mode === "daily" ? "每日之塔 " + todayStr() : "无尽攀爬")];
    for (var i = 0; i < S.results.length; i++) {
      var r = S.results[i];
      lines.push("第" + r.floor + "层 " + "★".repeat(r.stars) + "☆".repeat(3 - r.stars)
        + " " + r.steps + "步 (par " + r.par + ")");
    }
    if (!S.results.length) lines.push("刚开爬，来比比谁先登顶！");
    return lines.join("\n");
  }

  function copyText(text) {
    function done(ok) {
      UI.setFeedback(ok ? "战绩已复制，去炫耀吧！" : "复制失败，手动长按复制吧。", ok ? "good" : "bad");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }
  }

  function nextFloor() {
    UI.hideEnd();
    if (S.mode === "endless") ensureFloor(S.floorIdx + 1);
    if (S.floorIdx + 1 >= S.tower.length) return;
    S.floorIdx++;
    var f = currentFloor();
    S.steps = [f.start];
    S.input = newInput(f);
    renderAll("第 " + f.floor + " 层：" + f.start.toUpperCase() + " → " + f.target.toUpperCase()
      + "，注意第 " + (f.locked + 1) + " 个字母被锁住了。", "info");
  }

  function useHint() {
    var f = currentFloor();
    if (S.hintsLeft <= 0) {
      UI.setFeedback("提示用完了，靠自己爬上去吧！", "bad");
      return;
    }
    var cur = S.steps[S.steps.length - 1];
    var path = L.shortestPath(cur, f.target, wordList(f.start.length), f.locked);
    if (!path || path.length < 2) {
      UI.setFeedback("已经在目标词上了，直接通关吧。", "info");
      return;
    }
    var next = path[1];
    S.hintsLeft--;
    S.steps.push(next);
    S.input = newInput(f);
    blip(true);
    if (next === f.target) { floorComplete(); return; }
    renderAll("提示：最优下一步是 " + next.toUpperCase() + "（算 1 步，剩余提示 " + S.hintsLeft + " 次）。", "good");
  }

  function undo() {
    if (S.steps.length <= 1) {
      UI.setFeedback("已经在起点词了，没什么可悔的。", "info");
      return;
    }
    S.steps.pop();
    S.input = newInput(currentFloor());
    renderAll("已悔棋，回到 " + S.steps[S.steps.length - 1].toUpperCase() + "。", "info");
  }

  function restartFloor() {
    var f = currentFloor();
    S.steps = [f.start];
    S.input = newInput(f);
    S.streak = 0;
    renderAll("本层已重开，从 " + f.start.toUpperCase() + " 重新爬。", "info");
  }

  function onLetter(ch) {
    var f = currentFloor();
    for (var i = 0; i < S.input.length; i++) {
      if (i === f.locked) continue;
      if (S.input[i] === "") { S.input[i] = ch; break; }
    }
    UI.renderFloor(f, S.steps, S.input, null);
  }

  function onBackspace() {
    var f = currentFloor();
    for (var i = S.input.length - 1; i >= 0; i--) {
      if (i === f.locked) continue;
      if (S.input[i] !== "") { S.input[i] = ""; break; }
    }
    UI.renderFloor(f, S.steps, S.input, null);
  }

  // ---- ?shot= demo states (deterministic, for screenshots) ----
  function applyShot() {
    var q = new URLSearchParams(window.location.search);
    var shot = q.get("shot");
    if (!shot) return;
    var tower = W.buildTower(W.dailySeed(DEMO_DATE), DAILY_FLOORS);
    S = {
      mode: "daily", tower: tower, floorIdx: 0,
      steps: [tower[0].start], input: newInput(tower[0]),
      hintsLeft: HINTS_PER_TOWER, streak: 0, floorsDone: 0,
      results: [], startedAt: Date.now() - 1000 * 62, soundOn: false,
    };
    UI.setMode("daily", "演示：每日之塔 " + DEMO_DATE + " · 10 层");
    if (shot === "howto") {
      renderAll("输入一个单词，每次只改一个字母。", "info");
      UI.showHowTo();
      return;
    }
    if (shot === "mid") {
      var f = tower[0];
      var path = L.shortestPath(f.start, f.target, wordList(f.start.length), f.locked);
      if (path && path.length > 3) {
        S.steps = path.slice(0, 3);
        S.streak = 1;
      }
      renderAll("很好！" + S.steps[S.steps.length - 1].toUpperCase()
        + " 只改了一个字母，继续往目标爬。", "good");
      return;
    }
    if (shot === "end") {
      // Play every floor optimally with the game's own solver, then show
      // the tower-complete panel over the finished board.
      for (var i = 0; i < tower.length; i++) {
        var fl = tower[i];
        var p = L.shortestPath(fl.start, fl.target, wordList(fl.start.length), fl.locked);
        var steps = p ? p.length - 1 : fl.par;
        S.results.push({ floor: fl.floor, steps: steps, par: fl.par, stars: L.starsFor(steps, fl.par) });
      }
      S.floorIdx = tower.length - 1;
      var last = tower[tower.length - 1];
      var lp = L.shortestPath(last.start, last.target, wordList(last.start.length), last.locked);
      S.steps = lp || [last.start, last.target];
      S.floorsDone = tower.length;
      S.streak = tower.length;
      renderAll("登顶！", "good");
      UI.showEnd({
        title: "登顶！你爬完了今日之塔 🏆",
        stars: totalStars(),
        detail: "10 层全部通关，用时 12:34，共 " + totalSteps() + " 步。明天同一时间来爬新塔。",
        share: shareText(), hasNext: false,
      });
    }
  }

  function boot() {
    UI.init({
      onLetter: onLetter,
      onBackspace: onBackspace,
      onSubmit: submitGuess,
      onHint: useHint,
      onUndo: undo,
      onRestart: restartFloor,
      onShare: function () { copyText(shareText()); },
      onNext: nextFloor,
      onMode: function (m) { if (m !== S.mode) { UI.hideEnd(); startTower(m); } },
      onToggleSound: function () {
        S.soundOn = !S.soundOn;
        UI.setSoundLabel(S.soundOn);
      },
      onCloseOverlays: function () { UI.hideHowTo(); UI.hideEnd(); },
    });
    startTower("daily");
    applyShot();
    setInterval(function () {
      if (S) UI.setStats(S.streak, S.floorsDone, fmtTime(Date.now() - S.startedAt));
    }, 1000);
  }

  // Small hook for automated playtests: type a full word and submit it.
  window.TowerGame = {
    getState: function () { return S; },
    playWord: function (word) {
      var f = currentFloor();
      S.input = newInput(f);
      for (var i = 0; i < word.length; i++) {
        if (i === f.locked) continue;
        S.input[i] = word[i];
      }
      submitGuess();
      return S.steps[S.steps.length - 1];
    },
  };

  document.addEventListener("DOMContentLoaded", boot);
})();
