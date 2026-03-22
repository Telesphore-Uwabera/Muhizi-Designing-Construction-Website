(function () {
  "use strict";

  var cards = document.querySelectorAll(".page-service .km-service-card");
  if (!cards.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function tick() {
    var vh = window.innerHeight;
    cards.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var mid = r.top + r.height * 0.45;
      var t = 1 - mid / (vh + r.height * 0.5);
      t = Math.max(0, Math.min(1, t));
      el.style.setProperty("--km-scroll", t.toFixed(4));
    });
  }

  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", tick, { passive: true });
  tick();
})();
