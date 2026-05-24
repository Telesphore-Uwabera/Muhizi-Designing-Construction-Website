/**
 * When the static site is not served with the API (e.g. Netlify / custom domain + Render API),
 * set the API origin so fetch() hits the backend. Set CORS_ORIGIN on the server to match
 * this page's origin (e.g. https://www.muhizidesigningconstruction.rw).
 * Same-host deploy: leave unset so /api/* is same-origin.
 */
(function (w) {
  if (!w || (typeof w.MUHIZI_API_BASE === "string" && w.MUHIZI_API_BASE.length > 0)) return;
  var h = w.location && w.location.hostname;
  if (!h) return;
  var api = "https://muhizi-designing-construction-website.onrender.com";
  var rw =
    h === "www.muhizidesigningconstruction.rw" || h === "muhizidesigningconstruction.rw";
  var netlify = h === "muhizi.netlify.app" || /\.netlify\.app$/i.test(h);
  var local = h === "localhost" || h === "127.0.0.1";
  var port = w.location && w.location.port ? String(w.location.port) : "";
  if (rw || netlify) {
    w.MUHIZI_API_BASE = api;
  } else if (local && port && port !== "3000") {
    /* Static preview (e.g. Live Server on :5500) — API on default dev port */
    w.MUHIZI_API_BASE = "http://localhost:3000";
  }
})(typeof window !== "undefined" ? window : undefined);
