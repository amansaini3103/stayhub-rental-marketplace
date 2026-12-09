const mongoose = require("mongoose");
const Review = require("./review.js");
const Schema = mongoose.Schema;

const imageSchema = new Schema({
    filename: String,
    url: String,
});

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {
        filename: String,
        url: String,
    },
    images: [imageSchema],
    price: Number,
    location: String,
    country: String,
    category: {
        type: String,
        enum: [
            "Trending",
            "Rooms",
            "Iconic Cities",
            "Mountains",
            "Castles",
            "Amazing Pools",
            "Camping",
            "Farms",
            "Arctic",
            "Domes",
            "Boats",
        ],
        default: "Trending",
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});

// Ensure `images` is populated if an older listing only has `image`
listingSchema.post("init", function (doc) {
    if ((!doc.images || doc.images.length === 0) && doc.image && doc.image.url) {
        doc.images = [{ url: doc.image.url, filename: doc.image.filename || "listingimage" }];
    }
});

// Keep `image` (cover image) synced with the first item in `images`
listingSchema.pre("save", function (next) {
    if (this.images && this.images.length > 0) {
        this.image = {
            url: this.images[0].url,
            filename: this.images[0].filename,
        };
    } else if (this.image && this.image.url && (!this.images || this.images.length === 0)) {
        this.images = [{
            url: this.image.url,
            filename: this.image.filename || "listingimage",
        }];
    }
    next();
});

listingSchema.post("findOneAndDelete", async (listing) => {
    console.log("deleting reviews");
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
