/**
 * CEO remarks: reveal copy blocks in sequence as the section moves through the viewport.
 * Homepage only (.page-home #ceo-remarks).
 */
(function () {
  "use strict";

  var section = document.querySelector(".page-home #ceo-remarks");
  if (!section) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var selectors = [
    ".km-ceo-reveal--intro",
    ".km-ceo-reveal--portrait",
    ".km-ceo-reveal--quote",
    ".km-ceo-reveal--body",
    ".km-ceo-reveal--pillars",
  ];

  function setAllVisible() {
    selectors.forEach(function (sel) {
      var el = section.querySelector(sel);
      if (el) el.classList.add("is-inview");
    });
  }

  if (reduce) {
    setAllVisible();
    return;
  }

  var els = selectors
    .map(function (sel) {
      return section.querySelector(sel);
    })
    .filter(Boolean);

  if (!els.length) return;

  /* Intro + portrait unlock together so stacked mobile layout (portrait first) is not an empty block. */
  var thresholds = [0.06, 0.06, 0.28, 0.46, 0.6];
  var ticking = false;

  function progress() {
    var r = section.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    var start = vh * 0.92;
    var end = vh * 0.2;
    var range = start - end;
    if (range <= 0) return 0;
    var p = (start - r.top) / range;
    return Math.min(1, Math.max(0, p));
  }

  function update() {
    ticking = false;
    var p = progress();
    for (var i = 0; i < els.length; i++) {
      if (p >= (thresholds[i] !== undefined ? thresholds[i] : 0.5 + i * 0.1)) {
        els[i].classList.add("is-inview");
      }
    }
  }

  function onScrollOrResize() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
})();
