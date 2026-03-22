function requireAdmin() {
  return fetch("/api/auth/me", { credentials: "include" })
    .then(function (r) {
      return r.json();
    })
    .then(function (j) {
      if (!j.admin) throw new Error("Unauthorized");
      return j;
    });
}

function logoutAndRedirect() {
  return fetch("/api/auth/logout", { method: "POST", credentials: "include" }).finally(function () {
    window.location.href = "index.html";
  });
}
