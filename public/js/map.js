// ==================== GET MAPBOX DATA ====================

const mapData = document.getElementById("map-data");

const mapToken = mapData.dataset.mapToken;

const listing = JSON.parse(
    mapData.dataset.listing
);


// ==================== TOKEN ====================

mapboxgl.accessToken = mapToken;


// ==================== CHECK GEOMETRY ====================

if (!listing.geometry) {

    console.error("Geometry is missing!");

} else if (
    !listing.geometry.coordinates ||
    listing.geometry.coordinates.length !== 2
) {

    console.error("Coordinates are missing or invalid!");

} else {


    // ==================== MAP ====================

    const map = new mapboxgl.Map({

        container: "map",

        style: "mapbox://styles/mapbox/streets-v12",

        center: listing.geometry.coordinates,

        zoom: 9

    });


    // ==================== MARKER ====================

    const popupContent = document.createElement("div");

    const popupTitle = document.createElement("h4");
    popupTitle.textContent = listing.title || "";

    const popupText = document.createElement("p");
    popupText.textContent = "Exact Location will be provided after booking";

    popupContent.append(popupTitle, popupText);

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

            .setDOMContent(popupContent)

        )

        .addTo(map);
}