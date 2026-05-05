import { useContext, useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  FaUtensils,
  FaUserCircle,
  FaBars,
  FaTimes,
} from "react-icons/fa";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setProfileOpen(false);
    setMenuOpen(false);
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="glass-effect sticky top-0 z-50 transition-all duration-300">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center text-primary font-black text-2xl tracking-tight hover:scale-105 transition-transform"
        >
          <FaUtensils className="mr-2" />
          RecipeShare
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-6">
          <Link
            to="/"
            className="text-slate-600 font-medium hover:text-primary transition-colors"
          >
            Discover
          </Link>

          {user ? (
            <>
              <Link
                to="/recipe/new"
                className="text-slate-600 font-medium hover:text-primary transition-colors"
              >
                Share Recipe
              </Link>

              <Link
                to="/meal-planner"
                className="text-slate-600 font-medium hover:text-primary transition-colors"
              >
                Meal Planner
              </Link>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center space-x-2"
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="Profile"
                      className="w-8 h-8 rounded-full border"
                    />
                  ) : (
                    <FaUserCircle className="w-8 h-8 text-gray-400" />
                  )}
                  <span className="text-gray-800 font-medium">
                    {user.username}
                  </span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-48 glass-effect rounded-2xl overflow-hidden py-2 origin-top-right animate-in fade-in zoom-in duration-200">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="block px-5 py-2.5 text-slate-700 font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-5 py-2.5 text-rose-500 font-medium hover:bg-rose-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-slate-600 font-medium hover:text-primary transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-2.5 rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all hover:-translate-y-0.5"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-2xl text-gray-700"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-md px-4 pb-4 space-y-4">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="block text-gray-700"
          >
            Discover
          </Link>

          {user ? (
            <>
              <Link
                to="/recipe/new"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700"
              >
                Share Recipe
              </Link>

              <Link
                to="/meal-planner"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700"
              >
                Meal Planner
              </Link>

              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700"
              >
                My Profile
              </Link>

              <button
                onClick={handleLogout}
                className="block text-red-500"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block text-gray-700"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="block bg-orange-500 text-white px-4 py-2 rounded-full text-center"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;