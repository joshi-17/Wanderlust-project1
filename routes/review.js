const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const { isLoggedIn } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

const validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        return next(new ExpressError(400, error.details[0].message));
    }
    next();
};

const isReviewAuthor = wrapAsync(async (req, res, next) => {
    if (!req.user) {
        req.flash("error", "You must be signed in to do that!");
        return res.redirect("/login");
    }
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review || !review.author || !review.author.equals(req.user._id)) {
        req.flash("error", "You are not the author of this review!");
        return res.redirect(`/listings/${req.params.id}`);
    }
    next();
});

// Post route for reviews
router.route("/")
    .post(isLoggedIn, validateReview, wrapAsync(reviewController.create));

// Delete route for reviews
router.route("/:reviewId")
    .delete(isLoggedIn, isReviewAuthor, wrapAsync(reviewController.delete));

module.exports = router;
