const Listing = require("./models/listing");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");


// ==================== Is Logged In ====================

module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {

        req.session.redirectUrl = req.originalUrl;

        req.flash(
            "error",
            "You must be logged in to create listing!"
        );

        return res.redirect("/login");
    }

    next();
};


// ==================== Save Redirect URL ====================

module.exports.savedRedirectUrl = (req, res, next) => {

    if (req.session.redirectUrl) {

        res.locals.redirectUrl = req.session.redirectUrl;

    }

    next();
};


// ==================== Is Owner ====================

module.exports.isOwner = async (req, res, next) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing does not exist!"
        );

        return res.redirect("/listings");
    }


    if (!listing.owner.equals(res.locals.currUser._id)) {

        req.flash(
            "error",
            "You are not the owner of this listing"
        );

        return res.redirect(`/listings/${id}`);
    }

    next();
};


// ==================== Validate Listing ====================

module.exports.validateListing = (req, res, next) => {

    const { error } = listingSchema.validate(req.body);

    if (error) {

        const errMsg = error.details
            .map((el) => el.message)
            .join(",");

        throw new ExpressError(
            400,
            errMsg
        );
    }

    next();
};


// ==================== Validate Review ====================

module.exports.validateReview = (req, res, next) => {

    const { error } = reviewSchema.validate(req.body);

    if (error) {

        const errMsg = error.details
            .map((el) => el.message)
            .join(",");

        throw new ExpressError(
            400,
            errMsg
        );
    }

    next();
};