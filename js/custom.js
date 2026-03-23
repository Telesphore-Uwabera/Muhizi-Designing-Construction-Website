// to get current year
function getYear() {
    var currentDate = new Date();
    var currentYear = currentDate.getFullYear();

    var displayYearElement = document.querySelector("#displayYear");
    var currentYearElement = document.querySelector("#current-year");

    if (displayYearElement) {
        displayYearElement.innerHTML = currentYear;
    } else if (currentYearElement) {
        currentYearElement.innerHTML = currentYear;
    }
}

function initWelcomeSplash() {
    var key = "muhizi_welcome_seen";
    var seen = false;
    try {
        seen = window.sessionStorage && window.sessionStorage.getItem(key) === "1";
    } catch (e) {
        seen = false;
    }
    if (seen) return;

    var style = document.createElement("style");
    style.setAttribute("data-km-welcome-style", "1");
    style.textContent = [
        ".km-welcome-lock{overflow:hidden!important}",
        ".km-welcome{position:fixed;inset:0;z-index:99999;background:#05070f;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;opacity:1;visibility:visible;transition:opacity .6s ease,visibility .6s ease}",
        ".km-welcome.is-hidden{opacity:0;visibility:hidden;pointer-events:none}",
        ".km-welcome__card{max-width:520px;width:100%;text-align:center}",
        ".km-welcome__ring{width:110px;height:110px;border-radius:999px;margin:0 auto 18px;border:1px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 10px rgba(255,255,255,.04)}",
        ".km-welcome__logo{width:58px;height:58px;border-radius:999px;object-fit:contain}",
        ".km-welcome__title{margin:0 0 8px;font-size:28px;line-height:1.2;font-weight:700;color:#f8f9ff}",
        ".km-welcome__text{margin:0 0 22px;color:rgba(255,255,255,.78)}",
        ".km-welcome__bar{width:240px;height:8px;background:rgba(255,255,255,.16);border-radius:99px;margin:0 auto;overflow:hidden}",
        ".km-welcome__bar-fill{display:block;height:100%;width:0;background:linear-gradient(90deg,#f3d388,#ffd34d);animation:kmWelcomeLoad 7s linear forwards}",
        "@keyframes kmWelcomeLoad{from{width:0}to{width:100%}}",
        "@media (max-width:768px){.km-welcome__title{font-size:22px}.km-welcome__bar{width:200px}}"
    ].join("");
    document.head.appendChild(style);

    var splash = document.createElement("div");
    splash.className = "km-welcome";
    splash.setAttribute("role", "status");
    splash.setAttribute("aria-live", "polite");
    splash.innerHTML = [
        '<div class="km-welcome__card">',
        '  <div class="km-welcome__ring">',
        '    <img class="km-welcome__logo" src="assets/images/logo.webp" alt="MUHIZI logo">',
        "  </div>",
        '  <h1 class="km-welcome__title">Welcome to MUHIZI</h1>',
        '  <p class="km-welcome__text">Designing & Construction</p>',
        '  <div class="km-welcome__bar" aria-hidden="true"><span class="km-welcome__bar-fill"></span></div>',
        "</div>"
    ].join("");

    document.body.classList.add("km-welcome-lock");
    document.body.appendChild(splash);
    try {
        if (window.sessionStorage) window.sessionStorage.setItem(key, "1");
    } catch (e) { /* ignore */ }

    window.setTimeout(function () {
        splash.classList.add("is-hidden");
        document.body.classList.remove("km-welcome-lock");
    }, 7000);

    window.setTimeout(function () {
        if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
        if (style && style.parentNode) style.parentNode.removeChild(style);
    }, 7700);
}

document.addEventListener('DOMContentLoaded', function () {
    initWelcomeSplash();
    getYear();
});

(function ($) {
    if (typeof $ !== "function" || typeof $.fn.owlCarousel !== "function") {
        return;
    }

    if ($(".service_owl-carousel").length) {
        $(".service_owl-carousel").owlCarousel({
            autoplay: true,
            center: true,
            nav: true,
            loop: true,
            margin: 0,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                991: { items: 3 }
            }
        });
    }

    if (!$(".portfolio_carousel").length) {
        return;
    }

    var owl = $(".portfolio_carousel").owlCarousel({
        loop: true,
        margin: 15,
        dots: false,
        center: true,
        autoplay: true,
        navText: [
            '<i class="fa fa-arrow-left" aria-hidden="true"></i>',
            '<i class="fa fa-arrow-right" aria-hidden="true"></i>'
        ],
        autoplayHoverPause: true,
        responsive: {
            0: { center: false, items: 1, margin: 0 },
            576: { items: 2 },
            991: { center: true, items: 3 }
        }
    });

    $(".owl-filter-bar").on("click", ".item", function (e) {
        var $items = $(".owl-filter-bar a");
        var $item = $(this);
        var filter = $item.data("owl-filter");
        $items.removeClass("active");
        $item.addClass("active");
        try {
            if (typeof owl.owlcarousel2_filter === "function") {
                owl.owlcarousel2_filter(filter);
            }
        } catch (ignore) { /* optional owlcarousel2 filter plugin */ }
        e.preventDefault();
    });
})(typeof jQuery !== "undefined" ? jQuery : undefined);

/** google_map js **/
function myMap() {
    var mapContainer = document.getElementById("googleMap");
    if (mapContainer && typeof google !== "undefined" && google.maps) {
        var mapProp = {
            center: new google.maps.LatLng(40.712775, -74.005973),
            zoom: 18,
        };
        new google.maps.Map(mapContainer, mapProp);
    }
}

if (typeof jQuery !== "undefined" && typeof jQuery.fn.niceSelect === "function") {
    jQuery(document).ready(function ($) {
        $("select").niceSelect();
    });
}
