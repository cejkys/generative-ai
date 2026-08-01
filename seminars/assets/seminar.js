/* =============================================================
   Generativní AI — Seminar interactions
   Standard script for all seminars/seminar_*.html pages.
   - Global OS switch: pick Windows / macOS / Ubuntu once and the
     whole page adapts. Choice persists across pages (localStorage).
   - Copy buttons on code blocks.
   - Reading progress bar.
   ============================================================= */
(function () {
  "use strict";

  var KEY = "genai-seminar-os";
  var VALID = ["windows", "macos", "ubuntu"];

  /* ---- OS detection fallback ---- */
  function detectOS() {
    var p = (navigator.platform || "") + " " + (navigator.userAgent || "");
    if (/Win/i.test(p)) return "windows";
    if (/Mac|iPhone|iPad/i.test(p)) return "macos";
    return "ubuntu";
  }

  function currentOS() {
    var saved;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    return VALID.indexOf(saved) > -1 ? saved : detectOS();
  }

  function setOS(os) {
    if (VALID.indexOf(os) === -1) return;
    document.body.setAttribute("data-os", os);
    try { localStorage.setItem(KEY, os); } catch (e) {}
    document.querySelectorAll(".os-switch__btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.os === os));
    });
  }

  /* ---- Wire up ---- */
  document.addEventListener("DOMContentLoaded", function () {
    setOS(currentOS());

    document.querySelectorAll(".os-switch__btn").forEach(function (btn) {
      btn.addEventListener("click", function () { setOS(btn.dataset.os); });
    });

    /* Copy buttons */
    document.querySelectorAll(".code").forEach(function (block) {
      var btn = block.querySelector(".code__copy");
      var pre = block.querySelector("pre");
      if (!btn || !pre) return;
      btn.addEventListener("click", function () {
        var text = pre.innerText.replace(/ /g, " ");
        navigator.clipboard.writeText(text).then(function () {
          var label = btn.querySelector(".code__copy-label");
          var prev = label ? label.textContent : "";
          btn.classList.add("copied");
          if (label) label.textContent = "Copied";
          setTimeout(function () {
            btn.classList.remove("copied");
            if (label) label.textContent = prev || "Copy";
          }, 1600);
        });
      });
    });

    /* Reading progress */
    var bar = document.querySelector(".progress");
    if (bar) {
      var update = function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      };
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      update();
    }
  });
})();
