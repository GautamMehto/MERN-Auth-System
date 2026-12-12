import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { assets } from "../assets/assets";
import axios from "axios";
import { AppContent } from "../context/AppContext";

const OTP_LENGTH = 6;
const MIN_PASSWORD_LENGTH = 8;

const API = {
  sendOtp: "/api/auth/send-reset-otp",
  resetPassword: "/api/auth/reset-password",
};

const ResetPassword = () => {
  const navigate = useNavigate();
  const { backendUrl } = useContext(AppContent);

  // Step management
  const [step, setStep] = useState(1);

  // Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [password, setPassword] = useState("");

  // OTP input references
  const inputRefs = useRef([]);

  // Loading state
  const [loading, setLoading] = useState(false);

  // Focus first OTP input when Step 2 appears
  useEffect(() => {
    if (step === 2) {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  // Check whether reset button should be enabled
  const isResetFormValid =
    otp.every((digit) => digit !== "") &&
    password.length >= MIN_PASSWORD_LENGTH;

  // Common error handler
  const handleError = (error) => {
    toast.error(
      error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again.",
    );
  };

  // Step 1: Send OTP to email
  const onEmailSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { data } = await axios.post(
        backendUrl + API.sendOtp,
        { email },
        { withCredentials: true },
      );

      if (data.success) {
        toast.success(data.message);
        setStep(2);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP input changes
  const handleOtpChange = (value, index) => {
    const digits = value.replace(/\D/g, "").slice(0, OTP_LENGTH);

    if (!digits) {
      const updatedOtp = [...otp];
      updatedOtp[index] = "";
      setOtp(updatedOtp);
      return;
    }

    const updatedOtp = [...otp];

    digits.split("").forEach((digit, i) => {
      if (index + i < OTP_LENGTH) {
        updatedOtp[index + i] = digit;
      }
    });

    setOtp(updatedOtp);

    // Move focus to next empty input
    const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);

    inputRefs.current[nextIndex]?.focus();
  };

  // Handle Backspace and arrow keys
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP paste
  const handleOtpPaste = (e) => {
    e.preventDefault();

    const pastedDigits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedDigits) return;

    const updatedOtp = Array(OTP_LENGTH).fill("");

    pastedDigits.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);

    const nextIndex = Math.min(pastedDigits.length, OTP_LENGTH - 1);

    inputRefs.current[nextIndex]?.focus();
  };

  // Step 2: Reset password with OTP

  const onNewPasswordSubmitHandler = async (e) => {
    e.preventDefault();

    if (!isResetFormValid) {
      toast.error("Please enter a valid OTP and password.");
      return;
    }

    try {
      setLoading(true);

      console.log("1. Password reset request started");

      const response = await axios.post(
        backendUrl + API.resetPassword,
        {
          email,
          otp: otp.join(""),
          newPassword: password,
        },
        {
          withCredentials: true,
        },
      );

      console.log("2. Backend response received:", response);
      console.log("3. Response data:", response.data);

      const { data } = response;

      if (data.success) {
        console.log("4. Password reset successful");

        toast.success(data.message || "Password reset successfully!");

        setOtp(Array(OTP_LENGTH).fill(""));
        setPassword("");

        console.log("5. Navigating to home page");

        navigate("/", { replace: true });
      } else {
        console.log("Backend returned success: false", data);
        toast.error(data.message || "Password reset failed");
      }
    } catch (error) {
      console.error("Password reset error:", error);

      if (error.code === "ECONNABORTED") {
        toast.error("Request timed out. Please check your backend.");
      } else {
        handleError(error);
      }
    } finally {
      console.log("6. Finally block executed");

      setLoading(false);
    }
  };

  // Common styles
  const inputWrapper =
    "mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]";

  const buttonStyle =
    "w-full capitalize rounded-full bg-linear-to-br from-indigo-500 to-indigo-900 text-white font-medium py-2.5 mt-2 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed";

  // Render current step
  const renderForm = () => {
    switch (step) {
      // STEP 1: Email
      case 1:
        return (
          <form
            onSubmit={onEmailSubmitHandler}
            className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm"
          >
            <h1 className="text-white text-2xl font-semibold text-center">
              Reset Password
            </h1>

            <p className="text-center mb-6 text-indigo-300">
              Enter your registered email address.
            </p>

            <div className={inputWrapper}>
              <img src={assets.mail_icon} alt="mail icon" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent outline-none text-white w-full"
                placeholder="Enter registered email"
                required
              />
            </div>

            <button type="submit" disabled={loading} className={buttonStyle}>
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        );

      // STEP 2: OTP + New Password
      case 2:
        return (
          <form
            onSubmit={onNewPasswordSubmitHandler}
            className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm"
          >
            <h1 className="text-white text-2xl font-semibold text-center">
              Reset Password
            </h1>

            <p className="text-center mb-6 text-indigo-300">
              Enter the OTP sent to {email} and create a new password.
            </p>

            {/* OTP Section */}
            <label className="block text-white mb-3">Enter 6-digit OTP</label>

            <div
              className="flex justify-between gap-2 mb-6"
              onPaste={handleOtpPaste}
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, index)}
                  onKeyDown={(e) => handleOtpKeyDown(e, index)}
                  maxLength={OTP_LENGTH}
                  required
                  className="size-12 min-w-0 bg-[#333A5C] text-white text-center text-xl rounded-md outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ))}
            </div>

            {/* New Password Section */}
            <label className="block text-white mb-3">Enter New Password</label>

            <div className={inputWrapper}>
              <img src={assets.lock_icon} alt="lock icon" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-transparent outline-none text-white w-full"
                placeholder="Enter new password"
                minLength={MIN_PASSWORD_LENGTH}
                required
              />
            </div>

            <p className="text-xs text-indigo-300 mb-3">
              Password must contain at least 8 characters.
            </p>

            {/* Reset Password Button */}
            <button
              type="submit"
              disabled={!isResetFormValid || loading}
              className={buttonStyle}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            {/* Change Email */}
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setOtp(Array(OTP_LENGTH).fill(""));
                setPassword("");
              }}
              className="text-indigo-300 text-center w-full mt-4 hover:underline"
            >
              Change email address
            </button>
          </form>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to-purple-400 px-4">
      <Link
        to="/"
        className="flex gap-1 items-center cursor-pointer absolute left-5 sm:left-10 top-4"
      >
        <img src={assets.fav_icon} alt="logo-icon" className="sm:w-11" />

        <p className="text-xl font-bold">MERN auth</p>
      </Link>

      {renderForm()}
    </div>
  );
};

export default ResetPassword;
