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

  // Non-home pages: alternate section-level motion so each block feels distinct.
  function initSectionFlowMotion() {
    if (reduceMotion) return;
    var page = document.body;
    if (!page || page.classList.contains("page-home")) return;

    var sections = document.querySelectorAll(
      "section, .main.km-drift-bg, .team_section.layout_padding, main.container, .km-service-showcase, .km-contact-wrap, .km-about-intro, .km-about-pillars, .km-about-ceo"
    );
    if (!sections.length) return;

    var patterns = ["lift", "slide-left", "slide-right", "tilt"];
    var staged = [];
    for (var i = 0; i < sections.length; i++) {
      var el = sections[i];
      if (el.classList.contains("km-site-footer")) continue;
      if (el.closest(".km-site-footer")) continue;
      if (el.classList.contains("hero_area")) continue;
      if (el.classList.contains("km-subpage-hero")) continue;
      if (el.classList.contains("km-materials-carousel-section")) continue;

      el.classList.add("km-scroll-section");
      el.classList.add("km-scroll-section--" + patterns[staged.length % patterns.length]);
      el.style.setProperty("--km-flow-delay", ((staged.length % 6) * 0.06).toFixed(2) + "s");

      // Per-item stagger index for richer sub-element choreography.
      var subItems = el.querySelectorAll(
        ".km-contact-item, .km-contact-btn, .km-contact-faq details, .km-service-card, .km-about-pillar, .km-value-card"
      );
      for (var j = 0; j < subItems.length; j++) {
        subItems[j].style.setProperty("--km-item-i", String(j));
      }
      staged.push(el);
    }

    if (!staged.length) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            io.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );

    staged.forEach(function (el) {
      io.observe(el);
    });
  }

  function initFooterReveal() {
    if (reduceMotion) return;
    var footer = document.querySelector(".km-site-footer");
    if (!footer) return;

    footer.classList.add("km-footer-reveal");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            footer.classList.add("is-inview");
            io.disconnect();
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    io.observe(footer);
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

  /** Hide navbar when footer is visible to avoid overlap. */
  function initNavbarFooterAvoidance() {
    var header = document.querySelector(".header_section");
    var footer = document.querySelector(".km-site-footer");
    if (!header || !footer) return;

    // Only apply on larger screens if desired, but here we apply generally 
    // and let the CSS transition handle it. 
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            header.classList.add("header-hidden");
          } else {
            header.classList.remove("header-hidden");
          }
        });
      },
      { root: null, rootMargin: "0px", threshold: 0.08 }
    );

    io.observe(footer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initReveals();
      initSectionFlowMotion();
      initFooterReveal();
      initHeaderScroll();
      initNavBrandCompact();
      initNavbarFooterAvoidance();
    });
  } else {
    initReveals();
    initSectionFlowMotion();
    initFooterReveal();
    initHeaderScroll();
    initNavBrandCompact();
    initNavbarFooterAvoidance();
  }
})();
