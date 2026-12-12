import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";

const Signup = () => {
  const { backendUrl, setIsLoggedIn, getUserData } = useContext(AppContent);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendUrl + "/api/auth/register", {
        name,
        email,
        password,
      });
      if (data.success) {
        setIsLoggedIn(true);
        await getUserData();
        navigate("/");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-linear-to-br from-blue-200 to-purple-400">
      <Link
        to={"/"}
        className=" flex gap-1 items-center cursor-pointer absolute left-5 sm:left-10 top-4"
      >
        <img src={assets.fav_icon} alt="logo-icon" className="sm:w-11" />
        <p className="text-xl font-bold">MERN auth</p>
      </Link>
      <div className="bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm">
        <h2 className="text-3xl font-semibold text-white text-left">
          Create Account
        </h2>
        <p className="text-left text-sm mb-6">
          Create your account to get started
        </p>

        <form onSubmit={onSubmitHandler}>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img src={assets.person_icon} alt="person icon" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-transparent outline-none text-white w-full"
              placeholder="Enter Full Name"
              required
            />
          </div>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img src={assets.mail_icon} alt="mail icon" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent outline-none text-white w-full"
              placeholder="Enter Email Address"
              required
            />
          </div>
          <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
            <img src={assets.lock_icon} alt="lock icon" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent outline-none text-white w-full"
              placeholder="Enter Password"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full capitalize rounded-full bg-linear-to-br from-indigo-500 to-indigo-900 text-white font-medium py-2.5 mt-2 cursor-pointer hover:opacity-90 transition-opacity"
          >
            Create Account
          </button>
        </form>

        <p className="text-gray-400 text-center text-xs mt-4">
          Already have an Account?{" "}
          <Link to="/login" className="text-blue-400 underline cursor-pointer">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
