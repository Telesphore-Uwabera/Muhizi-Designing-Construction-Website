/**
 * Admin static UI is never served from Render with this path pattern for same-origin API.
 * Sets MUHIZI_API_BASE so login and admin-common fetch() hit the Render service.
 * Skips localhost/127.0.0.1 (local dev) and *.onrender.com (API + static on one host).
 */
(function (w) {
  if (!w) return;
  var h = (w.location && w.location.hostname) || "";
  if (!h || h === "localhost" || h === "127.0.0.1") return;
  if (/\.onrender\.com$/i.test(h)) return;
  if (String(w.MUHIZI_API_BASE || "").trim().length > 0) return;
  w.MUHIZI_API_BASE = "https://muhizi-designing-construction-website.onrender.com";
})(typeof window !== "undefined" ? window : undefined);
