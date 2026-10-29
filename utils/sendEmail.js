const nodemailer = require("nodemailer")

// Create a Gmail transporter using App Password from .env
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        // Strip any spaces from the App Password (Gmail shows it with spaces)
        pass: process.env.EMAIL_PASS.replace(/\s/g, ""),
    },
})

/**
 * Sends a password reset email to the user.
 * @param {string} toEmail  - recipient's email address
 * @param {string} resetUrl - the full reset link (includes raw token)
 */
module.exports.sendPasswordResetEmail = async (toEmail, resetUrl) => {
    const mailOptions = {
        from: `"WanderLust" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: "Password Reset Request – WanderLust",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #fe424d;">WanderLust</h2>
                <h3>Reset Your Password</h3>
                <p>You requested a password reset. Click the button below to set a new password.</p>
                <p style="margin: 24px 0;">
                    <a href="${resetUrl}"
                       style="background-color:#fe424d; color:#fff; padding:12px 24px; border-radius:6px; text-decoration:none; font-weight:bold;">
                        Reset Password
                    </a>
                </p>
                <p style="color:#888; font-size:0.85rem;">This link will expire in <strong>1 hour</strong>.</p>
                <p style="color:#888; font-size:0.85rem;">If you did not request this, you can safely ignore this email. Your password will not change.</p>
                <hr style="border:none; border-top:1px solid #eee; margin-top:24px;">
                <p style="color:#aaa; font-size:0.75rem;">WanderLust – Explore the world, one stay at a time.</p>
            </div>
        `,
    }

    await transporter.sendMail(mailOptions)
}
