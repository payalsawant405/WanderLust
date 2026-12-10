
const Listing=require("../models/listing");
const Review=require("../models/review");
const ExpressError = require("../utils/ExpressError");


module.exports.createReview=async (req, res) => {
        console.log("Review data received:", req.body.review);

        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            throw new ExpressError(404, "Listing not found!");
        }

        const newReview = new Review(req.body.review);

        // Save author
        newReview.author = req.user._id;

        console.log("Comment:", newReview.comment);
        console.log("Rating:", newReview.rating);

        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();

        req.flash("success", "New Review Created!");
        res.redirect(`/listings/${listing._id}`);
    }


    module.exports.destroyReview=async (req, res) => {
            const { id, reviewId } = req.params;
    
            await Listing.findByIdAndUpdate(id, {
                $pull: {
                    reviews: reviewId,
                },
            });
    
            await Review.findByIdAndDelete(reviewId);
    
            req.flash("success", "Review Deleted!");
            res.redirect(`/listings/${id}`);
        }