(function () {
  "use strict";

  var menu = document.getElementById("km-fullmenu");
  var openBtn = document.getElementById("kmNavOpen");
  var closeBtn = menu ? menu.querySelector(".km-fullmenu__close") : null;

  if (!menu || !openBtn) return;

  function openMenu() {
    menu.classList.add("is-open");
    document.body.classList.add("km-menu-open");
    openBtn.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    document.body.classList.remove("km-menu-open");
    openBtn.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    openBtn.focus();
  }

  openBtn.addEventListener("click", function (e) {
    e.preventDefault();
    if (!menu.classList.contains("is-open")) openMenu();
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      closeMenu();
    });
  }

  menu.querySelectorAll(".km-fullmenu__nav a").forEach(function (link) {
    link.addEventListener("click", function () {
      closeMenu();
    });
  });

  var logoLink = menu.querySelector(".km-fullmenu__logo");
  if (logoLink) {
    logoLink.addEventListener("click", function () {
      closeMenu();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });
})();
