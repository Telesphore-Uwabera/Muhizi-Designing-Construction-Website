(function () {
  "use strict";

  if (!document.body.classList.contains("page-home")) return;

  var scenes = document.querySelectorAll(".km-value-scene[data-km-scene]");
  if (!scenes.length) return;

  for (var si = 0; si < scenes.length; si++) {
    scenes[si]._portal = scenes[si].querySelector(".km-value-scene__portal");
  }

  /** 0–1 from smoothed radius state (matches former 10% → 142% circle) */
  function openNormalized(sPct) {
    var o = (sPct - 10) / 132;
    return Math.max(0, Math.min(1, o));
  }

  /**
   * Scroll-driven mask: circle, ellipse, rhombus (diamond), or 5-point star.
   * Near full open, use none so rectangles (diamond/star) don’t leave corner gaps.
   */
  function clipPathFor(shape, open) {
    if (open >= 0.93) return "none";
    var g = 8 + open * 124;
    var s = (shape || "circle").toLowerCase();
    if (s === "ellipse") {
      return "ellipse(" + (g * 1.06).toFixed(2) + "% " + (g * 0.7).toFixed(2) + "% at 50% 45%)";
    }
    if (s === "rhombus" || s === "diamond") {
      var o = 50 * open;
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
      var R = 58 * open;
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
    var open = openNormalized(scene._sPct);
    var cp = clipPathFor(shape, open);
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
    var scrolled = -rect.top;
    if (rect.top > vh) return 0;
    if (rect.top + rect.height <= 0) return 1;
    return Math.min(1, Math.max(0, scrolled / travel));
  }

  function targetsForProgress(p) {
    var e = easeOutCubic(p);
    var pct = 10 + e * 132;
    var compact = isCompactViewport();
    /* Desktop: text fades in over most of the track. Compact: appear sooner and hit full opacity earlier
       so headings stay readable before scroll moves on (fast thumb flicks + lerp lag). */
    var cStart = compact ? 0.04 : 0.16;
    var cFull = compact ? 0.38 : 1;
    var cProg;
    if (p <= cStart) {
      cProg = 0;
    } else if (p >= cFull) {
      cProg = 1;
    } else {
      cProg = (p - cStart) / (cFull - cStart);
    }
    var yMax = compact ? 12 : 18;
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

  function cardTransform(ek, mod, themeDark) {
    var sx = scrollSign;
    var tx = 0;
    var ty = 0;
    var sc = 1;
    var rz = 0;
    if (mod === 0) {
      tx = -40 * (1 - ek) * sx;
      rz = -1.5 * (1 - ek) * sx;
    } else if (mod === 1) {
      ty = 34 * (1 - ek);
      tx = 24 * (1 - ek) * sx * (themeDark ? -1 : 1);
    } else {
      sc = 0.88 + 0.12 * ek;
      ty = 18 * (1 - ek);
      rz = 2.5 * (1 - ek) * (themeDark ? 1 : -1) * sx;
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
    for (var k = 0; k < cards.length; k++) {
      var ek = staggerLocal(op, k, 0.1, 0.11);
      var mod = k % 3;
      cards[k].style.setProperty("--card-tx", cardTransform(ek, mod, themeDark));
    }
  }

  var LERP_DESKTOP = 0.11;
  var LERP_COMPACT = 0.28;
  var EPS = 0.04;
  var rafId = null;

  function step() {
    var moving = false;
    var lerp = isCompactViewport() ? LERP_COMPACT : LERP_DESKTOP;
    for (var i = 0; i < scenes.length; i++) {
      var scene = scenes[i];
      var p = getProgress(scene);
      var t = targetsForProgress(p);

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

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var j = 0; j < scenes.length; j++) {
      scenes[j].classList.add("km-value-scene--static");
      if (scenes[j]._portal) {
        scenes[j]._portal.style.clipPath = "none";
        scenes[j]._portal.style.webkitClipPath = "none";
      }
      scenes[j].style.setProperty("--content-op", "1");
      scenes[j].style.setProperty("--content-y", "0px");
    }
    return;
  }

  window.addEventListener(
    "scroll",
    function () {
      var y = window.pageYOffset || 0;
      if (y !== lastScrollY) {
        scrollSign = y > lastScrollY ? 1 : -1;
        lastScrollY = y;
      }
      kick();
    },
    { passive: true }
  );
  window.addEventListener("resize", kick);
  kick();
})();
