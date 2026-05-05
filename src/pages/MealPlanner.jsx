import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const MealPlanner = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [activeDay, setActiveDay] = useState(null);

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchPlan();
  }, [token]);

  const fetchPlan = async () => {
    try {
      const res = await axios.get(
        "https://recipeplatform-backend.onrender.com/api/meal-plans",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPlan(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!search.trim()) return;

    setSearchLoading(true);

    try {
      const res = await axios.get(
        `https://recipeplatform-backend.onrender.com/api/recipes?search=${search}&limit=5`
      );
      setSearchResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  const assignRecipe = async (recipe) => {
    if (!activeDay) return;

    const newDays = { ...plan.days, [activeDay]: recipe };
    setPlan({ ...plan, days: newDays });

    try {
      await axios.put(
        `https://recipeplatform-backend.onrender.com/api/meal-plans/${plan._id}`,
        {
          days: { [activeDay]: recipe._id },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActiveDay(null);
      setSearch("");
      setSearchResults([]);
    } catch (err) {
      console.error(err);
      fetchPlan();
    }
  };

  const removeRecipe = async (day) => {
    const newDays = { ...plan.days };
    delete newDays[day];
    setPlan({ ...plan, days: newDays });

    try {
      await axios.put(
        `https://recipeplatform-backend.onrender.com/api/meal-plans/${plan._id}`,
        {
          days: { [day]: null },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (err) {
      console.error(err);
      fetchPlan();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header */}
      <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl mt-6 h-64 md:h-80 flex items-center p-8 md:p-14">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg"
            alt=""
            className="w-full h-full object-cover brightness-[0.35]"
          />
        </div>

        <div className="relative z-10 text-white animate-in slide-in-from-left-8 duration-700">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 tracking-tight drop-shadow-md">
            Weekly{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
              Meal Planner
            </span>
          </h1>

          <p className="text-lg md:text-xl font-medium opacity-90 max-w-xl drop-shadow">
            Organize your meals for the week. Click a day to assign recipes and stay
            on track.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly View */}
        <div className="lg:col-span-2 space-y-4">
          {days.map((day) => (
            <div
              key={day}
              className={`glass-card rounded-[2rem] p-5 transition-all duration-300 flex flex-col md:flex-row gap-5 items-center ${activeDay === day
                  ? "border-emerald-400 ring-4 ring-emerald-400/20 shadow-emerald-500/10 scale-[1.01]"
                  : "border-slate-200/50 hover:border-emerald-300 hover:shadow-lg"
                }`}
            >
              <div className="w-full md:w-36 font-black text-slate-400 uppercase tracking-wider text-sm text-center md:text-left bg-slate-100 py-3 md:py-0 md:bg-transparent rounded-xl md:rounded-none">
                {day}
              </div>

              <div className="flex-1 w-full">
                {plan?.days && plan.days[day] ? (
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100 flex justify-between items-center shadow-inner">
                    <Link
                      to={`/recipe/${plan.days[day]._id}`}
                      className="font-bold text-slate-800 hover:text-emerald-600 transition-colors text-lg"
                    >
                      {plan.days[day].title}
                    </Link>

                    <button
                      onClick={() => removeRecipe(day)}
                      className="text-rose-500 hover:text-white hover:bg-rose-500 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveDay(day)}
                    className="w-full border-2 border-dashed border-slate-300 bg-slate-50/50 rounded-2xl py-4 font-bold text-slate-400 hover:border-emerald-400 hover:text-emerald-500 hover:bg-emerald-50 transition-all"
                  >
                    + Assign Recipe
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Search Panel */}
        <div>
          <div className="glass-card rounded-[2.5rem] p-8 sticky top-24 shadow-xl border-t border-white/60">
            <h2 className="text-2xl font-black text-slate-800 mb-6 pb-4 border-b border-slate-100">
              {activeDay
                ? `Selecting for ${activeDay.charAt(0).toUpperCase() + activeDay.slice(1)
                }`
                : "Select a day first"}
            </h2>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-4 mb-6">
              <input
                disabled={!activeDay}
                type="text"
                placeholder="Search recipes..."
                className={`w-full px-5 py-4 rounded-xl border-2 font-medium ${activeDay
                    ? "border-slate-200 focus:border-emerald-400 bg-white shadow-inner"
                    : "border-slate-100 bg-slate-50 cursor-not-allowed"
                  } focus:outline-none transition-colors`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <button
                type="submit"
                disabled={!activeDay}
                className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg ${activeDay
                    ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30 hover:-translate-y-0.5"
                    : "bg-slate-300 cursor-not-allowed shadow-none"
                  }`}
              >
                Search Recipes
              </button>
            </form>

            {/* Search Results */}
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
              {searchLoading && (
                <div className="text-center text-slate-500 font-bold py-4">
                  Searching...
                </div>
              )}

              {!searchLoading &&
                searchResults.map((recipe) => (
                  <div
                    key={recipe._id}
                    onClick={() => assignRecipe(recipe)}
                    className="border-2 border-slate-100 p-3 rounded-2xl hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer flex items-center gap-4 transition-all group shadow-sm"
                  >
                    <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                      {recipe.photos?.[0] && (
                        <img
                          src={recipe.photos[0]}
                          alt={recipe.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                        />
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-800 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        {recipe.title}
                      </h4>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        {recipe.prepTime + recipe.cookTime} mins
                      </span>
                    </div>
                  </div>
                ))}

              {!searchLoading &&
                search &&
                searchResults.length === 0 && (
                  <div className="text-center font-bold text-slate-400 py-6 glass-effect rounded-2xl">
                    No recipes found
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;