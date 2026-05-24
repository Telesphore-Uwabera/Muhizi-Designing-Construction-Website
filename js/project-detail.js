(function () {
  "use strict";

  function apiUrl(p) {
    if (typeof muhiziApiUrl === "function") return muhiziApiUrl(p);
    return p.charAt(0) === "/" ? p : "/" + p;
  }
  function apiCreds() {
    return typeof window !== "undefined" && window.MUHIZI_API_BASE ? "include" : "same-origin";
  }

  function getQueryParam(name) {
    var p = new URLSearchParams(window.location.search);
    return (p.get(name) || "").trim();
  }

  function renderSlider(d, root) {
    var images = d.images || [];
    if (!images.length) {
      root.innerHTML =
        '<p class="km-project-detail__error">No images for this project. <a href="architecture.html">Back to gallery</a></p>';
      return;
    }

    var idx = 0;
    var wrap = document.createElement("div");
    wrap.className = "km-project-slider";

    var stage = document.createElement("div");
    stage.className = "km-project-slider__stage";

    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "km-project-slider__nav km-project-slider__nav--prev";
    prev.setAttribute("aria-label", "Previous image");
    prev.innerHTML = '<i class="fas fa-chevron-left" aria-hidden="true"></i>';

    var mainWrap = document.createElement("div");
    mainWrap.className = "km-project-slider__main km-image-shimmer-wrapper";
    var mainImg = document.createElement("img");
    mainImg.className = "km-project-slider__img";
    mainImg.alt = "";
    mainImg.decoding = "async";
    mainImg.loading = "eager";
    mainImg.onload = function () {
      mainImg.classList.add("is-loaded");
    };
    mainWrap.appendChild(mainImg);

    var next = document.createElement("button");
    next.type = "button";
    next.className = "km-project-slider__nav km-project-slider__nav--next";
    next.setAttribute("aria-label", "Next image");
    next.innerHTML = '<i class="fas fa-chevron-right" aria-hidden="true"></i>';

    stage.appendChild(prev);
    stage.appendChild(mainWrap);
    stage.appendChild(next);

    var slideCap = document.createElement("p");
    slideCap.className = "km-project-slider__slide-caption";

    var thumbs = document.createElement("div");
    thumbs.className = "km-project-slider__thumbs";
    thumbs.setAttribute("role", "tablist");
    thumbs.setAttribute("aria-label", "Project images");

    var titleTrim = String(d.title || "").trim();

    function applyIndex(i) {
      idx = ((i % images.length) + images.length) % images.length;
      var im = images[idx];
      mainImg.classList.remove("is-loaded");
      mainImg.src = im.url;
      mainImg.alt = (im.caption || "").trim() || titleTrim || "Project image";
      var cap = (im.caption || "").trim();
      if (cap && cap !== titleTrim) {
        slideCap.textContent = cap;
        slideCap.hidden = false;
      } else {
        slideCap.textContent = "";
        slideCap.hidden = true;
      }
      var thumbBtns = thumbs.querySelectorAll(".km-project-slider__thumb");
      for (var t = 0; t < thumbBtns.length; t++) {
        thumbBtns[t].classList.toggle("is-active", t === idx);
        thumbBtns[t].setAttribute("aria-selected", t === idx ? "true" : "false");
      }
      var single = images.length < 2;
      prev.disabled = single;
      next.disabled = single;
      prev.setAttribute("aria-hidden", single ? "true" : "false");
      next.setAttribute("aria-hidden", single ? "true" : "false");
    }

    images.forEach(function (im, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "km-project-slider__thumb";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", "Image " + (i + 1) + " of " + images.length);
      btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
      var ti = document.createElement("img");
      ti.src = im.url;
      ti.alt = "";
      ti.loading = "lazy";
      ti.decoding = "async";
      btn.appendChild(ti);
      btn.addEventListener("click", function () {
        applyIndex(i);
      });
      thumbs.appendChild(btn);
    });

    prev.addEventListener("click", function () {
      applyIndex(idx - 1);
    });
    next.addEventListener("click", function () {
      applyIndex(idx + 1);
    });

    function onKey(ev) {
      if (!wrap.isConnected) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        applyIndex(idx - 1);
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        applyIndex(idx + 1);
      }
    }
    document.addEventListener("keydown", onKey);

    wrap.appendChild(stage);
    wrap.appendChild(slideCap);
    wrap.appendChild(thumbs);

    var descText = d.description && String(d.description).trim();
    if (descText) {
      var desc = document.createElement("div");
      desc.className = "km-project-detail__description km-project-detail__description--below";
      desc.textContent = descText;
      wrap.appendChild(desc);
    }

    var back = document.createElement("p");
    back.className = "km-project-detail__back";
    var a = document.createElement("a");
    a.href = "architecture.html";
    a.textContent = "← Architectural gallery";
    back.appendChild(a);

    root.appendChild(wrap);
    root.appendChild(back);
    applyIndex(0);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("project-detail-root");
    var titleEl = document.getElementById("project-detail-title");
    if (!root) return;

    var slug = getQueryParam("slug");
    var id = getQueryParam("id");
    var pathSegment = "";

    if (slug) {
      pathSegment = encodeURIComponent(slug);
    } else if (id && /^[a-f0-9]{24}$/i.test(id)) {
      pathSegment = encodeURIComponent(id);
    } else {
      root.innerHTML =
        '<p class="km-project-detail__error">No project selected. <a href="architecture.html">Back to gallery</a></p>';
      if (titleEl) titleEl.textContent = "Project";
      return;
    }

    root.innerHTML = '<p class="km-project-detail__loading">Loading…</p>';

    fetch(apiUrl("/api/projects/" + pathSegment), { credentials: apiCreds() })
      .then(function (r) {
        return r.json().then(function (j) {
          return { ok: r.ok, j: j };
        });
      })
      .then(function (x) {
        if (!x.ok) {
          root.innerHTML =
            '<p class="km-project-detail__error">Project not found. <a href="architecture.html">Back to gallery</a></p>';
          if (titleEl) titleEl.textContent = "Project";
          return;
        }
        var d = x.j;
        if (titleEl) titleEl.textContent = d.title || "Project";
        document.title = (d.title || "Project") + " | Muhizi Construction & Design";

        root.textContent = "";
        renderSlider(d, root);
      })
      .catch(function () {
        root.innerHTML =
          '<p class="km-project-detail__error">Could not load project. <a href="architecture.html">Back to gallery</a></p>';
      });
  });
})();
