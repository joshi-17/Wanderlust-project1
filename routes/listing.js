const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });




const validateListing = (req,res,next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        return next(new ExpressError(400, error.details[0].message));
    }
    next();
};

const normalizeListingImage = (req, res, next) => {
    if (typeof req.body.listing?.image === "string") {
        req.body.listing.image = { url: req.body.listing.image };
    }
    next();
};

const isAuthor = wrapAsync(async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }
    if (!req.user || !listing.owner || !listing.owner.equals(req.user._id)) {
        req.flash("error", "You are not permitted to perform this action!");
        return res.redirect("/listings");
    }
    next();
});



router.route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        normalizeListingImage,
        wrapAsync(listingController.createListing)
    );



 
//new route this if considered in order sould be placed after show route it is a part of "Create" of CRUD
router.get("/new",isLoggedIn, (req,res) => {
    res.render("listings/new.ejs", { categories: Listing.categoryOptions });
});

//show/edit/update/delete routes grouped by resource id
router.route("/:id")
    .get(wrapAsync(listingController.show))
    .put(isLoggedIn, isAuthor, upload.single("listing[image]"), validateListing, normalizeListingImage, wrapAsync(listingController.update))
    .delete(isLoggedIn, isAuthor, wrapAsync(listingController.delete));

//Edit route (key role in update route of CRUD renders a form to edit the details)
router.get("/:id/edit", isLoggedIn, isAuthor, wrapAsync(listingController.edit));

module.exports = router;
