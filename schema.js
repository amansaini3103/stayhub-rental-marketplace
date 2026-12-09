const Joi = require("joi")




module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required().min(0),
        category: Joi.string()
            .valid(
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
                "Boats"
            )
            .optional()
            .allow("", null),
        image: Joi.alternatives().try(
            Joi.object({
                url: Joi.string().allow("", null),
                filename: Joi.string().allow("", null),
            }),
            Joi.string().allow("", null)
        ).optional().allow(null, ""),
    }).required(),
})

module.exports.reviewSchema = Joi.object({
    review:Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        comment:Joi.string().required(),
    }).required()
})

// Validates signup form data before hitting the DB
module.exports.signupSchema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required()
        .messages({
            "string.alphanum": "Username can only contain letters and numbers.",
            "string.min":      "Username must be at least 3 characters.",
            "any.required":    "Username is required.",
        }),
    email: Joi.string()
        .email({ tlds: { allow: false } })   // validates format, no TLD whitelist check
        .required()
        .messages({
            "string.email":   "Please enter a valid email address.",
            "any.required":   "Email is required.",
        }),
    password: Joi.string().min(6).required()
        .messages({
            "string.min":   "Password must be at least 6 characters.",
            "any.required": "Password is required.",
        }),
})

