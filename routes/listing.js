const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validatelisting } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router
    .route("/")
    // index route
    .get(wrapAsync(listingController.index))
    // create route (multer processes uploaded files before validation)
    .post(
        isLoggedIn,
        upload.array("listing[image]"),
        validatelisting,
        wrapAsync(listingController.createListing)
    );

// new route
router.get("/new", isLoggedIn, listingController.renderNewForm);

router
    .route("/:id")
    // show route
    .get(wrapAsync(listingController.showListing))
    // update route (supports adding additional images via upload.array)
    .put(
        isLoggedIn,
        isOwner,
        upload.array("listing[image]"),
        validatelisting,
        wrapAsync(listingController.updateListing)
    )
    // delete route
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

// edit route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;
