const Listing = require("../models/listing");
const { cloudinary } = require("../cloudConfig.js");

module.exports.index = async (req, res) => {
    const { q, category, minPrice, maxPrice, location } = req.query;
    let queryConditions = [];

    // 1. Search keyword (matches title, description, location, country, or category)
    if (q && q.trim()) {
        const qRegex = new RegExp(q.trim(), "i");
        queryConditions.push({
            $or: [
                { title: qRegex },
                { description: qRegex },
                { location: qRegex },
                { country: qRegex },
                { category: qRegex },
            ],
        });
    }

    // 2. Category filter
    if (category && category.trim()) {
        queryConditions.push({
            category: new RegExp(`^${category.trim()}$`, "i"),
        });
    }

    // 3. Specific location filter
    if (location && location.trim()) {
        const locRegex = new RegExp(location.trim(), "i");
        queryConditions.push({
            $or: [
                { location: locRegex },
                { country: locRegex },
            ],
        });
    }

    // 4. Price range filter
    if ((minPrice !== undefined && minPrice !== "") || (maxPrice !== undefined && maxPrice !== "")) {
        let priceFilter = {};
        if (minPrice !== undefined && minPrice !== "" && !isNaN(minPrice)) {
            priceFilter.$gte = Number(minPrice);
        }
        if (maxPrice !== undefined && maxPrice !== "" && !isNaN(maxPrice)) {
            priceFilter.$lte = Number(maxPrice);
        }
        if (Object.keys(priceFilter).length > 0) {
            queryConditions.push({ price: priceFilter });
        }
    }

    const finalQuery = queryConditions.length > 0 ? { $and: queryConditions } : {};
    const allListings = await Listing.find(finalQuery);

    // Dynamic price bounds across all listings for sliders
    const priceStats = await Listing.aggregate([
        {
            $group: {
                _id: null,
                minPrice: { $min: "$price" },
                maxPrice: { $max: "$price" },
            },
        },
    ]);
    const dynamicMin = priceStats[0]?.minPrice || 0;
    const dynamicMax = priceStats[0]?.maxPrice || 50000;

    res.render("listings/index.ejs", {
        allListings,
        currentFilters: {
            q: q ? q.trim() : "",
            category: category ? category.trim() : "",
            minPrice: minPrice !== undefined ? minPrice : "",
            maxPrice: maxPrice !== undefined ? maxPrice : "",
            location: location ? location.trim() : "",
        },
        priceBounds: {
            min: dynamicMin,
            max: dynamicMax,
        },
    });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    // Handle multiple uploaded images from Cloudinary via Multer
    if (req.files && req.files.length > 0) {
        newListing.images = req.files.map((file) => ({
            url: file.path,
            filename: file.filename,
        }));
        newListing.image = {
            url: req.files[0].path,
            filename: req.files[0].filename,
        };
    }

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs", { listing });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    // Update text fields
    Object.assign(listing, req.body.listing);

    // If new images were uploaded, append them to the gallery
    if (req.files && req.files.length > 0) {
        const newImages = req.files.map((file) => ({
            url: file.path,
            filename: file.filename,
        }));
        listing.images.push(...newImages);
    }

    // If any existing images were selected for deletion
    if (req.body.deleteImages && req.body.deleteImages.length > 0) {
        const deleteArray = Array.isArray(req.body.deleteImages)
            ? req.body.deleteImages
            : [req.body.deleteImages];

        // Delete each selected image from Cloudinary
        for (let filename of deleteArray) {
            if (filename && filename !== "listingimage") {
                await cloudinary.uploader.destroy(filename);
            }
        }

        // Remove from document's images array
        listing.images = listing.images.filter(
            (img) => !deleteArray.includes(img.filename)
        );
    }

    // Keep primary cover image in sync
    if (listing.images && listing.images.length > 0) {
        listing.image = {
            url: listing.images[0].url,
            filename: listing.images[0].filename,
        };
    }

    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    if (listing && listing.images && listing.images.length > 0) {
        // Remove associated images from Cloudinary
        for (let img of listing.images) {
            if (img.filename && img.filename !== "listingimage") {
                try {
                    await cloudinary.uploader.destroy(img.filename);
                } catch (err) {
                    console.error("Error deleting image from Cloudinary:", err);
                }
            }
        }
    }

    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
