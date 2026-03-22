// to get current year
function getYear() {
    var currentDate = new Date();
    var currentYear = currentDate.getFullYear();
    
    // Try to find the current year element (check both possible IDs)
    var displayYearElement = document.querySelector("#displayYear");
    var currentYearElement = document.querySelector("#current-year");
    
    if (displayYearElement) {
        displayYearElement.innerHTML = currentYear;
    } else if (currentYearElement) {
        currentYearElement.innerHTML = currentYear;
    }
}

// Wait for DOM to be ready before executing
document.addEventListener('DOMContentLoaded', function() {
    getYear();
});

// service section owl carousel (homepage uses scroll portals instead)
if ($(".service_owl-carousel").length) {
    $(".service_owl-carousel").owlCarousel({
        autoplay: true,
        center: true,
        nav: true,
        loop: true,
        margin: 0,
        responsive: {
            0: {
                items: 1
            },
            768: {
                items: 3,
            },
            991: {
                items: 3
            }
        }
    });
}

// owl carousel slider js
var owl = $('.portfolio_carousel').owlCarousel({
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
        0: {
            center: false,
            items: 1,
            margin: 0
        },
        576: {
            items: 2
        },
        991: {
            center: true,
            items: 3
        }
    }
})


// owl.owlcarousel2_filter

$('.owl-filter-bar').on('click', '.item', function (e) {
    var $items = $('.owl-filter-bar a')
    var $item = $(this);
    var filter = $item.data('owl-filter')
    $items.removeClass("active");
    $item.addClass("active");
    owl.owlcarousel2_filter(filter);

    e.preventDefault();
})
/** google_map js **/
function myMap() {
    // Check if the map container exists before trying to create the map
    var mapContainer = document.getElementById("googleMap");
    if (mapContainer) {
        var mapProp = {
            center: new google.maps.LatLng(40.712775, -74.005973),
            zoom: 18,
        };
        var map = new google.maps.Map(mapContainer, mapProp);
    }
}

// nice select
$(document).ready(function () {
    $('select').niceSelect();
});