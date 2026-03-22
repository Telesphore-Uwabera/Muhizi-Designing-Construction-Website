/**
 * API base for split hosting (static frontend + Node API on another origin).
 * Set MUHIZI_API_BASE to your Render (or other) URL with no trailing slash, e.g.
 *   window.MUHIZI_API_BASE = "https://muhizi-api.onrender.com";
 * Leave unset or "" when HTML and /api are served from the same host (local or single Render Web Service).
 */
(function (w) {
  if (!w) return;
  if (typeof w.MUHIZI_API_BASE === "undefined") {
    w.MUHIZI_API_BASE = "";
  }
  w.muhiziApiUrl = function (path) {
    var p = path.charAt(0) === "/" ? path : "/" + path;
    var b = String(w.MUHIZI_API_BASE || "").replace(/\/$/, "");
    return b ? b + p : p;
  };
})(typeof window !== "undefined" ? window : undefined);
