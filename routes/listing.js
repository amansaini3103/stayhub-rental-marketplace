const  express = require("express")
const router = express.Router()
const wrapAsync = require("../utils/wrapAsync.js")

const Listing = require("../models/listing.js")
const {isLoggedIn,isOwner,validatelisting} = require("../middleware.js")
const listingController = require("../controllers/listings.js")


router
.route("/")
//index route
.get(wrapAsync(listingController.index) )
//create route
.post(isLoggedIn,validatelisting, wrapAsync(listingController.createListing) )

//new route
router.get("/new",isLoggedIn,listingController.renderNewForm)

router
.route("/:id")
//show route
.get(wrapAsync(listingController.showListing) )
//update route
.put(isLoggedIn,isOwner,validatelisting, wrapAsync(listingController.updateListing))
//delete route
.delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing) )



//edit route
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm)) 


    module.exports = router