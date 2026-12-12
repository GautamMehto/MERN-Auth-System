import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import React, { useContext, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { AppContent } from "../context/AppContext";

const EmailVerify = () => {
  axios.defaults.withCredentials = true;
  const { backendUrl, isLoggedIn, userData, getUserData } =
    useContext(AppContent);
  const navigate = useNavigate();

  const inputRefs = React.useRef([]);

  const handleInputs = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };
  const handlKeyDown = (e, index) => {
    if (e.key === "Backspace" && e.target.value === "" && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };
  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text");
    const pastedArray = paste.split("");
    pastedArray.forEach((char, index) => {
      if (inputRefs.current(index)) {
        inputRefs.current[index].value = char;
      }
    });
  };

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();
      const OtpArray = inputRefs.current.map((e) => e.value);
      const otp = OtpArray.join("");
      const { data } = await axios.post(
        backendUrl + "/api/auth/verify-account",
        { otp },
      );
      if (data.message) {
        toast.success(data.message);
        getUserData();
        navigate("/");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    isLoggedIn && userData && userData.isAccountVerified && navigate("/");
  }, [isLoggedIn, userData]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-blue-200 to-purple-400">
      <Link
        to={"/"}
        className=" flex gap-1 items-center cursor-pointer absolute left-5 sm:left-10 top-4"
      >
        <img src={assets.fav_icon} alt="logo-icon" className="sm:w-11" />
        <p className="text-xl font-bold">MERN auth</p>
      </Link>

      <form
        onSubmit={onSubmitHandler}
        className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm"
      >
        <h1 className="text-white text-2xl font-semibold text-center">
          Email Verify OTP
        </h1>
        <p className=" text-center mb-6 text-indigo-300">
          Enter 6 digit code sent to your email address.
        </p>

        <div className="flex justify-between mb-8" onPaste={handlePaste}>
          {Array(6)
            .fill(0)
            .map((_, index) => (
              <input
                ref={(e) => (inputRefs.current[index] = e)}
                onInput={(e) => handleInputs(e, index)}
                onKeyDown={(e) => handlKeyDown(e, index)}
                type="text"
                key={index}
                maxLength={1}
                required
                className="size-12 bg-[#333a5c] text-white text-center text-xl rounded-md"
              />
            ))}
        </div>

        <button
          type="submit"
          className="w-full capitalize rounded-full bg-linear-to-br from-indigo-500 to-indigo-900 text-white font-medium py-2.5 mt-2 cursor-pointer hover:opacity-90 transition-opacity"
        >
          Verify Account
        </button>
      </form>
    </div>
  );
};

export default EmailVerify;
