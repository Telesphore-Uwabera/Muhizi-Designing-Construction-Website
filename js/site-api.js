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

  function buildMarqueeStrips(urls, alt) {
    var imgs = urls
      .map(function (u) {
        return (
          '<img src="' +
          escapeHtml(u) +
          '" alt="' +
          escapeHtml(alt) +
          '" loading="lazy">'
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

  /** 5+ cards: 3-2-1 (km-card-grid--6); 4 → 4-2-1; 3 → 3-1-1 */
  function applyKmCardGridModifier(el, count) {
    if (!el || count < 1) return;
    [1, 2, 3, 4, 6].forEach(function (n) {
      el.classList.remove("km-card-grid--" + n);
    });
    var mod =
      count === 1 ? "1" : count === 2 ? "2" : count === 3 ? "3" : count === 4 ? "4" : "6";
    el.classList.add("km-card-grid--" + mod);
  }

  function projectCardHtml(project, index) {
    var dur = 24 + (index % 7) * 2;
    var href =
      project.id && project.id.length === 24
        ? "project?id=" + encodeURIComponent(project.id)
        : "architecture";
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
      buildMarqueeStrips(project.previewUrls, project.title) +
      "</div></div>" +
      '<h3 class="km-gallery-card__title">' +
      escapeHtml(project.title) +
      "</h3>" +
      "</article></a></div>"
    );
  }

  var sampleProjects = [
    {
      id: "",
      title: "Architectural & Built Environment",
      previewUrls: [
        "assets/images/architecture.jpg",
        "assets/images/abouta.jpg",
        "assets/images/hero/699c32f051784.jpg",
        "assets/images/1.JPG",
      ],
    },
    {
      id: "",
      title: "Highway & Public Infrastructure",
      previewUrls: [
        "assets/images/highway.jpg",
        "assets/images/2.JPG",
        "assets/images/back2.jpg",
        "assets/images/3.JPG",
      ],
    },
    {
      id: "",
      title: "Structural Analysis",
      previewUrls: [
        "assets/images/structural.jpg",
        "assets/images/4.jpg",
        "assets/images/hero/694c49d0e148d.jpeg",
        "assets/images/s.jpg",
      ],
    },
    {
      id: "",
      title: "Interior Design",
      previewUrls: [
        "assets/images/interior.jpg",
        "assets/images/image1.jpg",
        "assets/images/1a.jpg",
        "assets/images/2a.jpg",
      ],
    },
    {
      id: "",
      title: "GIS & Remote Sensing",
      previewUrls: [
        "assets/images/gis.jpg",
        "assets/images/3a.jpg",
        "assets/images/training.jpg",
        "assets/images/about.jpg",
      ],
    },
    {
      id: "",
      title: "Construction Management",
      previewUrls: [
        "assets/images/construction management.jpg",
        "assets/images/5.jpg",
        "assets/images/e.jpg",
        "assets/images/back.jpg",
      ],
    },
  ];

  async function loadHomeProjectsGrid(containerId) {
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
        applyKmCardGridModifier(el, sampleProjects.length);
        return;
      }
      el.innerHTML = projects
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      applyKmCardGridModifier(el, projects.length);
    } catch (e) {
      el.innerHTML = sampleProjects
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      applyKmCardGridModifier(el, sampleProjects.length);
    }
  }

  async function loadArchitectureProjects(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    try {
      var r = await fetch(apiUrl("/api/projects?limit=6"), { credentials: apiCreds() });
      if (!r.ok) throw new Error("bad response");
      var data = await r.json();
      var projects = data.projects || [];
      if (!projects.length) {
        var fallbackArch = sampleProjects.slice(0, 6);
        el.innerHTML = fallbackArch
          .map(function (p, i) {
            return projectCardHtml(p, i);
          })
          .join("");
        applyKmCardGridModifier(el, fallbackArch.length);
        return;
      }
      el.innerHTML = projects
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      applyKmCardGridModifier(el, projects.length);
    } catch (e) {
      var fallbackCatch = sampleProjects.slice(0, 6);
      el.innerHTML = fallbackCatch
        .map(function (p, i) {
          return projectCardHtml(p, i);
        })
        .join("");
      applyKmCardGridModifier(el, fallbackCatch.length);
    }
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
            '<img src="' +
            escapeHtml(item.url) +
            '" alt="' +
            escapeHtml(item.caption) +
            '" class="img-fluid" style="width: 100%; height: 250px; object-fit: cover; border-radius: 10px;">' +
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
    loadArchitectureProjects("photo-gallery");
    setupContactForm("contactForm");
  });

  window.MuhiziSite = {
    loadGallery: loadGallery,
    loadHomeProjectsGrid: loadHomeProjectsGrid,
    loadArchitectureProjects: loadArchitectureProjects,
    setupContactForm: setupContactForm,
  };
})();
