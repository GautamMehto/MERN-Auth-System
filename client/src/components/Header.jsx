import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import { useContext } from "react";
import { AppContent } from "../context/AppContext";

const Header = () => {
  const { userData } = useContext(AppContent);

  return (
    <div
      className="w-full h-screen flex flex-col justify-center items-center"
      style={{
        backgroundImage: `url(${assets.bg_img})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        height: "100vh",
        width: "100%",
      }}
    >
      <img src={assets.header_img2} alt="" className="w-56" />
      <h1 className="text-3xl flex items-center justify-center gap-2 text-center">
        Hey {userData ? userData.name : "Developer"}!{" "}
        <img src={assets.hand_wave} className=" w-8" />
      </h1>
      <h2 className="text-5xl font-semibold text-center">Welcome to our app</h2>
      <p className="text-xl w-1/3 text-center mb-4">
        Let's start with a quick product tour and we will have you up and
        running in no time!
      </p>
      {!userData?.name && (
        <Link
          to={"/login"}
          className="flex gap-2 items-center border border-gray-500 rounded-full px-6 py-1 text-gray-800 hover:bg-gray-200 transition-all duration-300 text-xl"
        >
          Get Started
        </Link>
      )}
    </div>
  );
};

export default Header;
