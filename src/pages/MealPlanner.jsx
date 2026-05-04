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
    <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-6 md:p-10 text-white shadow-lg">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
          Weekly Meal Planner
        </h1>
        <p className="text-base md:text-lg opacity-90 max-w-xl">
          Organize your meals for the week. Click a day to assign recipes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly View */}
        <div className="lg:col-span-2 space-y-4">
          {days.map((day) => (
            <div
              key={day}
              className={`bg-white rounded-2xl border p-4 shadow-sm transition flex flex-col md:flex-row gap-4 items-center ${
                activeDay === day
                  ? "border-orange-500 ring-2 ring-orange-300"
                  : "border-gray-200"
              }`}
            >
              <div className="w-full md:w-32 font-bold text-gray-500 uppercase text-sm text-center md:text-left">
                {day}
              </div>

              <div className="flex-1 w-full">
                {plan?.days && plan.days[day] ? (
                  <div className="bg-gray-50 rounded-xl p-3 border flex justify-between items-center">
                    <Link
                      to={`/recipe/${plan.days[day]._id}`}
                      className="font-bold text-gray-800 hover:text-orange-500"
                    >
                      {plan.days[day].title}
                    </Link>

                    <button
                      onClick={() => removeRecipe(day)}
                      className="text-red-500 hover:text-red-700 text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveDay(day)}
                    className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-gray-400 hover:border-emerald-400 hover:text-emerald-500"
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
          <div className="bg-white rounded-3xl p-6 shadow-sm border sticky top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {activeDay
                ? `Select for ${
                    activeDay.charAt(0).toUpperCase() + activeDay.slice(1)
                  }`
                : "Select a day first"}
            </h2>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-3 mb-4">
              <input
                disabled={!activeDay}
                type="text"
                placeholder="Search recipes..."
                className={`w-full px-4 py-3 rounded-xl border ${
                  activeDay
                    ? "border-gray-300 focus:border-orange-500"
                    : "border-gray-100 bg-gray-50"
                } focus:outline-none`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <button
                type="submit"
                disabled={!activeDay}
                className={`w-full py-3 rounded-xl font-semibold text-white transition ${
                  activeDay
                    ? "bg-orange-500 hover:bg-orange-600"
                    : "bg-gray-300 cursor-not-allowed"
                }`}
              >
                Search
              </button>
            </form>

            {/* Search Results */}
            <div className="space-y-3 max-h-[450px] overflow-y-auto">
              {searchLoading && (
                <div className="text-center text-sm text-gray-500">
                  Searching...
                </div>
              )}

              {!searchLoading &&
                searchResults.map((recipe) => (
                  <div
                    key={recipe._id}
                    onClick={() => assignRecipe(recipe)}
                    className="border p-3 rounded-xl hover:bg-orange-50 cursor-pointer flex items-center gap-3"
                  >
                    <div className="w-12 h-12 bg-gray-200 rounded-md overflow-hidden flex-shrink-0">
                      {recipe.photos?.[0] && (
                        <img
                          src={recipe.photos[0]}
                          alt={recipe.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-gray-800">
                        {recipe.title}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {recipe.prepTime + recipe.cookTime} mins
                      </span>
                    </div>
                  </div>
                ))}

              {!searchLoading &&
                search &&
                searchResults.length === 0 && (
                  <div className="text-center text-sm text-gray-500">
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