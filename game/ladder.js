// ladder.js — the word-ladder engine: neighbours, BFS solving, par and
// step validation. Pure logic, no DOM. Every puzzle the game offers is
// picked through these functions, so every floor is solvable by design.
(function () {
  "use strict";

  // How many positions differ between two same-length words.
  function diffCount(a, b) {
    var n = 0;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
    return n;
  }

  // All words one letter away from `word`, never touching the locked slot.
  // `set` is a Set of the legal words of this length.
  function neighbours(word, set, locked) {
    var out = [];
    for (var i = 0; i < word.length; i++) {
      if (i === locked) continue;
      for (var c = 97; c <= 122; c++) {
        var ch = String.fromCharCode(c);
        if (ch === word[i]) continue;
        var v = word.slice(0, i) + ch + word.slice(i + 1);
        if (set.has(v)) out.push(v);
      }
    }
    return out;
  }

  // BFS from `start` over `words` with the locked slot frozen.
  // Returns a map word -> fewest steps from start (start itself is 0).
  function bfsDistances(start, words, locked) {
    var set = new Set(words);
    var dist = {};
    dist[start] = 0;
    var queue = [start];
    var head = 0;
    while (head < queue.length) {
      var cur = queue[head++];
      var ns = neighbours(cur, set, locked);
      for (var i = 0; i < ns.length; i++) {
        if (dist[ns[i]] === undefined) {
          dist[ns[i]] = dist[cur] + 1;
          queue.push(ns[i]);
        }
      }
    }
    return dist;
  }

  // One shortest path from start to target (inclusive), or null.
  function shortestPath(start, target, words, locked) {
    if (start === target) return [start];
    var set = new Set(words);
    var prev = {};
    prev[start] = null;
    var queue = [start];
    var head = 0;
    while (head < queue.length) {
      var cur = queue[head++];
      var ns = neighbours(cur, set, locked);
      for (var i = 0; i < ns.length; i++) {
        if (prev[ns[i]] === undefined) {
          prev[ns[i]] = cur;
          if (ns[i] === target) {
            var path = [target];
            var node = target;
            while (prev[node] !== null) {
              node = prev[node];
              path.unshift(node);
            }
            return path;
          }
          queue.push(ns[i]);
        }
      }
    }
    return null;
  }

  // Check one typed step against the rules. Returns { ok, reason } where
  // reason is one of: ok, wrong-length, not-a-word, same-word,
  // locked-letter, too-many-changes.
  function validateStep(current, guess, wordSet, locked) {
    if (guess.length !== current.length) return { ok: false, reason: "wrong-length" };
    if (guess === current) return { ok: false, reason: "same-word" };
    if (locked >= 0 && guess[locked] !== current[locked]) {
      return { ok: false, reason: "locked-letter" };
    }
    if (diffCount(current, guess) !== 1) {
      return { ok: false, reason: "too-many-changes" };
    }
    if (!wordSet.has(guess)) return { ok: false, reason: "not-a-word" };
    return { ok: true, reason: "ok" };
  }

  // Stars from steps taken against par: par or better is 3, par+1 is 2,
  // anything more is 1. Finishing is always at least 1 star.
  function starsFor(steps, par) {
    if (steps <= par) return 3;
    if (steps === par + 1) return 2;
    return 1;
  }

  // Human-readable feedback for a failed step, naming the exact rule.
  function reasonText(reason, locked) {
    switch (reason) {
      case "wrong-length": return "长度不对：请输入相同字母数的单词。";
      case "same-word": return "和当前词一模一样，换一个字母试试。";
      case "locked-letter": return "第 " + (locked + 1) + " 个字母被锁住了，本层不能改它。";
      case "too-many-changes": return "一次只能改一个字母，你改了不止一个。";
      case "not-a-word": return "词库里没有这个词，换一个真词试试。";
      default: return "";
    }
  }

  window.WordLadder = {
    diffCount: diffCount,
    neighbours: neighbours,
    bfsDistances: bfsDistances,
    shortestPath: shortestPath,
    validateStep: validateStep,
    starsFor: starsFor,
    reasonText: reasonText,
  };
})();
