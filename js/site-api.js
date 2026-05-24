(function () {
  function apiUrl(p) {
    if (typeof muhiziApiUrl === "function") return muhiziApiUrl(p);
    return p.charAt(0) === "/" ? p : "/" + p;
  }
  function apiCreds() {
    return typeof window !== "undefined" && window.MUHIZI_API_BASE ? "include" : "same-origin";
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function escAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function buildMarqueeStrips(urls, alt) {
    var imgs = urls
      .map(function (u) {
        return (
          '<div class="km-image-shimmer-wrapper" style="display: inline-block; vertical-align: middle; border-radius: 12px; overflow: hidden;">' +
          '<img src="' +
          escapeHtml(u) +
          '" alt="' +
          escapeHtml(alt) +
          '" width="400" height="225" sizes="(max-width: 600px) 50vw, 280px" loading="lazy" decoding="async" onload="this.classList.add(\'is-loaded\')">' +
          '</div>'
        );
      })
      .join("");
    return (
      '<div class="km-gallery-card__strip">' +
      imgs +
      "</div>" +
      '<div class="km-gallery-card__strip" aria-hidden="true">' +
      imgs +
      "</div>"
    );
  }

  /** Gallery grids: 3-1-1 (one column below 992px, three columns on large screens). */
  function applyKmCardGridModifier(el, count) {
    if (!el || count < 1) return;
    [1, 2, 3, 4, 6].forEach(function (n) {
      el.classList.remove("km-card-grid--" + n);
    });
    var mod = count === 1 ? "1" : count === 2 ? "2" : "3";
    el.classList.add("km-card-grid--" + mod);
  }

  function projectHref(project) {
    if (project.projectSlug) {
      return "project.html?slug=" + encodeURIComponent(project.projectSlug);
    }
    if (project.id && project.id.length === 24) {
      return "project.html?id=" + encodeURIComponent(project.id);
    }
    return "architecture.html";
  }

  function projectCardHtml(project, index) {
    var dur = 24 + (index % 7) * 2;
    var href = projectHref(project);
    var catLabel = (project.category || "").trim();
    var catBlock = catLabel
      ? '<p class="km-gallery-card__category">' + escapeHtml(catLabel) + "</p>"
      : "";
    return (
      '<div class="km-gallery-grid-cell">' +
      '<a class="km-gallery-card-link" href="' +
      href +
      '">' +
      '<article class="km-gallery-card">' +
      '<div class="km-gallery-card__viewport">' +
      '<div class="km-gallery-card__track" style="--km-gallery-dur: ' +
      dur +
      's;">' +
      buildMarqueeStrips(project.previewUrls || [], project.title || "") +
      "</div></div>" +
      catBlock +
      '<h3 class="km-gallery-card__title">' +
      escapeHtml(project.title || "") +
      "</h3>" +
      "</article></a></div>"
    );
  }

  /**
   * Offline / API-failure fallback for the home and architecture *project grids* only.
   * When GET /api/projects succeeds, cards use `previewUrls` from the API (Mongo + Cloudinary), not these paths.
   * Uses only `assets/images/hero/*.webp` so marquees stay consistent with the site hero imagery.
   */
  var heroFallbackStrip = [
    "assets/images/hero/699c32f051784.webp",
    "assets/images/hero/6983238fcb343.webp",
    "assets/images/hero/694c49d0e148d.webp",
    "assets/images/hero/69a84878de119.webp",
    "assets/images/hero/699c33253c948.webp",
  ];

  function previewUrlsFromHeroRotation(start) {
    var urls = [];
    var n = heroFallbackStrip.length;
    for (var i = 0; i < 4; i++) {
      urls.push(heroFallbackStrip[(start + i) % n]);
    }
    return urls;
  }

  var sampleProjects = [
    {
      id: "",
      projectSlug: null,
      category: "Showcase",
      title: "Architectural & Built Environment",
      previewUrls: previewUrlsFromHeroRotation(0),
    },
    {
      id: "",
      projectSlug: null,
      category: "Infrastructure",
      title: "Highway & Public Infrastructure",
      previewUrls: previewUrlsFromHeroRotation(1),
    },
    {
      id: "",
      projectSlug: null,
      category: "Structural",
      title: "Structural Analysis",
      previewUrls: previewUrlsFromHeroRotation(2),
    },
    {
      id: "",
      projectSlug: null,
      category: "Interior",
      title: "Interior Design",
      previewUrls: previewUrlsFromHeroRotation(3),
    },
    {
      id: "",
      projectSlug: null,
      category: "GIS",
      title: "GIS & Remote Sensing",
      previewUrls: previewUrlsFromHeroRotation(4),
    },
    {
      id: "",
      projectSlug: null,
      category: "Management",
      title: "Construction Management",
      previewUrls: previewUrlsFromHeroRotation(5),
    },
  ];

  function hasUncategorized(projects) {
    return projects.some(function (p) {
      return !(p.category || "").trim();
    });
  }

  function filterProjectsByKey(projects, key) {
    if (key === "all") return projects.slice();
    if (key === "__empty__") {
      return projects.filter(function (p) {
        return !(p.category || "").trim();
      });
    }
    var want = String(key).toLowerCase();
    return projects.filter(function (p) {
      return (p.category || "").trim().toLowerCase() === want;
    });
  }

  async   function afterHomeGridRendered(el, count) {
    applyKmCardGridModifier(el, count);
    if (window.MuhiziMotion && typeof window.MuhiziMotion.initGalleryZoomBlur === "function") {
      window.MuhiziMotion.initGalleryZoomBlur();
    }
    if (window.MuhiziMotion && typeof window.MuhiziMotion.revealFallback === "function") {
      window.MuhiziMotion.revealFallback();
    }
  }

  function loadHomeProjectsGrid(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    try {
      var r = await fetch(apiUrl("/api/projects?limit=6"), { credentials: apiCreds() });
      if (!r.ok) throw new Error("bad response");
      var data = await r.json();
      var projects = data.projects || [];
      if (!projects.length) {
        el.innerHTML = sampleProjects
          .map(function (p, i) {
            return projectCardHtml(p, i);
          })
          .join("");
        afterHomeGridRendered(el, sampleProjects.length);
        return;
      }
      el.innerHTML = projects
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      afterHomeGridRendered(el, projects.length);
    } catch (e) {
      el.innerHTML = sampleProjects
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      afterHomeGridRendered(el, sampleProjects.length);
    }
  }

  function renderArchitectureGallery(gridEl, filtersEl, state) {
    var filtered = filterProjectsByKey(state.allProjects, state.filterKey);
    if (!filtered.length) {
      gridEl.innerHTML =
        '<p class="km-arch-empty" role="status">No projects in this category yet.</p>';
      applyKmCardGridModifier(gridEl, 1);
      return;
    }
    gridEl.innerHTML = filtered
      .map(function (p, i) {
        return projectCardHtml(p, i);
      })
      .join("");
    applyKmCardGridModifier(gridEl, filtered.length);
    if (window.MuhiziMotion) {
      if (typeof window.MuhiziMotion.initGalleryZoomBlur === "function") {
        window.MuhiziMotion.initGalleryZoomBlur();
      }
      if (typeof window.MuhiziMotion.revealFallback === "function") {
        window.MuhiziMotion.revealFallback();
      }
    }
  }

  function buildArchitectureFilterButtons(filtersEl, state) {
    var cats = state.apiCategories || [];
    var parts = [
      '<button type="button" class="km-arch-filters__btn' +
        (state.filterKey === "all" ? " is-active" : "") +
        '" data-cat="all" role="tab">All</button>',
    ];
    if (hasUncategorized(state.allProjects)) {
      parts.push(
        '<button type="button" class="km-arch-filters__btn' +
          (state.filterKey === "__empty__" ? " is-active" : "") +
          '" data-cat="__empty__" role="tab">Uncategorized</button>'
      );
    }
    cats.forEach(function (c) {
      var active = state.filterKey !== "all" && state.filterKey === c;
      parts.push(
        '<button type="button" class="km-arch-filters__btn' +
          (active ? " is-active" : "") +
          '" data-cat="' +
          escAttr(c) +
          '" role="tab">' +
          escapeHtml(c) +
          "</button>"
      );
    });
    filtersEl.innerHTML = parts.join("");
  }

  async function loadArchitectureGalleryPage() {
    var gridEl = document.getElementById("photo-gallery");
    var filtersEl = document.getElementById("arch-gallery-filters");
    if (!gridEl) return;

    var state = {
      allProjects: [],
      apiCategories: [],
      filterKey: "all",
    };

    function syncUi() {
      if (filtersEl) buildArchitectureFilterButtons(filtersEl, state);
      renderArchitectureGallery(gridEl, filtersEl, state);
    }

    if (filtersEl) {
      filtersEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn || !filtersEl.contains(btn)) return;
        state.filterKey = btn.getAttribute("data-cat") || "all";
        filtersEl.querySelectorAll(".km-arch-filters__btn").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderArchitectureGallery(gridEl, filtersEl, state);
      });
    }

    try {
      var r = await fetch(apiUrl("/api/projects?limit=500"), { credentials: apiCreds() });
      if (!r.ok) throw new Error("bad response");
      var data = await r.json();
      state.allProjects = data.projects || [];
      state.apiCategories = data.categories || [];
      if (!state.allProjects.length) {
        state.allProjects = sampleProjects.slice();
        state.apiCategories = [
          "Showcase",
          "Infrastructure",
          "Structural",
          "Interior",
          "GIS",
          "Management",
        ];
      }
      syncUi();
    } catch (e) {
      state.allProjects = sampleProjects.slice();
      state.apiCategories = [
        "Showcase",
        "Infrastructure",
        "Structural",
        "Interior",
        "GIS",
        "Management",
      ];
      syncUi();
    }
  }

  /** @deprecated Use loadArchitectureGalleryPage when #arch-gallery-filters exists */
  async function loadArchitectureProjects(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    await loadArchitectureGalleryPage();
  }

  /** Legacy flat gallery (admin / other tools) */
  async function loadGallery(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    try {
      var r = await fetch(apiUrl("/api/gallery"), { credentials: apiCreds() });
      if (!r.ok) throw new Error("bad response");
      var data = await r.json();
      var items = data.items || [];
      if (!items.length) return;
      el.innerHTML = items
        .map(function (item) {
          return (
            '<div class="col-md-3 col-sm-6 mb-4">' +
            '<div class="gallery-item">' +
            '<div class="km-image-shimmer-wrapper" style="border-radius: 10px; overflow: hidden; width: 100%; height: 250px;">' +
            '<img src="' +
            escapeHtml(item.url) +
            '" alt="' +
            escapeHtml(item.caption) +
            '" class="img-fluid" style="width: 100%; height: 250px; object-fit: cover; border-radius: 10px;" onload="this.classList.add(\'is-loaded\')">' +
            '</div>' +
            '<p class="text-center mt-2">' +
            escapeHtml(item.caption) +
            "</p>" +
            "</div></div>"
          );
        })
        .join("");
    } catch (e) {
      /* leave empty */
    }
  }

  function setupContactForm(formId) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      var nameEl = form.querySelector("#name");
      var emailEl = form.querySelector("#email");
      var subjectEl = form.querySelector("#subject");
      var messageEl = form.querySelector("#message");
      if (!nameEl || !emailEl || !subjectEl || !messageEl) return;
      var payload = {
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        subject: subjectEl.value.trim(),
        message: messageEl.value.trim(),
      };
      if (btn) {
        btn.disabled = true;
        btn.dataset.prevText = btn.textContent;
        btn.textContent = "Sending…";
      }
      try {
        var r = await fetch(apiUrl("/api/contact"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: apiCreds(),
          body: JSON.stringify(payload),
        });
        var body = await r.json().catch(function () {
          return {};
        });
        if (!r.ok) throw new Error(body.error || "Request failed");
        alert("Your message has been submitted successfully. We will get back to you soon.");
        form.reset();
      } catch (err) {
        alert(err.message || "Something went wrong. Please try again.");
      } finally {
        if (btn) {
          btn.disabled = false;
          if (btn.dataset.prevText) btn.textContent = btn.dataset.prevText;
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadHomeProjectsGrid("home-projects-grid");
    if (document.getElementById("photo-gallery")) {
      loadArchitectureGalleryPage();
    }
    setupContactForm("contactForm");
  });

  window.MuhiziSite = {
    loadGallery: loadGallery,
    loadHomeProjectsGrid: loadHomeProjectsGrid,
    loadArchitectureProjects: loadArchitectureProjects,
    loadArchitectureGalleryPage: loadArchitectureGalleryPage,
    setupContactForm: setupContactForm,
  };
})();
