(function () {
  "use strict";
  var kw = typeof window.__MUHIZI_SEO_KEYWORDS === "string" ? window.__MUHIZI_SEO_KEYWORDS : "";
  var el = document.querySelector('meta[name="keywords"]');
  if (el && kw) el.setAttribute("content", kw);
})();
