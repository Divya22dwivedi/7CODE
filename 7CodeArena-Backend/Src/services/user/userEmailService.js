const User = require("../../models/userModel");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const sendEmail = require("../../utils/sendMail");
const validator = require("validator");
const verifyTurnstileToken = require("../../utils/verifyTurnstile");

const sendEmailVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // If already verified
    if (user.emailVerified) {
      return res.status(200).json({
        message: "Email is already verified",
      });
    }

    // Generate token
    const verifyToken = crypto.randomBytes(32).toString("hex");

    user.emailVerifyToken = crypto
      .createHash("sha256")
      .update(verifyToken)
      .digest("hex");

    user.emailVerifyExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24h

    await user.save({ validateBeforeSave: false });

    const verifyURL = `${process.env.FRONTEND_URL}/verify-email/${verifyToken}`;

    const message = `
Verify your email address

Click the link below to verify your email:

${verifyURL}

This link will expire in 24 hours.
`;

    await sendEmail({
      email: user.emailId,
      subject: "Verify your email",
      message,
    });

    res.status(200).json({
      success: true,
      message: "Verification email sent successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      emailVerifyToken: hashedToken,
      emailVerifyExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired verification link",
      });
    }

    user.emailVerified = true;
    user.emailVerifyToken = undefined;
    user.emailVerifyExpiry = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const forgotPassword = async (req, res) => {
    let user;
    try {
        const { emailId, turnstileToken } = req.body;

        if (!emailId) {
            return res.status(400).json({ error: "Please provide an email address" });
        }

        // 1. Cloudflare Turnstile Verification
        if (!turnstileToken) {
            return res.status(400).json({ error: "Security check is missing." });
        }

        const turnstileValid = await verifyTurnstileToken(turnstileToken, req.ip);

        if (!turnstileValid) {
            return res.status(403).json({
                error: "Security verification failed.",
                message: "Security verification failed. Please try again.",
            });
        }

        // 2. Find user
        user = await User.findOne({ emailId: emailId.toLowerCase() });

        if (!user) {
            // Production suggestion: Use 404 only if you don't mind leaking user existence, 
            // otherwise use 200 with a generic message.
            return res.status(200).json({
  success: true,
  message: "If an account exists, a password reset link has been sent."
});

        }

        // 3. Generate Reset Token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // 4. Hash token and save to DB
        const hashResetToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.forgotPasswordToken = hashResetToken;
        user.forgotPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 Minutes

        await user.save({ validateBeforeSave: false });

        // 5. Create Reset URL
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetPasswordURL = `${frontendUrl}/accounts/password/reset/${resetToken}`;

        const message = `Use the following link to reset your password:\n\n${resetPasswordURL}\n\nThis link will expire in 30 minutes.`;

        // 6. Send the email
        try {
            await sendEmail({
                email: user.emailId,
                subject: 'Password Reset Request',
                message
            });

            res.status(200).json({
                success: true,
                message: `Password reset link sent to ${user.emailId}`
            });

        } catch (emailErr) {
            // Clean up tokens if email fails
            user.forgotPasswordToken = undefined;
            user.forgotPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            
            return res.status(500).json({ error: "Email could not be sent. Please try again later." });
        }

    } catch (err) {
        res.status(500).json({
            success: false,
            error: "Internal Server Error: " + err.message
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password, confirmPassword, turnstileToken } = req.body;

        // 1. Basic Validation
        if (!password || !confirmPassword) {
            throw new Error("Password and Confirm Password are required");
        }

        if (password !== confirmPassword) {
            throw new Error("Passwords do not match");
        }

         // 1. Cloudflare Turnstile Verification
        if (!turnstileToken) {
            return res.status(400).json({ error: "Security check is missing." });
        }

        const turnstileValid = await verifyTurnstileToken(turnstileToken, req.ip);

        if (!turnstileValid) {
            return res.status(403).json({
                error: "Security verification failed.",
                message: "Security verification failed. Please try again.",
            });
        }

        // Optional: Ensure the new password is strong
       if (
  password.length > 25 ||
  !validator.isStrongPassword(password, {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
) {
return res.status(400).json({
    success: false,
    field: "password",
    message: "New Password must be 8–25 characters and include uppercase, lowercase, number, and symbol",
  });
}



        // 2. Hash the token from the URL to compare with DB
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // 3. Find user with valid token and check if it hasn't expired
        const user = await User.findOne({
            forgotPasswordToken: hashedToken,
            forgotPasswordExpire: { $gt: Date.now() } // $gt means "Greater Than"
        });

        if (!user) {
           return res.status(400).json({
  success:false,
  message:"Token is invalid or expired"
});

        }

        // 4. Update Password and clear reset fields
        // Hash the new password
        const saltRounds = 10;
        user.password = await bcrypt.hash(password, saltRounds);
        
        // Remove the reset token fields so they can't be used again
        user.forgotPasswordToken = undefined;
        user.forgotPasswordExpire = undefined;

        // Save the user
        await user.save({ validateBeforeSave: false });

        // 5. Success Response
        res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now login with your new password."
        });

    } catch (err) {
        res.status(400).json({
            success: false,
            message: "Error: " + err.message
        });
    }
};

module.exports = {
  sendEmailVerification,
  verifyEmail,
  forgotPassword,
  resetPassword
};