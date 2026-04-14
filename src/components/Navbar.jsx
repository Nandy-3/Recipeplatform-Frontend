import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUtensils, FaUserCircle } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center text-primary font-bold text-2xl tracking-tight">
          <FaUtensils className="mr-2" />
          RecipeShare
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/" className="text-gray-600 hover:text-primary transition">Discover</Link>
          {user ? (
            <>
              <Link to="/recipe/new" className="text-gray-600 hover:text-primary transition">Share Recipe</Link>
              <Link to="/meal-planner" className="text-gray-600 hover:text-primary transition">Meal Planner</Link>
              <div className="relative group cursor-pointer inline-flex items-center space-x-2">
                {user.profilePicture ? (
                  <img src={user.profilePicture} alt="Profile" className="w-8 h-8 rounded-full border border-gray-200" />
                ) : (
                  <FaUserCircle className="w-8 h-8 text-gray-400" />
                )}
                <span className="text-gray-800 font-medium">{user.username}</span>
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition duration-200 invisible group-hover:visible origin-top-right">
                  <Link to="/profile" className="block px-4 py-2 hover:bg-gray-50 hover:text-primary border-b border-gray-50">My Profile</Link>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500 rounded-b-md">Logout</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-primary font-medium transition">Login</Link>
              <Link to="/register" className="bg-primary hover:bg-orange-600 text-white px-5 py-2 rounded-full font-medium transition shadow-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
