/* Silly Suds Press: Wibble-Wobble Play Corner (monthly rotating activity).
 * PROOF OF CONCEPT: the socks below are simple placeholder drawings. Replace with approved character artwork before production.
 * To rotate: add an entry to ACTIVITIES with a start month (YYYY-MM). The newest entry whose start month
 * has arrived is shown. Keep at least one entry.
 * Privacy (COPPA): no accounts, names, scores, cookies, storage, analytics or network requests in games. Keep it that way.
 */
(function () {
  var ACTIVITIES = [
    {
      start: "2026-12",
      month: "December",
      title: "Sock Match",
      intro: "Every sock needs its matching pair! Flip two socks at a time and find all the pairs.",
      type: "memory",
      pairs: [
        { color: "#2fb3b0", pattern: "stripes", label: "teal striped sock" },
        { color: "#6a2c91", pattern: "dots", label: "purple polka-dot sock" },
        { color: "#f39a2b", pattern: "plain", label: "orange sock" },
        { color: "#f7c936", pattern: "stripes", label: "yellow striped sock" },
        { color: "#e4513f", pattern: "dots", label: "red polka-dot sock" },
        { color: "#5bb55a", pattern: "plain", label: "green sock" }
      ]
    }
  ];

  var now = new Date(), ym = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  var current = ACTIVITIES.filter(function (a) { return a.start <= ym; }).pop() || ACTIVITIES[0];

  function sockSVG(p) {
    var id = "p" + Math.random().toString(36).slice(2, 8), defs = "", fill = p.color;
    if (p.pattern === "stripes") {
      defs = '<pattern id="' + id + '" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="' + p.color + '"/><rect width="12" height="5" fill="#fff" opacity=".55"/></pattern>';
      fill = "url(#" + id + ")";
    } else if (p.pattern === "dots") {
      defs = '<pattern id="' + id + '" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="' + p.color + '"/><circle cx="7" cy="7" r="3" fill="#fff" opacity=".7"/></pattern>';
      fill = "url(#" + id + ")";
    }
    return '<svg viewBox="0 0 64 80" aria-hidden="true" focusable="false"><defs>' + defs + '</defs>' +
      '<path d="M20 4h24v38c0 4 2 6 6 9l6 5c6 5 6 14-1 18-5 3-11 2-15-2L24 58c-3-3-4-6-4-10z" fill="' + fill + '" stroke="#3a1f5d" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<rect x="18" y="2" width="28" height="10" rx="3" fill="#fff" stroke="#3a1f5d" stroke-width="2.5"/>' +
      '<path d="M22 7h20" stroke="#3a1f5d" stroke-width="1.5" stroke-dasharray="3 3"/></svg>';
  }

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function memory(root, act) {
    var status = root.querySelector("[data-status]"), grid = root.querySelector("[data-grid]"), again = root.querySelector("[data-again]");
    var first = null, lock = false, found = 0, tries = 0, size = 3;
    root.querySelectorAll("[data-size]").forEach(function (b) {
      b.addEventListener("click", function () {
        size = +b.getAttribute("data-size");
        root.querySelectorAll("[data-size]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        deal();
      });
    });
    function deal() {
      var pairs = act.pairs.slice(0, size);
      grid.className = "memory" + (size === 3 ? " three" : "");
      grid.innerHTML = ""; first = null; lock = false; found = 0; tries = 0;
      status.textContent = "Find all " + pairs.length + " pairs.";
      again.hidden = true;
      var deck = shuffle(pairs.concat(pairs).map(function (p, i) { return { p: p, k: p.label }; }));
      deck.forEach(function (c, i) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "flip";
        b.setAttribute("aria-label", "Card " + (i + 1) + ", face down");
        b.innerHTML = '<span class="back" aria-hidden="true"></span><span class="face">' + sockSVG(c.p) + '</span>';
        b.addEventListener("click", function () {
          if (lock || b.classList.contains("up")) return;
          b.classList.add("up"); b.setAttribute("aria-label", "Card " + (i + 1) + ", " + c.k);
          if (!first) { first = { b: b, c: c }; return; }
          tries++;
          if (first.c.k === c.k) {
            b.classList.add("done"); first.b.classList.add("done");
            b.disabled = first.b.disabled = true; found++; first = null;
            status.textContent = found === pairs.length ? "You matched every sock! Hooray!" : "A match! " + (pairs.length - found) + " to go.";
            if (found === pairs.length) { again.hidden = false; again.focus(); }
          } else {
            lock = true; var f = first; first = null;
            status.textContent = "Not a match. Try again!";
            setTimeout(function () {
              [b, f.b].forEach(function (x, n) { x.classList.remove("up"); });
              b.setAttribute("aria-label", "Card " + (i + 1) + ", face down");
              f.b.setAttribute("aria-label", f.b.getAttribute("aria-label").replace(/, .*$/, ", face down"));
              lock = false;
            }, 900);
          }
        });
        grid.appendChild(b);
      });
    }
    again.addEventListener("click", deal);
    deal();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-activity]");
    if (!root) return;
    root.querySelector("[data-month]").textContent = current.month + "'s activity";
    root.querySelector("[data-title]").textContent = current.title;
    root.querySelector("[data-intro]").textContent = current.intro;
    if (current.type === "memory") memory(root, current);
  });
})();
