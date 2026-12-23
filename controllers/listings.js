const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});

const { cloudinary } = require("../cloudConfig.js");


// ==================== Cloudinary Helpers ====================

function uploadToCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "wanderlust_DEV"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        stream.end(buffer);
    });
}

async function deleteCloudinaryImage(image) {
    if (!image || !image.filename || image.filename === "listingimage") {
        return;
    }

    if (image.url && !image.url.includes("res.cloudinary.com")) {
        return;
    }

    try {
        await cloudinary.uploader.destroy(image.filename);
    } catch (err) {
        console.error("Cloudinary cleanup error:", err.message);
    }
}


// ==================== Index ====================

module.exports.index = async (req, res) => {

    const allListings = await Listing.find({});

    res.render("listings/index.ejs", {
        allListings
    });
};


// ==================== New Form ====================

module.exports.renderNewForm = (req, res) => {

    res.render("listings/new.ejs");
};


// ==================== Show Listing ====================

module.exports.showListing = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        })
        .populate("owner");

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", {
        listing,
        mapToken: process.env.MAP_TOKEN
    });
};


// ==================== Create Listing ====================

module.exports.createListing = async (req, res) => {

    // ==================== Mapbox Geocoding ====================

    const response = await geocodingClient
        .forwardGeocode({
            query: req.body.listing.location,
            limit: 1
        })
        .send();

    if (
        !response.body.features ||
        response.body.features.length === 0
    ) {
        req.flash(
            "error",
            "Location could not be found!"
        );

        return res.redirect("/listings/new");
    }


    // ==================== Cloudinary Image Upload ====================

    let imageData = null;

    if (req.file) {
        imageData = await uploadToCloudinary(req.file.buffer);
    }


    // ==================== Create Listing ====================

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;


    // ==================== Save Cloudinary Image ====================

    if (imageData) {

        newListing.image = {
            filename: imageData.public_id,
            url: imageData.secure_url
        };
    }


    // ==================== Save Geometry ====================

    newListing.geometry =
        response.body.features[0].geometry;


    // ==================== Save Listing ====================

    await newListing.save();


    req.flash(
        "success",
        "New Listing Created!"
    );

    res.redirect("/listings");
};


// ==================== Edit Form ====================

module.exports.renderEditForm = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");
    }

    res.render("listings/edit.ejs", {
        listing
    });
};


// ==================== Update Listing ====================

module.exports.updateListing = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");
    }


    // ==================== Update Text Fields ====================

    Object.assign(
        listing,
        req.body.listing
    );


    // ==================== Upload New Image ====================

    const oldImage = listing.image
        ? { filename: listing.image.filename, url: listing.image.url }
        : null;
    let newImageUploaded = false;

    if (req.file) {

        const imageData = await uploadToCloudinary(req.file.buffer);

        listing.image = {
            filename: imageData.public_id,
            url: imageData.secure_url
        };

        newImageUploaded = true;
    }


    // ==================== Save ====================

    await listing.save();

    if (newImageUploaded && oldImage) {
        await deleteCloudinaryImage(oldImage);
    }


    req.flash(
        "success",
        "Listing updated successfully!"
    );

    res.redirect(`/listings/${id}`);
};


// ==================== Delete Listing ====================

module.exports.destroyListing = async (req, res) => {

    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (deletedListing && deletedListing.image) {
        await deleteCloudinaryImage(deletedListing.image);
    }

    req.flash(
        "success",
        "Listing deleted successfully!"
    );

    res.redirect("/listings");
};