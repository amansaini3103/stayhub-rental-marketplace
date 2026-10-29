const User = require("../models/user")
const crypto = require("crypto")
const { sendPasswordResetEmail, sendVerificationEmail } = require("../utils/sendEmail")

module.exports.renderSignupForm = (req,res)=>{
    res.render("users/signup.ejs")
}

module.exports.signup = async (req, res) => {
    try {
        let { username, email, password } = req.body

        // Check if an account already exists with this email
        const existingEmail = await User.findOne({ email })
        if (existingEmail) {
            req.flash("error", "An account with that email address already exists.")
            return res.redirect("/signup")
        }

        // Generate a cryptographically secure random token for email verification
        const rawToken = crypto.randomBytes(32).toString("hex")
        const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")

        const newUser = new User({
            email,
            username,
            isVerified: false,
            verificationToken: hashedToken,
            verificationTokenExpiry: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        })

        const registeredUser = await User.register(newUser, password)

        // Build verification link using the RAW token
        const verifyUrl = `${process.env.APP_URL}/verify-email/${rawToken}`

        try {
            await sendVerificationEmail(registeredUser.email, verifyUrl)
            req.flash("success", "Registration successful! A verification link has been sent to your email. Please verify before logging in.")
            res.redirect("/login")
        } catch (emailErr) {
            console.error("Verification email failed to send:", emailErr)
            req.flash("error", "Account created, but failed to send verification email. Please use the resend verification link.")
            res.redirect("/login")
        }
    } catch (e) {
        req.flash("error", e.message)
        res.redirect("/signup")
    }
}

module.exports.renderLoginForm = (req,res)=>{
    res.render("users/login.ejs")
}

module.exports.login = async (req, res, next) => {
    // Check if the user has verified their email address
    if (!req.user.isVerified) {
        req.logout((err) => {
            if (err) return next(err)
            req.flash("error", "Please verify your email address before logging in. Check your inbox or request a new verification link below.")
            return res.redirect("/login")
        })
        return
    }

    req.flash("success", "Welcome back to Wanderlust!")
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

// GET /verify-email/:token — verify email address with token from email link
module.exports.verifyEmail = async (req, res) => {
    const { token } = req.params

    // Hash the raw token to compare with stored DB hash
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

    const user = await User.findOne({
        verificationToken: hashedToken,
        verificationTokenExpiry: { $gt: Date.now() },
    })

    if (!user) {
        req.flash("error", "Verification link is invalid or has expired.")
        return res.redirect("/resend-verification")
    }

    user.isVerified = true
    user.verificationToken = undefined
    user.verificationTokenExpiry = undefined
    await user.save()

    req.flash("success", "Email verified successfully! You can now log in.")
    res.redirect("/login")
}

// GET /resend-verification — render form to request a new verification email
module.exports.renderResendVerificationForm = (req, res) => {
    res.render("users/resend-verification.ejs")
}

// POST /resend-verification — generate new verification token and email it
module.exports.resendVerification = async (req, res) => {
    const { email } = req.body
    const user = await User.findOne({ email })

    // Generic message to prevent email enumeration
    if (!user) {
        req.flash("success", "If an unverified account with that email exists, a new verification link has been sent.")
        return res.redirect("/login")
    }

    if (user.isVerified) {
        req.flash("success", "Your email address is already verified. Please log in.")
        return res.redirect("/login")
    }

    // Generate fresh token
    const rawToken = crypto.randomBytes(32).toString("hex")
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")

    user.verificationToken = hashedToken
    user.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    await user.save()

    const verifyUrl = `${process.env.APP_URL}/verify-email/${rawToken}`

    try {
        await sendVerificationEmail(user.email, verifyUrl)
        req.flash("success", "A new verification link has been sent to your email. Please check your inbox.")
    } catch (err) {
        console.error("Resend verification email failed:", err)
        req.flash("error", "Failed to send email. Please try again later.")
    }

    res.redirect("/login")
}
