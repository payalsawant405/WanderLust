console.log("map.js loaded");


// ==================== GET MAPBOX DATA ====================

const mapData = document.getElementById("map-data");

const mapToken = mapData.dataset.mapToken;

const listing = JSON.parse(
    mapData.dataset.listing
);


// ==================== TOKEN ====================

mapboxgl.accessToken = mapToken;

console.log("Mapbox token:", mapToken);
console.log("Listing:", listing);


// ==================== CHECK GEOMETRY ====================

if (!listing.geometry) {

    console.error("Geometry is missing!");

} else if (
    !listing.geometry.coordinates ||
    listing.geometry.coordinates.length !== 2
) {

    console.error("Coordinates are missing or invalid!");

} else {

    console.log(
        "Coordinates:",
        listing.geometry.coordinates
    );


    // ==================== MAP ====================

    const map = new mapboxgl.Map({

        container: "map",

        style: "mapbox://styles/mapbox/streets-v12",

        center: listing.geometry.coordinates,

        zoom: 9

    });


    // ==================== MARKER ====================

    const marker = new mapboxgl.Marker({
        color: "red"
    })

        .setLngLat(
            listing.geometry.coordinates
        )

        .setPopup(

            new mapboxgl.Popup({
                offset: 25
            })

            .setHTML(`
                <h4>${listing.title}</h4>
                <p>
                    Exact Location will be provided
                    after booking
                </p>
            `)

        )

        .addTo(map);
}