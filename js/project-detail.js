(function () {
  "use strict";

  function apiUrl(p) {
    if (typeof muhiziApiUrl === "function") return muhiziApiUrl(p);
    return p.charAt(0) === "/" ? p : "/" + p;
  }
  function apiCreds() {
    return typeof window !== "undefined" && window.MUHIZI_API_BASE ? "include" : "same-origin";
  }

  function getQueryId() {
    var p = new URLSearchParams(window.location.search);
    return (p.get("id") || "").trim();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("project-detail-root");
    var titleEl = document.getElementById("project-detail-title");
    if (!root) return;

    var id = getQueryId();
    if (!id || !/^[a-f0-9]{24}$/i.test(id)) {
      root.innerHTML =
        '<p class="km-project-detail__error">No project selected. <a href="architecture.html">Back to gallery</a></p>';
      if (titleEl) titleEl.textContent = "Project";
      return;
    }

    root.innerHTML = '<p class="km-project-detail__loading">Loading…</p>';

    fetch(apiUrl("/api/projects/" + encodeURIComponent(id)), { credentials: apiCreds() })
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
        if (d.description && String(d.description).trim()) {
          var descEl = document.createElement("div");
          descEl.className = "km-project-detail__description";
          descEl.textContent = String(d.description).trim();
          root.appendChild(descEl);
        }

        var grid = document.createElement("div");
        grid.className = "km-project-detail__grid";
        (d.images || []).forEach(function (im) {
          var fig = document.createElement("figure");
          fig.className = "km-project-detail__figure";
          var img = document.createElement("img");
          img.src = im.url;
          img.alt = im.caption || d.title || "";
          img.loading = "lazy";
          fig.appendChild(img);
          if (im.caption && im.caption !== d.title) {
            var cap = document.createElement("figcaption");
            cap.textContent = im.caption;
            fig.appendChild(cap);
          }
          grid.appendChild(fig);
        });
        root.appendChild(grid);

        var back = document.createElement("p");
        back.className = "km-project-detail__back";
        var a = document.createElement("a");
        a.href = "architecture.html";
        a.textContent = "← Architectural gallery";
        back.appendChild(a);
        root.appendChild(back);
      })
      .catch(function () {
        root.innerHTML =
          '<p class="km-project-detail__error">Could not load project. <a href="architecture.html">Back to gallery</a></p>';
      });
  });
})();
