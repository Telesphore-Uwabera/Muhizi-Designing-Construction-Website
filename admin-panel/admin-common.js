/** Resolves /api paths when static admin is on a different host than the API (see js/muhizi-runtime-config.js). */
function muhiziApi(path) {
  if (typeof window !== "undefined" && typeof window.muhiziApiUrl === "function") {
    return window.muhiziApiUrl(path);
  }
  return path.charAt(0) === "/" ? path : "/" + path;
}

function requireAdmin() {
  return fetch(muhiziApi("/api/auth/me"), { credentials: "include" })
    .then(function (r) {
      return r.json();
    })
    .then(function (j) {
      if (!j.admin) throw new Error("Unauthorized");
      return j;
    });
}

function logoutAndRedirect() {
  return fetch(muhiziApi("/api/auth/logout"), { method: "POST", credentials: "include" }).finally(function () {
    window.location.href = "index.html";
  });
}
