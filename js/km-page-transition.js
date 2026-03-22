(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("km-transition-enabled");

  function sameSiteLink(a) {
    var href = a.getAttribute("href");
    if (!href || href === "#" || href.startsWith("#")) return false;
    if (href.startsWith("javascript:") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;
    if (a.target === "_blank" || a.hasAttribute("download")) return false;
    try {
      var u = new URL(href, window.location.href);
      if (u.origin !== window.location.origin) return false;
      if (u.pathname.startsWith("/api")) return false;
      if (u.pathname === window.location.pathname && u.search === window.location.search) return false;
      if (/\.(pdf|zip|rar|png|jpe?g|gif|webp|svg)(\?|$)/i.test(u.pathname)) return false;
      return true;
    } catch (e) {
      return false;
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || !sameSiteLink(a)) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    document.body.classList.add("km-page-exit");
    var dest = a.href;
    window.setTimeout(function () {
      window.location.href = dest;
    }, 260);
  });

  window.addEventListener("pageshow", function () {
    document.body.classList.remove("km-page-exit");
  });
})();
