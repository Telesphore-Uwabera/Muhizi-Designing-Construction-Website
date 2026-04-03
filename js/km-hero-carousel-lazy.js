/**
 * Optional: load slides that still use data-src (placeholder + data-src).
 * Bootstrap 4 fires slide.bs.carousel via jQuery — native addEventListener does not receive it,
 * so use jQuery when present so slides 3+ actually load.
 */
(function () {
  "use strict";
  var carousel = document.getElementById("carousel");
  if (!carousel) return;

  function loadDeferred(img) {
    if (!img || img.getAttribute("data-loaded") === "1") return;
    var url = img.getAttribute("data-src");
    if (!url) return;
    img.src = url;
    img.removeAttribute("data-src");
    img.setAttribute("data-loaded", "1");
  }

  function imgInSlide(slideEl) {
    return slideEl ? slideEl.querySelector("img.carousel-img[data-src]") : null;
  }

  function onSlideTo(relatedTarget) {
    var img = imgInSlide(relatedTarget);
    if (img) loadDeferred(img);
  }

  if (typeof jQuery !== "undefined") {
    jQuery(carousel).on("slide.bs.carousel", function (e) {
      onSlideTo(e.relatedTarget);
    });
  } else {
    carousel.addEventListener("slide.bs.carousel", function (e) {
      onSlideTo(e.relatedTarget);
    });
  }

  var idle = window.requestIdleCallback || function (cb) {
    setTimeout(cb, 400);
  };
  idle(function () {
    var second = carousel.querySelector(".carousel-inner .carousel-item:nth-child(2)");
    var img = imgInSlide(second);
    if (img) loadDeferred(img);
  });
})();
