const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});

const { cloudinary } = require("../cloudConfig.js");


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


    // ==================== Cloudinary Image Upload ====================

    let imageData = null;

    if (req.file) {

        imageData = await new Promise((resolve, reject) => {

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

            stream.end(req.file.buffer);
        });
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

    if (
        response.body.features &&
        response.body.features.length > 0
    ) {

        newListing.geometry =
            response.body.features[0].geometry;

    } else {

        req.flash(
            "error",
            "Location could not be found!"
        );

        return res.redirect("/listings/new");
    }


    // ==================== Save Listing ====================

    const savedListing = await newListing.save();

    console.log(savedListing);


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

    if (req.file) {

        const imageData = await new Promise((resolve, reject) => {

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

            stream.end(req.file.buffer);
        });


        listing.image = {
            filename: imageData.public_id,
            url: imageData.secure_url
        };
    }


    // ==================== Save ====================

    await listing.save();


    req.flash(
        "success",
        "Listing updated successfully!"
    );

    res.redirect(`/listings/${id}`);
};


// ==================== Delete Listing ====================

module.exports.destroyListing = async (req, res) => {

    const { id } = req.params;

    await Listing.findByIdAndDelete(id);

    req.flash(
        "success",
        "Listing deleted successfully!"
    );

    res.redirect("/listings");
};