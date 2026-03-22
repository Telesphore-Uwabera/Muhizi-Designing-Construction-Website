(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReveals() {
    if (reduceMotion) return;
    var nodes = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-stagger, .reveal-rise-slow, .reveal-tilt"
    );
    if (!nodes.length) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    nodes.forEach(function (el) {
      io.observe(el);
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector(".header_section");
    if (!header) return;

    var onScroll = function () {
      if (window.scrollY > 24) {
        header.classList.add("md-header-scrolled");
      } else {
        header.classList.remove("md-header-scrolled");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /** Large viewports only: collapse wordmark after light scroll (logo stays). */
  function initNavBrandCompact() {
    var header = document.querySelector(".header_section");
    if (!header) return;
    var mq = window.matchMedia("(min-width: 992px)");
    var threshold = 56;

    function apply() {
      if (!mq.matches) {
        header.classList.remove("km-nav-compact-brand");
        return;
      }
      if (window.scrollY > threshold) {
        header.classList.add("km-nav-compact-brand");
      } else {
        header.classList.remove("km-nav-compact-brand");
      }
    }

    function onMq() {
      apply();
    }

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onMq);
    } else {
      mq.addListener(onMq);
    }

    apply();
    window.addEventListener("scroll", apply, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initReveals();
      initHeaderScroll();
      initNavBrandCompact();
    });
  } else {
    initReveals();
    initHeaderScroll();
    initNavBrandCompact();
  }
})();
