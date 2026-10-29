const express = require("express")
const router = express.Router({mergeParams:true})
const wrapAsync = require("../utils/wrapAsync.js")

const ExpressError = require("../utils/ExpressError")
const Review = require("../models/review.js")
const Listing = require("../models/listing.js")
const {validateReview,isLoggedIn,isReviewAuthor} = require("../middleware.js")
const reviewController = require("../controllers/reviews.js")



//delete review route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview))


//post review route
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview) )

module.exports = router