/**
 * Scroll-linked overlap: projects gallery slides up over CEO remarks while scrolling down,
 * and moves back (revealing CEO) while scrolling up. Homepage only.
 */
(function () {
  "use strict";

  var ceo = document.querySelector(".page-home .km-ceo-section");
  var gallery = document.querySelector(".page-home .km-projects-gallery");
  if (!ceo || !gallery) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var ticking = false;

  function maxOverlapPx() {
    var vh = window.innerHeight || 1;
    var h = ceo.offsetHeight || vh;
    return Math.min(vh * 0.68, h * 0.92);
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight || 1;
    var ceoRect = ceo.getBoundingClientRect();
    var maxO = maxOverlapPx();

    /*
     * p = 0: CEO still dominates (bottom of CEO near / below viewport).
     * p = 1: CEO mostly scrolled away upward — gallery fully “lifted” over that band.
     */
    var x0 = vh * 0.9;
    var x1 = vh * 0.08;
    var span = x0 - x1;
    var p = span > 0 ? (x0 - ceoRect.bottom) / span : 0;
    p = Math.max(0, Math.min(1, p));
    /* Slight ease — more lift in the second half of the scroll band */
    p = 1 - Math.pow(1 - p, 1.15);

    var overlap = p * maxO;
    gallery.style.setProperty("--km-gallery-overlap", overlap.toFixed(1) + "px");
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
})();
