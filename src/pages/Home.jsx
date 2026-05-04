import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  FaClock,
  FaUser,
  FaStar,
  FaUtensils,
} from "react-icons/fa";

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async (searchQuery = "") => {
    setLoading(true);
    try {
      const res = await axios.get(
        `https://recipeplatform-backend.onrender.com/api/recipes?search=${searchQuery}`
      );
      setRecipes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRecipes(search);
  };

  return (
    <div className="space-y-8 px-4 md:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-400 rounded-3xl p-6 md:p-10 text-white text-center shadow-lg">
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold mb-4 tracking-tight">
          Discover Delicious Recipes
        </h1>

        <p className="text-base md:text-lg lg:text-xl font-medium opacity-90 max-w-2xl mx-auto mb-8">
          Join our community of culinary enthusiasts. Share your unique dishes
          and find your next favorite meal.
        </p>

        {/* Responsive Search */}
        <form
          onSubmit={handleSearch}
          className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            placeholder="Search by ingredients, cuisine, or diet..."
            className="flex-1 px-5 py-4 rounded-full text-gray-800 shadow-xl focus:outline-none focus:ring-4 focus:ring-orange-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            type="submit"
            className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-4 rounded-full font-bold transition shadow-md w-full sm:w-auto"
          >
            Search
          </button>
        </form>
      </section>

      {/* Recipes Grid */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {search ? `Search Results for "${search}"` : "Trending Recipes"}
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20 text-gray-500 bg-white rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-medium">No recipes found</h3>
            <p className="mt-2 text-sm">
              Try adjusting your search terms or be the first to share one!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recipes.map((recipe) => (
              <Link
                to={`/recipe/${recipe._id}`}
                key={recipe._id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col h-full"
              >
                <div className="h-48 bg-gray-200 relative overflow-hidden">
                  {recipe.photos && recipe.photos[0] ? (
                    <img
                      src={recipe.photos[0]}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-orange-50 text-orange-200">
                      <FaUtensils size={48} />
                    </div>
                  )}

                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-sm font-bold text-gray-700 flex items-center shadow-sm">
                    <FaStar className="text-yellow-400 mr-1" />
                    {recipe.averageRating || "New"}
                  </div>
                </div>

                <div className="p-5 flex-grow flex flex-col">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-orange-500 transition">
                    {recipe.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {recipe.tags &&
                      recipe.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-semibold bg-sky-50 text-sky-600 px-2 py-1 rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>

                  <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500 font-medium">
                    <div className="flex items-center min-w-0">
                      <FaUser className="mr-2 text-gray-400" />
                      <span className="truncate max-w-[100px]">
                        {recipe.author?.username}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <FaClock className="mr-1 text-gray-400" />
                      {recipe.cookTime + recipe.prepTime}m
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;