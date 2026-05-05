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
      <section className="relative rounded-[2.5rem] overflow-hidden shadow-2xl mb-12 h-[500px] flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2053&auto=format&fit=crop" alt="Delicious food" className="w-full h-full object-cover brightness-[0.4]" />
        </div>
        <div className="relative z-10 text-center px-4 w-full max-w-4xl animate-in slide-in-from-bottom-8 duration-700 fade-in">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white mb-6 tracking-tight drop-shadow-md">
            Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">Delicious</span> Recipes
          </h1>
          <p className="text-lg md:text-xl font-medium text-white/90 mb-10 max-w-2xl mx-auto drop-shadow">
            Join our community of culinary enthusiasts. Share your unique dishes and find your next favorite meal.
          </p>

          <form
            onSubmit={handleSearch}
            className="glass-effect p-2 rounded-full flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto backdrop-blur-xl bg-white/20 border-white/30"
          >
            <input
              type="text"
              placeholder="Search by ingredients, cuisine..."
              className="flex-1 px-6 py-4 rounded-full text-slate-800 bg-white/95 focus:outline-none focus:ring-4 focus:ring-primary/50 shadow-inner placeholder-slate-400 font-medium text-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="submit"
              className="bg-primary hover:bg-primary-dark text-white px-8 py-4 rounded-full font-bold transition-all shadow-lg hover:shadow-primary/50 w-full sm:w-auto text-lg hover:-translate-y-0.5"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Recipes Grid */}
      <section>
        <h2 className="text-3xl font-black text-slate-800 mb-8 tracking-tight">
          {search ? `Search Results for "${search}"` : "Trending Recipes"}
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-primary"></div>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20 text-slate-500 glass-card rounded-3xl">
            <h3 className="text-2xl font-bold text-slate-700">No recipes found</h3>
            <p className="mt-3 text-lg">
              Try adjusting your search terms or be the first to share one!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recipes.map((recipe) => (
              <Link
                to={`/recipe/${recipe._id}`}
                key={recipe._id}
                className="group glass-card overflow-hidden flex flex-col h-full rounded-3xl"
              >
                <div className="h-56 bg-slate-100 relative overflow-hidden">
                  {recipe.photos && recipe.photos[0] ? (
                    <img
                      src={recipe.photos[0]}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary/30">
                      <FaUtensils size={48} />
                    </div>
                  )}

                  <div className="absolute top-4 right-4 glass-effect px-3 py-1.5 rounded-full text-sm font-bold text-slate-700 flex items-center">
                    <FaStar className="text-yellow-500 mr-1.5" />
                    {recipe.averageRating || "New"}
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col">
                  <h3 className="text-xl font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                    {recipe.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {recipe.tags &&
                      recipe.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-bold bg-primary-light text-primary-dark px-3 py-1 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>

                  <div className="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500 font-semibold">
                    <div className="flex items-center min-w-0">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center mr-2 overflow-hidden">
                         <FaUser className="text-slate-400 text-xs" />
                      </div>
                      <span className="truncate max-w-[100px] hover:text-primary transition-colors">
                        {recipe.author?.username}
                      </span>
                    </div>

                    <div className="flex items-center glass-effect px-2 py-1 rounded-lg text-xs">
                      <FaClock className="mr-1.5 text-primary" />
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