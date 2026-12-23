const Listing = require("./models/listing");
const Review = require("./models/review");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");


// ==================== Is Logged In ====================

module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {

        if (req.method === "GET") {
            req.session.redirectUrl = req.originalUrl;
        }

        req.flash(
            "error",
            "You must be logged in!"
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


    if (!listing.owner || !res.locals.currUser || !listing.owner.equals(res.locals.currUser._id)) {

        req.flash(
            "error",
            "You are not the owner of this listing"
        );

        return res.redirect(`/listings/${id}`);
    }

    next();
};


// ==================== Is Review Author ====================

module.exports.isReviewAuthor = async (req, res, next) => {

    const { id, reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {

        req.flash(
            "error",
            "Review does not exist!"
        );

        return res.redirect(`/listings/${id}`);
    }

    if (!review.author || !res.locals.currUser || !review.author.equals(res.locals.currUser._id)) {

        req.flash(
            "error",
            "You are not the author of this review"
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