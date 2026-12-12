import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import transporter from "../config/nodemailer.js";

export const register = async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.json({
      success: false,
      message: "Please provide all the required fields",
    });
  }
  try {
    const userExists = await userModel.findOne({ email });
    if (userExists) {
      return res.json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new userModel({ name, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Sending Welcome email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: `Welcome ${name} - MERN Authentication System!`,
      text: `Hi ${name},

Welcome to the MERN Authentication System!

Your account has been successfully created, and your email address has been verified.

You can now log in and start using your account.

If you have any questions or need assistance, feel free to contact us.

Best regards,
The MERN Authentication System Team`,
      html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0; padding:24px; font-family:Arial,sans-serif; background:#f4f4f5; color:#27272a;">
        <div style="max-width:560px; margin:0 auto; padding:32px; background:#ffffff; border-radius:12px;">
          <h2 style="color:#18181b;">Welcome aboard, ${name}!</h2>

          <p>Welcome to the <strong>MERN Authentication System</strong>.</p>

          <p>
            Your account has been successfully created, and your email
            address has been verified.
          </p>

          <p>You can now log in and start using your account.</p>

          <p>
            If you have any questions or need assistance, feel free to
            contact us.
          </p>

          <p style="margin-top:32px;">
            Best regards,<br />
            <strong>The MERN Authentication System Team</strong>
          </p>
        </div>
      </body>
    </html>
  `,
    };

    await transporter.sendMail(mailOptions);
    return res.json({ success: true, message: "Account Created Successfully" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({
      success: false,
      message: "Email and Password are Required!",
    });
  }
  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "User Not Found" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invaild Password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ success: true, message: "User Logged In Successfully" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });

    return res.json({ success: true, message: "User Logged out" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const sendVerifyOtp = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await userModel.findById(userId);
    if (user.isAccountVerified) {
      return res.json({ success: true, message: "Already Verified." });
    }
    const otp = Math.floor(10000 + Math.random() * 900000);
    user.verifyOtp = otp;
    user.verifyOtpExpiredAt = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();
    // Sending OTP email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Verify OTP - MERN Authentication System",
      text: `Hi ${user.name},

Welcome to the MERN Authentication System!

To verify your email address and activate your account, please use the OTP below:

Your OTP: ${otp}

This OTP is valid for 10 minutes. Please do not share it with anyone.

If you did not request this verification, please ignore this email.

Best regards,
The MERN Authentication System Team`,
      html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0; padding:24px; background:#f4f4f5; font-family:Arial,sans-serif; color:#27272a;">
        <div style="max-width:560px; margin:0 auto; padding:32px; background:#ffffff; border-radius:12px;">

          <h2 style="margin-top:0; color:#18181b;">
            Verify Your Account
          </h2>

          <p>Hi ${user.name},</p>

          <p>
            Welcome to the <strong>MERN Authentication System!</strong>
          </p>

          <p>
            Please use the OTP below to verify your email address
            and activate your account.
          </p>

          <div style="margin:28px 0; padding:24px; text-align:center; background:#f4f4f5; border-radius:8px;">
            <p style="margin:0 0 12px; font-size:14px; color:#71717a;">
              Your verification code
            </p>
            <h1 style="margin:0; font-size:32px; letter-spacing:8px; color:#4f46e5;">
              ${otp}
            </h1>
          </div>

          <p>
            This OTP will expire in
            <strong>10 minutes</strong>.
          </p>

          <p style="font-size:14px; color:#52525b;">
            For your security, do not share this code with anyone.
          </p>

          <p>
            If you did not request this verification, please ignore
            this email.
          </p>

          <p style="margin-top:32px;">
            Best regards,<br />
            <strong>The MERN Authentication System Team</strong>
          </p>

          <hr style="margin-top:28px; border:none; border-top:1px solid #e4e4e7;" />

          <p style="font-size:12px; color:#a1a1aa; text-align:center;">
            This is an automated email. Please do not reply.
          </p>

        </div>
      </body>
    </html>
  `,
    };

    await transporter.sendMail(mailOptions);
    return res.json({
      success: true,
      message: `Verification OTP sent to your Email Address :- ${user.email}`,
    });
  } catch (error) {
    return res.json({ success: false, message: "Internal Error Occured" });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!otp) {
      return res.json({ success: false, message: "OTP are required!" });
    }
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isAccountVerified) {
      return res.status(400).json({
        success: false,
        message: "Account is already verified",
      });
    }
    if (!user.verifyOtp || String(user.verifyOtp) !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }
    if (!user.verifyOtpExpiredAt || user.verifyOtpExpiredAt <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpiredAt = 0;

    await user.save();
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Email Verified Successfully🎉 - MERN Authentication System",

      text: `Hi ${user.name},

Congratulations! Your email address has been successfully verified.

Your MERN Authentication System account is now verified, and you're all set to enjoy the platform.

We're happy to have you with us!

If you have any questions or need assistance, feel free to contact us.

Best regards,
The MERN Authentication System Team`,

      html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,sans-serif;color:#27272a;">
        <div style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px;">

          <div style="text-align:center;margin-bottom:24px;">
            <div style="font-size:48px;">✅</div>
            <h2 style="color:#16a34a;margin-bottom:8px;">
              Email Verified Successfully!
            </h2>
            <p style="color:#71717a;">
              Your account is now verified.
            </p>
          </div>

          <p>Hi ${user.name},</p>

          <p>
            Congratulations! Your email address has been
            successfully verified.
          </p>

          <p>
            Your <strong>MERN Authentication System</strong>
            account is now verified, and you're all set to
            enjoy the platform.
          </p>

          <div style="margin:28px 0;padding:20px;background:#f0fdf4;border-radius:8px;text-align:center;">
            <p style="margin:0;color:#166534;font-size:16px;">
              ✓ Email verification completed
            </p>
          </div>

          <p>We're happy to have you with us!</p>

          <p>
            If you have any questions or need assistance,
            feel free to contact us.
          </p>

          <p style="margin-top:32px;">
            Best regards,<br />
            <strong>The MERN Authentication System Team</strong>
          </p>

          <hr style="margin-top:28px;border:none;border-top:1px solid #e4e4e7;" />

          <p style="font-size:12px;color:#a1a1aa;text-align:center;">
            This is an automated email. Please do not reply.
          </p>

        </div>
      </body>
    </html>
  `,
    };

    await transporter.sendMail(mailOptions);
    return res
      .status(200)
      .json({ success: true, message: "Email Verified Successfully" });
  } catch (error) {
    return res.json({ success: false, message: "Failed to verify email" });
  }
};

export const isAuthenticated = async (req, res) => {
  try {
    return res.json({
      success: true,
      messages: "Authorized User",
    });
  } catch (error) {
    return res.json({
      success: false,
      messages: "Unauthorized User.",
    });
  }
};

export const sendResetOtp = async (req, res) => {
  const { userId, email } = req.body;
  if (!email) {
    return res
      .status(400)
      .json({ success: false, message: "Email is required" });
  }

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User Not Found" });
    }

    const otp = Math.floor(10000 + Math.random() * 900000);
    user.resetOtp = otp;
    user.resetOtpExpiredAt = Date.now() + 15 * 60 * 1000;

    await user.save();
    // Sending Reset password OTP Via email
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset OTP - MERN Authentication System",

      text: `Hi ${user.name},

We received a request to reset your account password.

Please use the OTP below to verify your identity and proceed with resetting your password.

Your Password Reset OTP: ${otp}

This OTP is valid for 10 minutes. For your security, please do not share this code with anyone.

If you did not request a password reset, please ignore this email. Your password will remain unchanged.

Best regards,
      The MERN Authentication System Team`,

      html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,sans-serif;color:#27272a;">
        <div style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px;">

          <div style="text-align:center;margin-bottom:24px;">
            <div style="font-size:44px;">🔐</div>
            <h2 style="color:#18181b;margin-bottom:8px;">
              Reset Your Password
            </h2>
            <p style="color:#71717a;">
              Secure your account with OTP verification.
            </p>
          </div>

          <p>Hi ${user.name},</p>

          <p>
            We received a request to reset your account password.
            Use the verification code below to verify your identity
            and continue with the password reset process.
          </p>

          <div style="margin:28px 0;padding:24px;text-align:center;background:#f4f4f5;border-radius:8px;">
            <p style="margin:0 0 12px;font-size:14px;color:#71717a;">
              Your Password Reset OTP
            </p>
            <h1 style="margin:0;font-size:32px;letter-spacing:8px;color:#4f46e5;">
              ${otp}
            </h1>
          </div>

          <p>
            This OTP will expire in <strong>10 minutes</strong>.
          </p>

          <p style="font-size:14px;color:#52525b;">
            For your security, never share this code with anyone.
          </p>

          <div style="margin:24px 0;padding:16px;background:#fff7ed;border-radius:8px;">
            <p style="margin:0;font-size:14px;color:#9a3412;">
              <strong>Didn't request a password reset?</strong><br />
              You can safely ignore this email. Your password will
              remain unchanged unless you complete the reset process.
            </p>
          </div>

          <p style="margin-top:32px;">
            Best regards,<br />
            <strong>The MERN Authentication System Team</strong>
          </p>

          <hr style="margin-top:28px;border:none;border-top:1px solid #e4e4e7;" />

          <p style="font-size:12px;color:#a1a1aa;text-align:center;">
            This is an automated email. Please do not reply.
          </p>

        </div>
      </body>
    </html>
  `,
    };

    await transporter.sendMail(mailOptions);
    return res.json({
      success: true,
      message: `Reset Password OTP sent`,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!otp) {
    return res.status(400).json({ success: false, message: "OTP Required!" });
  }
  if (!newPassword) {
    return res
      .status(400)
      .json({ success: false, message: "New Password Required!" });
  }
  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    if (user.resetOtp == "" || user.resetOtp != String(otp)) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (user.resetOtpExpiredAt < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }
    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = newHashedPassword;
    user.resetOtp = "";
    user.resetOtpExpiredAt = 0;

    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Password Reset Successfully - MERN Authentication System",

      text: `Hi ${user.name},

Your account password has been successfully reset.

You can now log in to your account using your new password.

If you did not make this change, please contact our support team immediately and secure your account.

For your security, never share your password with anyone.

Best regards,
The MERN Authentication System Team`,

      html: `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,sans-serif;color:#27272a;">
        <div style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:12px;">

          <div style="text-align:center;margin-bottom:24px;">
            <div style="font-size:44px;">✅</div>
            <h2 style="color:#16a34a;margin-bottom:8px;">
              Password Reset Successful!
            </h2>
            <p style="color:#71717a;">
              Your account password has been updated.
            </p>
          </div>

          <p>Hi ${user.name},</p>

          <p>
            Your password for the
            <strong>MERN Authentication System</strong>
            has been successfully reset.
          </p>

          <div style="margin:28px 0;padding:20px;background:#f0fdf4;border-radius:8px;text-align:center;">
            <p style="margin:0;color:#166534;font-size:16px;">
              ✓ Password updated successfully
            </p>
          </div>

          <p>
            You can now log in to your account using your new password.
          </p>

          <div style="margin:24px 0;padding:16px;background:#fff7ed;border-radius:8px;">
            <p style="margin:0;font-size:14px;color:#9a3412;">
              <strong>Didn't reset your password?</strong><br />
              If you did not make this change, contact our support team
              immediately and take steps to secure your account.
            </p>
          </div>

          <p>
            For your security, never share your password with anyone.
          </p>

          <p style="margin-top:32px;">
            Best regards,<br />
            <strong>The MERN Authentication System Team</strong>
          </p>

          <hr style="margin-top:28px;border:none;border-top:1px solid #e4e4e7;" />

          <p style="font-size:12px;color:#a1a1aa;text-align:center;">
            This is an automated email. Please do not reply.
          </p>

        </div>
      </body>
    </html>
  `,
    };

    await transporter.sendMail(mailOptions);
    return res.status(200).json({
      success: true,
      message: "Password reset successfully!",
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
