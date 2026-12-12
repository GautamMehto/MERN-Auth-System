import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { useContext } from "react";
import { AppContent } from "../context/AppContext";
import { getInitials } from "../utils/getInitails";
import axios from "axios";
import { toast } from "react-toastify";

const Navbar = () => {
  const navigate = useNavigate();
  const { userData, backendUrl, setUserData, setIsLoggedIn } =
    useContext(AppContent);

  const logout = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(backendUrl + "/api/auth/logout");
      data.success && setIsLoggedIn(false);
      data.success && setUserData(false);
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const sendVerificationOtp = async () => {
    try {
      axios.defaults.withCredentials = true;
      const { data } = await axios.post(
        backendUrl + "/api/auth/send-verify-otp",
      );
      if (data.success) {
        navigate("/email-verify");
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex w-full justify-between items-start px-10 py-4 absolute top-0">
      <Link to={"/"} className=" flex gap-1 items-center cursor-pointer">
        <img src={assets.fav_icon} alt="logo-icon" className="sm:w-11" />
        <p className="text-xl font-bold">MERN auth</p>
      </Link>

      {userData ? (
        <div className="border border-gray-500 rounded-full p-2 text-white bg-black cursor-pointer relative group">
          {getInitials(userData.name)}
          <div className="w-32 absolute hidden group-hover:block top-0 right-0 z-50 text-black rounded pt-10">
            <ul className="list-none m-0 p-2  bg-gray-100 text-sm">
              {!userData.isAccountVerified && (
                <li
                  onClick={sendVerificationOtp}
                  className="py-1 px-2 hover:bg-gray-200 cursor-pointer"
                >
                  Verify Email
                </li>
              )}
              <li
                onClick={logout}
                className="py-1 px-2 hover:bg-gray-200 cursor-pointer"
              >
                Logout
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <button
          onClick={() => navigate("/login")}
          className="flex gap-2 items-center border border-gray-500 rounded-full px-6 py-1 text-gray-800 hover:bg-gray-200 transition-all duration-300 cursor-pointer"
        >
          Login
          <img src={assets.arrow_icon} alt="arrow-icon" />
        </button>
      )}
    </div>
  );
};

export default Navbar;
