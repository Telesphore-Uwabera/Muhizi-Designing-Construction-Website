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
    var root = document.documentElement;
    if (typeof window !== "undefined" && window.__MUHIZI_SKIP_WELCOME_GATE === true) {
        root.classList.remove("km-welcome-gate");
        return;
    }
    var seen = false;
    try {
        seen = window.sessionStorage && window.sessionStorage.getItem(key) === "1";
    } catch (e) {
        seen = false;
    }
    if (seen) {
        root.classList.remove("km-welcome-gate");
        return;
    }
    try {
        if (window.sessionStorage) window.sessionStorage.setItem(key, "1");
    } catch (e) { /* ignore */ }

    window.setTimeout(function () {
        root.classList.remove("km-welcome-gate");
    }, 3000);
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
