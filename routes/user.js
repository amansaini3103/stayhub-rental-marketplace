const  express = require("express")
const router = express.Router()
const User = require("../models/user.js")
const wrapAsync = require("../utils/wrapAsync.js")
const passport = require("passport")
const {saveRedirectUrl, validateSignup} = require("../middleware.js")
const userController = require("../controllers/users.js")

router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(validateSignup, wrapAsync(userController.signup))


router.route("/login")
.get(userController.renderLoginForm)
.post(saveRedirectUrl,passport.authenticate("local",{failureRedirect:'/login',failureFlash:true}),
userController.login)


router.get("/logout",userController.logout)

// Forgot password routes
router.route("/forgot-password")
    .get(userController.renderForgotPasswordForm)
    .post(wrapAsync(userController.forgotPassword))

// Reset password routes (token comes from email link)
router.route("/reset-password/:token")
    .get(wrapAsync(userController.renderResetPasswordForm))
    .post(wrapAsync(userController.resetPassword))

// Email verification route (token from email link)
router.get("/verify-email/:token", wrapAsync(userController.verifyEmail))

// Resend verification email routes
router.route("/resend-verification")
    .get(userController.renderResendVerificationForm)
    .post(wrapAsync(userController.resendVerification))

module.exports = router