/**
 * Defer off-screen hero carousel slides so only the first slide downloads immediately.
 * Depends on Bootstrap 4 carousel events (slide.bs.carousel).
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

  carousel.addEventListener("slide.bs.carousel", function (e) {
    var next = e.relatedTarget;
    var img = imgInSlide(next);
    if (img) loadDeferred(img);
  });

  var idle = window.requestIdleCallback || function (cb) {
    setTimeout(cb, 400);
  };
  idle(function () {
    var second = carousel.querySelector(".carousel-inner .carousel-item:nth-child(2)");
    var img = imgInSlide(second);
    if (img) loadDeferred(img);
  });
})();
