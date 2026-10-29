const User = require("../models/user")
const crypto = require("crypto")
const { sendPasswordResetEmail } = require("../utils/sendEmail")

module.exports.renderSignupForm = (req,res)=>{
    res.render("users/signup.ejs")
}

module.exports.signup = async(req,res)=>{
    try{
        let {username,email,password} = req.body
    const newUser = new User({email,username})
    const registeredUser =await User.register(newUser,password)
    console.log(registeredUser)
    req.login(registeredUser,(err)=>{
        if(err){
            next(err)
        }
        else{req.flash("success","Welcome to Wanderlust")
        res.redirect("/listings")} 
       
    })
   
    }catch(e){
        req.flash("error",e.message)
        res.redirect("/signup")
    }
   
}

module.exports.renderLoginForm = (req,res)=>{
    res.render("users/login.ejs")
}

module.exports.login =async(req,res)=>{
req.flash("success","Welcome back to Wanderlust!")
let redirectUrl = res.locals.redirectUrl || "/listings"
res.redirect(redirectUrl)
}

module.exports.logout = (req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err)
        }
        req.flash("success","you are logged out")
        res.redirect("/listings")
    })
}

// GET /forgot-password — render the "enter your email" form
module.exports.renderForgotPasswordForm = (req, res) => {
    res.render("users/forgot-password.ejs")
}

// POST /forgot-password — generate token, save to DB, send email
module.exports.forgotPassword = async (req, res) => {
    const { email } = req.body
    const user = await User.findOne({ email })

    // Always show the same message to avoid email enumeration attacks
    if (!user) {
        req.flash("success", "If that email exists, a reset link has been sent.")
        return res.redirect("/forgot-password")
    }

    // Generate a cryptographically secure random token
    const rawToken = crypto.randomBytes(32).toString("hex")

    // Store only the SHA-256 hash in the DB (never store the raw token)
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")

    user.resetPasswordToken = hashedToken
    user.resetPasswordExpiry = Date.now() + 60 * 60 * 1000  // 1 hour from now
    await user.save()

    // Build the reset URL using the RAW token (what gets emailed)
    const resetUrl = `${process.env.APP_URL}/reset-password/${rawToken}`

    try {
        await sendPasswordResetEmail(user.email, resetUrl)
        req.flash("success", "Password reset link sent! Check your inbox.")
    } catch (err) {
        // Clean up token if email fails
        user.resetPasswordToken = undefined
        user.resetPasswordExpiry = undefined
        await user.save()
        req.flash("error", "Failed to send email. Please try again later.")
    }

    res.redirect("/forgot-password")
}

// GET /reset-password/:token — validate token and render the new-password form
module.exports.renderResetPasswordForm = async (req, res) => {
    const { token } = req.params

    // Hash the token from URL to compare with stored hash
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpiry: { $gt: Date.now() },  // must not be expired
    })

    if (!user) {
        req.flash("error", "Reset link is invalid or has expired.")
        return res.redirect("/forgot-password")
    }

    res.render("users/reset-password.ejs", { token })
}

// POST /reset-password/:token — set the new password, clear token
module.exports.resetPassword = async (req, res) => {
    const { token } = req.params
    const { password, confirmPassword } = req.body

    if (password !== confirmPassword) {
        req.flash("error", "Passwords do not match.")
        return res.redirect(`/reset-password/${token}`)
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpiry: { $gt: Date.now() },
    })

    if (!user) {
        req.flash("error", "Reset link is invalid or has expired.")
        return res.redirect("/forgot-password")
    }

    // passport-local-mongoose's setPassword hashes the new password properly
    await user.setPassword(password)
    user.resetPasswordToken = undefined
    user.resetPasswordExpiry = undefined
    await user.save()

    req.flash("success", "Password updated! Please log in with your new password.")
    res.redirect("/login")
}