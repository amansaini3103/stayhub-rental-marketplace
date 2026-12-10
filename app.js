if (process.env.NODE_ENV !== "production") {
    require("dotenv").config()
}
const dns = require("dns");
if (dns.getServers().includes("127.0.0.1")) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const express = require("express")
const app = express()
const mongoose = require("mongoose")
// const Listing = require("./models/listing.js")
const path = require("path")
const methodOverride = require("method-override")
const ejsMate = require("ejs-mate")
// const wrapAsync = require("./utils/wrapAsync.js")
const ExpressError = require("./utils/ExpressError")
// const {listingSchema,reviewSchema} = require("./schema.js")
// const Review = require("./models/review.js")
const session = require("express-session")
const flash = require("connect-flash")
const passport = require("passport")
const LocalStrategy = require("passport-local")
const User = require("./models/user.js")

const listingRouter = require("./routes/listing.js")
const reviewRouter = require("./routes/review.js")
const userRouter = require("./routes/user.js")

const MONGO_URL = process.env.MONGO_URL

main()
    .then(() => {
        console.log("connected to DB")
    })
    .catch((err) => {
        console.log(err)

    })


async function main() {
    await mongoose.connect(MONGO_URL)
}

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))
app.use(express.urlencoded({ extended: true }))
app.use(methodOverride("_method"))
app.engine('ejs', ejsMate)
app.use(express.static(path.join(__dirname, "/public")))

const sessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    },
}

app.use(session(sessionOptions))
app.use(flash())

app.use(passport.initialize())
app.use(passport.session())
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())

app.use((req, res, next) => {
    res.locals.success = req.flash("success")
    res.locals.error = req.flash("error")
    res.locals.currUser = req.user
    res.locals.searchQuery = req.query.q || ""
    next()
})

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     })
//     let registeredUser = await User.register(fakeUser,"helloworld")
//     res.send(registeredUser)
// })

// const validatelisting = (req,res,next)=>{
//     result=listingSchema.validate(req.body)
//     console.log(result)
//     if(result.error){
//         let errMsg = result.error.details.map((el)=>el.message).join(",")
//         throw new ExpressError(400,result.error)
//     }
//     else{
//         next()
//     }
// }

// const validateReview= (req,res,next)=>{
//     result=reviewSchema.validate(req.body)
//     console.log(result)
//     if(result.error){
//         let errMsg = result.error.details.map((el)=>el.message).join(",")
//         throw new ExpressError(400,result.error)
//     }
//     else{
//         next()
//     }
// }

app.use("/listings", listingRouter)
app.use("/listings/:id/reviews", reviewRouter)
app.use("/", userRouter)

// //delete review route
// app.delete("/listings/:id/reviews/:reviewId",wrapAsync(async(req,res)=>{
//     let {id,reviewId}=req.params
//     await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
//     await Review.findByIdAndDelete(reviewId)
//     res.redirect(`/listings/${id}`)
// }))

// app.post("/listings/:id/reviews",validateReview,wrapAsync(async(req,res)=>{
//    let listing= await Listing.findById(req.params.id)
//    let newReview = new Review(req.body.review)
//    listing.reviews.push(newReview)
//    await newReview.save()
//    await listing.save()

//    console.log("new review saved")
//    res.redirect(`/listings/${listing._id}`)
// }) )

// app.delete("/listings/:id",wrapAsync(async(req,res)=>{
//     let {id} =req.params
//     let deletedListing =await Listing.findByIdAndDelete(id)
//     console.log(deletedListing)
//     res.redirect("/listings")
//  }) )

// app.put("/listings/:id",validatelisting, wrapAsync(async(req,res)=>{

//     let {id} =req.params
//     await  Listing.findByIdAndUpdate(id,{...req.body.listing})
//     res.redirect(`/listings/${id}`)
// }))

// app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
//    let {id}=req.params;
//     const listing = await Listing.findById(id).
//     res.render("listings/edit.ejs",{listing})
// })) 

//wrapasync wo error ko handle karaga jo mosnggose ne bheji hai(jaise jab hum alphabets ko price me save kara rahe the ) and custom error tab error throw karaga jab body me koi data na bheja ho (custom error me hum apna exact message html me user side par show kara sakte hai jaise without custom error message show ho raha tha internal server error lekin custom me hum user ko exact bata rahe hai ki send valid data )
// app.post("/listings",validatelisting, wrapAsync(async(req,res,next) =>{

//     const newListing = new Listing(req.body.listing);
//     await newListing.save();
//     res.redirect("/listings")
//    }) 


// )

// app.get("/listings/new",(req,res)=>{
//     res.render("listings/new.ejs")
// })

// app.get("/listings/:id",wrapAsync(async (req,res)=>{
//     let {id}=req.params;
//     const listing = await Listing.findById(id).populate("reviews")
//     // console.log(listing)
//     res.render("listings/show.ejs",{listing})
// }) )

// app.get("/listings",wrapAsync(async (req,res) => {
//     const allListings = await Listing.find({})
//     res.render("listings/index.ejs",{allListings})
//     }) )


// app.get("/testListing" , async(req,res)=>{
//     let sampleListing = new Listing({
//         title:"my new villa",
//         description:"by the beach",
//         price:1200,
//         location:"calangute,goa",
//         country:"india"
//     })
//     await sampleListing.save();
//     console.log("sample was saved")
//     res.send("successful testing")
// })
// app.get("/",(req,res)=>{
//     res.send("Hi,I am root")
// })

app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.all(/.*/, (req, res, next) => {
    next(new ExpressError(404, "page not found!"));
});


app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;

    res.status(statusCode).render("error.ejs", { message })
    // res.status(statusCode).send(message)
})



const PORT = process.env.PORT || 8080
app.listen(PORT, () => {
    console.log(`server is listening to port ${PORT}`)
})