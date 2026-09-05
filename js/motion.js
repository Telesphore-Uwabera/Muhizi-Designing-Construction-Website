(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAULT_IO = { rootMargin: "0px 0px 8% 0px", threshold: 0.01 };

  function isAboveFold(el) {
    var rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
  }

  function isInViewport(el) {
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return rect.top < vh * 0.98 && rect.bottom > vh * 0.02;
  }

  function observeVisible(nodes, className, options) {
    if (!nodes.length) return;
    var pending = [];
    nodes.forEach(function (el) {
      if (el.classList.contains(className)) return;
      if (isAboveFold(el) || isInViewport(el)) {
        el.classList.add(className);
      } else {
        pending.push(el);
      }
    });
    if (!pending.length) return;
    var opts = options || DEFAULT_IO;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add(className);
          io.unobserve(entry.target);
        }
      });
    }, opts);
    pending.forEach(function (el) {
      io.observe(el);
    });
  }

  /** Unhide any motion targets stuck at opacity 0 (IO miss, dynamic content, etc.) */
  function revealFallback() {
    var selectors = [
      ".reveal",
      ".reveal-left",
      ".reveal-right",
      ".reveal-scale",
      ".reveal-stagger",
      ".reveal-rise-slow",
      ".reveal-tilt",
      ".bento-reveal",
      ".km-about-left",
      ".km-about-right",
      ".km-subpage-hero",
      ".km-service-card.km-service-flip",
      ".km-contact-wrap.km-contact-spring",
      ".km-materials-carousel-section.km-materials-slide-in",
      ".km-gallery-grid-cell.km-gallery-zoom-blur",
      ".km-ceo-section .km-ceo-reveal--intro",
      ".km-ceo-section .km-ceo-reveal--portrait",
      ".km-ceo-section .km-ceo-reveal--pillars",
    ];
    document.querySelectorAll(selectors.join(",")).forEach(function (el) {
      if (isInViewport(el)) {
        el.classList.add("is-visible");
        el.classList.add("is-inview");
      }
    });
    document.querySelectorAll(".km-site-footer.km-footer-reveal").forEach(function (footer) {
      if (isInViewport(footer)) {
        footer.classList.add("is-inview");
      }
    });
  }

  function initReveals() {
    if (reduceMotion) {
      document
        .querySelectorAll(
          ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-stagger, .reveal-rise-slow, .reveal-tilt"
        )
        .forEach(function (el) {
          el.classList.add("is-visible");
        });
      return;
    }
    observeVisible(
      document.querySelectorAll(
        ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-stagger, .reveal-rise-slow, .reveal-tilt"
      ),
      "is-visible"
    );
  }

  function initBentoReveal() {
    if (reduceMotion) return;
    observeVisible(document.querySelectorAll(".bento-reveal"), "is-visible", {
      threshold: 0.08,
      rootMargin: "0px 0px 5% 0px",
    });
  }

  function initAboutSplitSlide() {
    if (reduceMotion) return;
    observeVisible(
      document.querySelectorAll(".km-about-left, .km-about-right"),
      "is-visible"
    );
  }

  function initGalleryZoomBlur() {
    if (reduceMotion) return;
    var cells = document.querySelectorAll(".km-gallery-grid-cell:not(.km-gallery-zoom-blur)");
    if (!cells.length) return;
    cells.forEach(function (cell, i) {
      cell.classList.add("km-gallery-zoom-blur");
      cell.style.setProperty("--km-gallery-i", String(i));
    });
    observeVisible(cells, "is-visible");
  }

  function initSubpageHeroSkew() {
    if (reduceMotion) return;
    var heroes = document.querySelectorAll(".page-site:not(.page-home) .km-subpage-hero");
    heroes.forEach(function (hero) {
      hero.classList.add("is-visible");
    });
    observeVisible(heroes, "is-visible", { threshold: 0.05, rootMargin: "0px 0px 0px 0px" });
  }

  function initServiceFlip() {
    if (reduceMotion) return;
    var cards = document.querySelectorAll(".km-service-card");
    cards.forEach(function (card, i) {
      card.classList.add("km-service-flip");
      card.style.setProperty("--km-item-i", String(i));
    });
    observeVisible(cards, "is-visible");
  }

  function initContactSpring() {
    if (reduceMotion) return;
    var wrap = document.querySelector(".km-contact-wrap");
    if (!wrap) return;
    wrap.classList.add("km-contact-spring");
    wrap.classList.remove("reveal");
    if (isInViewport(wrap)) {
      wrap.classList.add("is-visible");
    }
    observeVisible([wrap], "is-visible", { threshold: 0.05 });
  }

  function markCeoRevealed(el) {
    el.classList.add("is-inview");
    el.classList.add("is-visible");
  }

  /** CEO block on inner pages (about, etc.); homepage uses km-ceo-scroll.js */
  function initCeoSectionReveal() {
    var section = document.querySelector(".km-ceo-section");
    if (!section) return;

    var nodes = section.querySelectorAll(
      ".km-ceo-reveal--intro, .km-ceo-reveal--portrait, .km-ceo-reveal--pillars"
    );
    if (!nodes.length) return;

    if (document.body.classList.contains("page-home") && section.id === "ceo-remarks") {
      return;
    }

    if (reduceMotion) {
      nodes.forEach(markCeoRevealed);
      return;
    }

    var pending = [];
    nodes.forEach(function (el) {
      if (el.classList.contains("is-inview")) return;
      if (isAboveFold(el) || isInViewport(el)) {
        markCeoRevealed(el);
      } else {
        pending.push(el);
      }
    });

    if (!pending.length) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            markCeoRevealed(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 10% 0px", threshold: 0.08 }
    );
    pending.forEach(function (el) {
      io.observe(el);
    });
  }

  function initMaterialsSlide() {
    if (reduceMotion) return;
    var section = document.querySelector(".km-materials-carousel-section");
    if (!section) return;
    section.classList.add("km-materials-slide-in");
    if (isInViewport(section)) {
      section.classList.add("is-visible");
    }
    observeVisible([section], "is-visible", { threshold: 0.05 });
  }

  function initFooterReveal() {
    var footer = document.querySelector(".km-site-footer");
    if (!footer) return;

    footer.classList.add("km-footer-reveal");
    footer.classList.add("is-inview");

    if (reduceMotion) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            footer.classList.add("is-inview");
          }
        });
      },
      { root: null, rootMargin: "0px 0px 0px 0px", threshold: 0.05 }
    );
    io.observe(footer);
  }

  function initHeaderScroll() {
    var header = document.querySelector(".header_section");
    if (!header) return;
    var scrollThreshold = 48;

    var onScroll = function () {
      var compact = window.scrollY > scrollThreshold;
      if (compact) {
        header.classList.add("md-header-scrolled", "km-header-compact");
        document.documentElement.classList.add("km-header-compact");
        document.body.classList.add("km-header-compact");
      } else {
        header.classList.remove("md-header-scrolled", "km-header-compact");
        document.documentElement.classList.remove("km-header-compact");
        document.body.classList.remove("km-header-compact");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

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

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", apply);
    } else {
      mq.addListener(apply);
    }

    apply();
    window.addEventListener("scroll", apply, { passive: true });
  }

  function initNavbarFooterAvoidance() {
    var header = document.querySelector(".header_section");
    var footer = document.querySelector(".km-site-footer");
    if (!header || !footer) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && window.scrollY > 120) {
            header.classList.add("header-hidden");
          } else {
            header.classList.remove("header-hidden");
          }
        });
      },
      { root: null, rootMargin: "0px", threshold: 0.12 }
    );

    io.observe(footer);
  }

  var fallbackTimer;
  function scheduleRevealFallback() {
    if (fallbackTimer) clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(revealFallback, 120);
  }

  /**
   * initInnerPageAnimations
   * Registers IntersectionObserver for every per-section animation target
   * defined in km-page-animations.css. Each group uses a distinct entrance.
   */
  function initInnerPageAnimations() {
    if (reduceMotion) return;

    var IO_OPTS = { rootMargin: "0px 0px -6% 0px", threshold: 0.06 };
    var IO_FAST = { rootMargin: "0px 0px -4% 0px", threshold: 0.04 };

    function observe(selector, opts) {
      observeVisible(document.querySelectorAll(selector), "is-visible", opts || IO_OPTS);
    }

    /* Hero containers */
    observe(".km-subpage-hero .container");
    observe(".km-page-hero .container");

    /* About */
    observe(".km-about-left");
    observe(".km-about-right");
    observe(".km-about-intro__pull");
    observe(".km-about-pillar");

    /* Service */
    observe(".km-service-intro-band .row");
    observe(".km-service-showcase__head");
    observe(".km-service-card");
    observe(".km-service-cta-band .reveal");

    /* Contact */
    observe(".km-contact-panel");
    observe(".km-contact-form-card");
    observe(".km-contact-faq details", IO_FAST);

    /* Architecture */
    observe(".km-arch-gallery-section .heading_container");
    observe(".km-arch-filters__btn", IO_FAST);

    /* Materials */
    observe(".km-materials-carousel__stack");
    observe(".km-material-tile", IO_FAST);
    observe(".km-subpage-hero--tail .container");

    /* CTA band items on About */
    observe(".km-about-cta-band .reveal");
  }

  /** Detect headless / screenshot bots that don't animate — skip km-motion-on for them */
  function isHeadless() {    try {
      // Netlify screenshot bot and most crawlers set navigator.webdriver,
      // have no real GPU, or send a headless UA string.
      if (navigator.webdriver) return true;
      var ua = (navigator.userAgent || "").toLowerCase();
      if (/headless|prerender|googlebot|bingbot|slurp|duckduck|facebot|twitterbot|linkedinbot|whatsapp|telegrambot|applebot/.test(ua)) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function boot() {
    if (!reduceMotion && !isHeadless()) {
      document.documentElement.classList.add("km-motion-on");
    }

    initReveals();
    initBentoReveal();
    initAboutSplitSlide();
    initCeoSectionReveal();
    initGalleryZoomBlur();
    initSubpageHeroSkew();
    initServiceFlip();
    initContactSpring();
    initMaterialsSlide();
    initFooterReveal();
    initHeaderScroll();
    initNavBrandCompact();
    initNavbarFooterAvoidance();
    initInnerPageAnimations();   /* ← per-section animations on inner pages */

    revealFallback();
    scheduleRevealFallback();

    window.addEventListener("scroll", scheduleRevealFallback, { passive: true });
    window.addEventListener("resize", scheduleRevealFallback, { passive: true });
    window.addEventListener("load", revealFallback);
  }

  window.MuhiziMotion = {
    initGalleryZoomBlur: initGalleryZoomBlur,
    revealFallback: revealFallback,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
