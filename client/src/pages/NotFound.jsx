import { Link } from "react-router-dom";
import { assets } from "../assets/assets";

const NotFound = () => {
  return (
    <div className="not-found">
      <div className="h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl text-center">OOPS</h2>
        <img src={assets.logo} alt="Company Logo" className="h-1/2" />
        <h2 className="text-xl text-center">
          Page Not Found <br /> The page you're looking for doesn't exist.
        </h2>
        <Link className="btn-primary w-fit cursor-pointer mt-2" to="/">
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
