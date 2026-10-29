const Listing = require("./models/listing")
const Review = require("./models/review.js")
const {listingSchema, reviewSchema, signupSchema} = require("./schema.js")

const ExpressError = require("./utils/ExpressError")

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl
        req.flash("error","you must be logged in to create listing!")
        res.redirect("/login")
    }
    else(next())
}
module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl
    }
    next()
}

module.exports.isOwner=async(req,res,next)=>{
   let {id} =req.params
    let listing = await Listing.findById(id)
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error","You are not the owner of this listing")
        res.redirect(`/listings/${id}`)
    } 
    else{
       next() 
    }
    
}

module.exports.validatelisting = (req,res,next)=>{
    result=listingSchema.validate(req.body)
    console.log(result)
    if(result.error){
        let errMsg = result.error.details.map((el)=>el.message).join(",")
        throw new ExpressError(400,result.error)
    }
    else{
        next()
    }
}

module.exports.validateReview= (req,res,next)=>{
    result=reviewSchema.validate(req.body)
    console.log(result)
    if(result.error){
        let errMsg = result.error.details.map((el)=>el.message).join(",")
        throw new ExpressError(400,result.error)
    }
    else{
        next()
    }
}
module.exports.isReviewAuthor=async(req,res,next)=>{
   let {id,reviewId} =req.params
    let review = await Review.findById(reviewId)
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error","You are not the author of this review")
        res.redirect(`/listings/${id}`)
    } 
    else{
        next()

    }
    
}

module.exports.validateSignup = (req, res, next) => {
    const { error } = signupSchema.validate(req.body, { abortEarly: false })
    if (error) {
        // Join all validation messages and show as a single flash error
        const errMsg = error.details.map((el) => el.message).join(". ")
        req.flash("error", errMsg)
        return res.redirect("/signup")
    }
    next()
}