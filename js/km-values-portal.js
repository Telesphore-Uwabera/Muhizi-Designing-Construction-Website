(function () {
  "use strict";

  if (!document.body.classList.contains("page-home")) return;

  var scenes = document.querySelectorAll(".km-value-scene[data-km-scene]");
  if (!scenes.length) return;

  for (var si = 0; si < scenes.length; si++) {
    scenes[si]._portal = scenes[si].querySelector(".km-value-scene__portal");
  }

  function enableStaticScenes() {
    for (var j = 0; j < scenes.length; j++) {
      scenes[j].classList.add("km-value-scene--static");
      if (scenes[j]._portal) {
        scenes[j]._portal.style.clipPath = "none";
        scenes[j]._portal.style.webkitClipPath = "none";
      }
      scenes[j].style.setProperty("--content-op", "1");
      scenes[j].style.setProperty("--content-y", "0px");
    }
  }

  function disableStaticScenes() {
    for (var k = 0; k < scenes.length; k++) {
      scenes[k].classList.remove("km-value-scene--static");
    }
  }

  var ioStack = null;

  /** After section is in view, wait before playing entrance (keeps panels hidden until scroll + delay). */
  var COMPACT_REVEAL_DELAY_MS = 2000;

  function clearSceneRevealTimer(scene) {
    if (scene._kmRevealTimer) {
      clearTimeout(scene._kmRevealTimer);
      scene._kmRevealTimer = null;
    }
  }

  function scheduleSceneReveal(scene) {
    clearSceneRevealTimer(scene);
    scene._kmRevealTimer = setTimeout(function () {
      scene._kmRevealTimer = null;
      scene.classList.add("km-value-scene--io-visible");
    }, COMPACT_REVEAL_DELAY_MS);
  }

  function stopCompactStackObserver() {
    if (ioStack) {
      ioStack.disconnect();
      ioStack = null;
    }
    for (var r = 0; r < scenes.length; r++) {
      clearSceneRevealTimer(scenes[r]);
      scenes[r].classList.remove("km-value-scene--io-visible");
    }
  }

  /** One-time fade/slide when each panel crosses the viewport (compact only; no scroll-scrub). */
  function startCompactStackObserver() {
    stopCompactStackObserver();
    if (!("IntersectionObserver" in window)) {
      for (var z = 0; z < scenes.length; z++) {
        scheduleSceneReveal(scenes[z]);
      }
      return;
    }
    ioStack = new IntersectionObserver(
      function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            scheduleSceneReveal(entries[e].target);
            ioStack.unobserve(entries[e].target);
          }
        }
      },
      {
        root: null,
        /* Bottom inset helps card 04 fire before it sits flush with the next section */
        rootMargin: "-2% 0px 8% 0px",
        threshold: [0, 0.08, 0.18],
      }
    );
    for (var s = 0; s < scenes.length; s++) {
      if (scenes[s].classList.contains("km-value-scene--static")) {
        ioStack.observe(scenes[s]);
      }
    }
    /* IO sometimes skips elements already on screen at load — same delay applies */
    requestAnimationFrame(function () {
      var vh = window.innerHeight || 0;
      for (var t = 0; t < scenes.length; t++) {
        if (!scenes[t].classList.contains("km-value-scene--static")) continue;
        if (scenes[t].classList.contains("km-value-scene--io-visible")) continue;
        var rect = scenes[t].getBoundingClientRect();
        if (rect.top < vh * 0.9 && rect.bottom > vh * 0.08) {
          scheduleSceneReveal(scenes[t]);
          ioStack.unobserve(scenes[t]);
        }
      }
    });
  }

  var mqCompact = window.matchMedia("(max-width: 991.98px)");
  var mqReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (mqReduceMotion.matches) {
    enableStaticScenes();
    return;
  }

  /** 0–1 from smoothed radius state (matches former 10% → 142% circle) */
  function openNormalized(sPct, compact) {
    var o = (sPct - 10) / 132;
    o = Math.max(0, Math.min(1, o));
    /* Compact: open the mask sooner so content isn’t trapped in a tiny window while most of the viewport stays black. */
    if (compact) {
      o = Math.min(1, o * 1.38);
    }
    return o;
  }

  /**
   * Scroll-driven mask: circle, ellipse, rhombus (diamond), or 5-point star.
   * Near full open, use none so rectangles (diamond/star) don’t leave corner gaps.
   */
  function clipPathFor(shape, open, compact) {
    if (open >= 0.93) return "none";
    var gSpan = compact ? 102 : 124;
    var g = 8 + open * gSpan;
    var s = (shape || "circle").toLowerCase();
    if (s === "none") return "none";
    if (s === "ellipse") {
      var ex = compact ? 0.92 : 1.06;
      var ey = compact ? 0.62 : 0.7;
      return "ellipse(" + (g * ex).toFixed(2) + "% " + (g * ey).toFixed(2) + "% at 50% 45%)";
    }
    if (s === "rhombus" || s === "diamond") {
      var half = compact ? 36 : 50;
      var o = half * open;
      return (
        "polygon(50% " +
        (50 - o).toFixed(2) +
        "%," +
        (50 + o).toFixed(2) +
        "% 50%,50% " +
        (50 + o).toFixed(2) +
        "%," +
        (50 - o).toFixed(2) +
        "% 50%)"
      );
    }
    if (s === "star") {
      var cx = 50;
      var cy = 45;
      /* Smaller star on narrow screens — less of the viewport washed out by one shape. */
      var R = (compact ? 40 : 58) * open;
      var r = R * 0.42;
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + (i * Math.PI) / 5;
        var rad = i % 2 === 0 ? R : r;
        var x = cx + rad * Math.cos(ang);
        var y = cy + rad * Math.sin(ang);
        pts.push(x.toFixed(2) + "% " + y.toFixed(2) + "%");
      }
      return "polygon(" + pts.join(",") + ")";
    }
    return "circle(" + g.toFixed(2) + "% at 50% 45%)";
  }

  function applyPortalClip(scene) {
    var portal = scene._portal;
    if (!portal) return;
    var shape = scene.getAttribute("data-portal-shape") || "circle";
    var compact = isCompactViewport();
    var open = openNormalized(scene._sPct, compact);
    var cp = clipPathFor(shape, open, compact);
    portal.style.clipPath = cp;
    portal.style.webkitClipPath = cp;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function isCompactViewport() {
    return (window.innerWidth || 0) < 992;
  }

  function getProgress(scene) {
    var vh = window.innerHeight || 1;
    var h = scene.offsetHeight;
    var travel = Math.max(1, h - vh);
    var rect = scene.getBoundingClientRect();
    if (rect.top > vh) return 0;
    if (rect.bottom <= 0) return 1;
    /*
     * Old formula used scrolled = -rect.top, so p stayed 0 while the scene top moved from
     * viewport bottom (rect.top === vh) to viewport top (rect.top === 0). The sticky panel
     * was already full-viewport, but --scene-op stayed 0 → solid blue .km-value-scene bg.
     * Start progress as soon as the scene enters from the bottom.
     */
    var denom = Math.max(1, vh + travel - 1);
    var scrolled = vh - rect.top;
    return Math.min(1, Math.max(0, scrolled / denom));
  }

  function targetsForProgress(p, sceneIndex) {
    var e = easeOutCubic(p);
    var pct = 10 + e * 132;
    var compact = isCompactViewport();
    /* Fade in, hold, then fade out so adjacent scenes blend smoothly. */
    var overlap = sceneIndex * (compact ? 0.012 : 0.03);
    var inStart = Math.max(0, (compact ? 0.02 : 0.08) - overlap);
    var inEnd = Math.max(inStart + 0.08, compact ? 0.3 : 0.34);
    var outStart = compact ? 0.72 : 0.74;
    var outEnd = compact ? 0.96 : 0.97;
    var fadeIn = Math.max(0, Math.min(1, (p - inStart) / Math.max(0.08, inEnd - inStart)));
    var fadeOut = 1 - Math.max(0, Math.min(1, (p - outStart) / Math.max(0.08, outEnd - outStart)));
    var cProg = Math.max(0, Math.min(1, Math.min(fadeIn, fadeOut)));
    var yMax = compact ? 10 : 18;
    var cY = (1 - cProg) * yMax;
    return { pct: pct, cOp: cProg, cY: cY };
  }

  function staggerLocal(op, index, baseDelay, stepDelay) {
    var delay = baseDelay + index * stepDelay;
    var denom = Math.max(0.08, 1 - delay);
    var t = Math.max(0, Math.min(1, (op - delay) / denom));
    return easeOutCubic(t);
  }

  var lastScrollY = window.pageYOffset || 0;
  var scrollSign = 1;

  function cardTransform(ek, mod, themeDark, popBoost) {
    var sx = scrollSign;
    var tx = 0;
    var ty = 0;
    var sc = 1;
    var rz = 0;
    var b = popBoost || 1;
    if (mod === 0) {
      tx = -40 * (1 - ek) * sx * b;
      rz = -1.5 * (1 - ek) * sx * b;
    } else if (mod === 1) {
      ty = 34 * (1 - ek) * b;
      tx = 24 * (1 - ek) * sx * (themeDark ? -1 : 1) * b;
    } else {
      sc = 0.88 + 0.12 * ek;
      ty = 18 * (1 - ek) * b;
      rz = 2.5 * (1 - ek) * (themeDark ? 1 : -1) * sx * b;
    }
    return (
      "translate3d(" +
      tx.toFixed(2) +
      "px," +
      ty.toFixed(2) +
      "px,0) scale(" +
      sc.toFixed(4) +
      ") rotate(" +
      rz.toFixed(2) +
      "deg)"
    );
  }

  function applyCardTransforms(scene) {
    var cards = scene.querySelectorAll(".km-value-card");
    var op = scene._sOp;
    if (op === undefined) return;
    var themeDark = scene.classList.contains("km-value-scene--dark");
    var popBoost = scene.classList.contains("km-value-scene--fade-pop") ? 1.25 : 1;
    for (var k = 0; k < cards.length; k++) {
      var ek = staggerLocal(op, k, 0.1, 0.11);
      var mod = k % 3;
      cards[k].style.setProperty("--card-tx", cardTransform(ek, mod, themeDark, popBoost));
    }
  }

  var LERP_DESKTOP = 0.11;
  var LERP_COMPACT = 0.36;
  var EPS = 0.04;
  var rafId = null;

  function step() {
    var moving = false;
    var lerp = isCompactViewport() ? LERP_COMPACT : LERP_DESKTOP;
    for (var i = 0; i < scenes.length; i++) {
      var scene = scenes[i];
      if (scene.classList.contains("km-value-scene--auto-show")) {
        scene._sPct = 132;
        scene._sOp = 1;
        scene._sY = 0;

        scene.style.setProperty("--content-op", "1");
        scene.style.setProperty("--content-y", "0px");
        scene.style.setProperty("--scene-op", "1");
        scene.style.setProperty("--scene-bg-scale", "1.18");

        applyPortalClip(scene);
        applyCardTransforms(scene);
        continue;
      }

      var p = getProgress(scene);
      var t = targetsForProgress(p, i);

      if (scene._sPct === undefined) {
        scene._sPct = t.pct;
        scene._sOp = t.cOp;
        scene._sY = t.cY;
      } else {
        scene._sPct += (t.pct - scene._sPct) * lerp;
        scene._sOp += (t.cOp - scene._sOp) * lerp;
        scene._sY += (t.cY - scene._sY) * lerp;
      }

      if (
        Math.abs(t.pct - scene._sPct) > EPS ||
        Math.abs(t.cOp - scene._sOp) > 0.008 ||
        Math.abs(t.cY - scene._sY) > 0.2
      ) {
        moving = true;
      }

      scene.style.setProperty("--content-op", String(scene._sOp));
      scene.style.setProperty("--content-y", scene._sY + "px");
      scene.style.setProperty("--scene-op", String(scene._sOp));
      scene.style.setProperty("--scene-bg-scale", (1.03 + scene._sOp * 0.18).toFixed(4));

      applyPortalClip(scene);
      applyCardTransforms(scene);
    }

    if (moving) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function kick() {
    if (rafId == null) {
      rafId = requestAnimationFrame(step);
    }
  }

  function syncLayoutMode() {
    if (mqCompact.matches) {
      enableStaticScenes();
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      startCompactStackObserver();
    } else {
      stopCompactStackObserver();
      disableStaticScenes();
      kick();
    }
  }

  mqCompact.addEventListener("change", syncLayoutMode);

  window.addEventListener(
    "scroll",
    function () {
      if (mqCompact.matches) return;
      var y = window.pageYOffset || 0;
      if (y !== lastScrollY) {
        scrollSign = y > lastScrollY ? 1 : -1;
        lastScrollY = y;
      }
      kick();
    },
    { passive: true }
  );
  window.addEventListener("resize", function () {
    if (!mqCompact.matches) kick();
  });
  syncLayoutMode();
})();
