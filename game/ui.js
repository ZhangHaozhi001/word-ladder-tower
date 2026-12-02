// ui.js — everything the player sees: tower rail, ladder rows, tiles,
// feedback line, physical + on-screen keyboards, overlays. No game
// rules here; game.js owns the state and calls render().
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var KB_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

  // Build one word as tiles. `locked` is the frozen slot index (-1 none).
  // `tone` is start | target | filled | "" and marks the row's meaning.
  function tilesHtml(word, locked, tone) {
    var html = "";
    for (var i = 0; i < word.length; i++) {
      var cls = "tile" + (tone ? " " + tone : "") + (i === locked ? " locked" : "");
      var ch = word[i] === " " ? "&nbsp;" : word[i];
      html += '<span class="' + cls + '">' + ch + "</span>";
    }
    return html;
  }

  // The input row: locked slot pre-filled, typed letters filled, the rest
  // empty with a cursor on the next slot to type.
  function inputHtml(current, input, locked) {
    var html = "";
    var nextEmpty = -1;
    for (var i = 0; i < current.length; i++) {
      if (i === locked) {
        html += '<span class="tile locked">' + current[i] + "</span>";
        continue;
      }
      var ch = input[i] || "";
      var cls = "tile" + (ch ? " filled" : "");
      if (!ch && nextEmpty < 0) { cls += " cursor"; nextEmpty = i; }
      html += '<span class="' + cls + '">' + (ch || "&nbsp;") + "</span>";
    }
    return html;
  }

  function renderTower(tower, currentFloor, doneCount) {
    var el = $("tower-list");
    var html = "";
    for (var i = 0; i < tower.length; i++) {
      var f = tower[i];
      var cls = "";
      if (i < doneCount) cls = "done";
      else if (i === currentFloor) cls = "current";
      else if (i > currentFloor) cls = "locked-future";
      var mark = i < doneCount ? "✓ " : (i === currentFloor ? "▲ " : "");
      html += '<li class="' + cls + '"><span class="fl">' + mark + "第 " + f.floor + " 层</span>"
        + '<span class="fw">' + f.start.toUpperCase() + " → " + f.target.toUpperCase() + "</span></li>";
    }
    el.innerHTML = html;
  }

  function renderFloor(floor, steps, input, feedback) {
    $("floor-label").textContent = "第 " + floor.floor + " 层";
    $("floor-words").innerHTML = floor.start.toUpperCase()
      + ' <span class="arrow">→</span> ' + floor.target.toUpperCase();
    $("meta-par").textContent = floor.par;
    $("meta-steps").textContent = steps.length - 1;
    var locked = floor.locked;
    $("twist-line").innerHTML = "本层 twist：<b>第 " + (locked + 1) + " 个字母被锁住 🔒</b>（"
      + floor.start[locked].toUpperCase() + " 不能改）· "
      + floor.start.length + " 字母词 · 最优 " + floor.par + " 步";
    var ladder = $("ladder");
    var html = "";
    for (var i = 0; i < steps.length; i++) {
      var tone = i === 0 ? "start" : "filled";
      var note = i === 0 ? "起点" : "第 " + i + " 步";
      html += '<div class="ladder-row"><span class="step-no">' + note + "</span>"
        + '<span class="word-tiles">' + tilesHtml(steps[i], locked, tone) + "</span></div>";
    }
    var cur = steps[steps.length - 1];
    html += '<div class="ladder-row"><span class="step-no">目标</span>'
      + '<span class="word-tiles">' + tilesHtml(floor.target, locked, "target") + "</span>"
      + '<span class="row-note">爬到这个词就过关</span></div>';
    ladder.innerHTML = html;
    $("current-word").innerHTML = inputHtml(cur, input, locked);
    if (feedback) setFeedback(feedback.text, feedback.kind);
  }

  function setFeedback(text, kind) {
    var el = $("feedback");
    el.textContent = text;
    el.className = "feedback " + (kind || "info");
  }

  function setHints(n) { $("meta-hints").textContent = n; }
  function setStats(streak, floors, timeStr) {
    $("stat-streak").textContent = streak;
    $("stat-floors").textContent = floors;
    $("stat-time").textContent = timeStr;
  }
  function setMode(mode, note) {
    $("tab-daily").classList.toggle("active", mode === "daily");
    $("tab-endless").classList.toggle("active", mode === "endless");
    $("mode-note").textContent = note;
  }
  function setSubmitEnabled(on) { $("btn-submit").disabled = !on; }

  function showHowTo() { $("howto").hidden = false; }
  function hideHowTo() { $("howto").hidden = true; }

  function showEnd(o) {
    $("end-title").textContent = o.title;
    $("end-stars").textContent = o.stars;
    $("end-detail").textContent = o.detail;
    $("end-share").textContent = o.share;
    $("btn-next").style.display = o.hasNext ? "" : "none";
    $("endpanel").hidden = false;
  }
  function hideEnd() { $("endpanel").hidden = true; }
  function endVisible() { return !$("endpanel").hidden; }

  // Wire every control once. `h` carries the game.js callbacks.
  function init(h) {
    var kb = $("keyboard");
    var html = "";
    for (var r = 0; r < KB_ROWS.length; r++) {
      html += '<div class="kb-row">';
      var row = KB_ROWS[r];
      for (var i = 0; i < row.length; i++) {
        html += '<button type="button" class="kb-key" data-k="' + row[i] + '">'
          + row[i].toUpperCase() + "</button>";
      }
      if (r === 2) {
        html += '<button type="button" class="kb-key wide" data-k="back">⌫ 删除</button>';
        html += '<button type="button" class="kb-key wide" data-k="enter">↵ 提交</button>';
      }
      html += "</div>";
    }
    kb.innerHTML = html;
    kb.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-k]");
      if (!b) return;
      var k = b.getAttribute("data-k");
      if (k === "back") h.onBackspace();
      else if (k === "enter") h.onSubmit();
      else h.onLetter(k);
    });
    document.addEventListener("keydown", function (ev) {
      if (!$("howto").hidden || !$("endpanel").hidden) {
        if (ev.key === "Escape") { h.onCloseOverlays(); }
        return;
      }
      if (/^[a-zA-Z]$/.test(ev.key)) h.onLetter(ev.key.toLowerCase());
      else if (ev.key === "Backspace") { ev.preventDefault(); h.onBackspace(); }
      else if (ev.key === "Enter") { ev.preventDefault(); h.onSubmit(); }
    });
    $("btn-submit").addEventListener("click", h.onSubmit);
    $("btn-hint").addEventListener("click", h.onHint);
    $("btn-undo").addEventListener("click", h.onUndo);
    $("btn-restart").addEventListener("click", h.onRestart);
    $("btn-share").addEventListener("click", h.onShare);
    $("btn-howto").addEventListener("click", showHowTo);
    $("btn-howto-close").addEventListener("click", hideHowTo);
    $("btn-sound").addEventListener("click", h.onToggleSound);
    $("tab-daily").addEventListener("click", function () { h.onMode("daily"); });
    $("tab-endless").addEventListener("click", function () { h.onMode("endless"); });
    $("btn-copy-share").addEventListener("click", h.onShare);
    $("btn-next").addEventListener("click", h.onNext);
    $("btn-end-close").addEventListener("click", hideEnd);
  }

  function setSoundLabel(on) {
    var b = $("btn-sound");
    b.textContent = on ? "音效：开" : "音效：关";
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }

  window.TowerUI = {
    init: init,
    renderTower: renderTower,
    renderFloor: renderFloor,
    setFeedback: setFeedback,
    setHints: setHints,
    setStats: setStats,
    setMode: setMode,
    setSubmitEnabled: setSubmitEnabled,
    showHowTo: showHowTo,
    hideHowTo: hideHowTo,
    showEnd: showEnd,
    hideEnd: hideEnd,
    endVisible: endVisible,
    setSoundLabel: setSoundLabel,
  };
})();
