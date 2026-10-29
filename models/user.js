const mongoose = require("mongoose")
const Schema = mongoose.Schema
const passportLocalMongoose = require("passport-local-mongoose")

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
    },
    resetPasswordToken: String,     // SHA-256 hashed token stored in DB
    resetPasswordExpiry: Date,      // token expires after 1 hour
})

userSchema.plugin(passportLocalMongoose)
module.exports = mongoose.model("User",userSchema)