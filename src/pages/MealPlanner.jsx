import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const MealPlanner = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Minimal search feature state for assigning recipes
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [activeDay, setActiveDay] = useState(null); // The day user wants to assign a recipe to

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchPlan();
  }, [token]);

  const fetchPlan = async () => {
    try {
      const res = await axios.get('https://recipeplatform-backend.onrender.com/api/meal-plans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlan(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`https://recipeplatform-backend.onrender.com/api/recipes?search=${search}&limit=5`);
      setSearchResults(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const assignRecipe = async (recipe) => {
    if (!activeDay) return;
    
    // Optimistic update
    const newDays = { ...plan.days, [activeDay]: recipe };
    setPlan({ ...plan, days: newDays });
    
    try {
      await axios.put(`https://recipeplatform-backend.onrender.com/api/meal-plans/${plan._id}`, { days: { [activeDay]: recipe._id } }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActiveDay(null);
      setSearch('');
      setSearchResults([]);
    } catch (err) {
      console.error(err);
      fetchPlan(); // Revert on failure
    }
  };

  const removeRecipe = async (day) => {
     // Optimistic
    const newDays = { ...plan.days };
    delete newDays[day];
    setPlan({ ...plan, days: newDays });
    
    try {
      await axios.put(`https://recipeplatform-backend.onrender.com/api/meal-plans/${plan._id}`, { days: { [day]: null } }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
      fetchPlan(); // Revert
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-10 text-white shadow-lg relative overflow-hidden border border-emerald-400">
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold mb-2">Weekly Meal Planner</h1>
          <p className="text-teal-50 font-medium opacity-90 text-lg max-w-xl">Organize your meals for the week. Click on any day to assign a recipe and naturally generate a shopping routine.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Weekly View */}
        <div className="lg:col-span-2 space-y-4">
          {days.map(day => (
            <div key={day} className={`bg-white rounded-2xl border ${activeDay === day ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border-gray-200 hover:border-emerald-300'} p-4 shadow-sm transition flex flex-col md:flex-row gap-4 items-center`}>
              <div className="w-full md:w-32 font-bold text-gray-500 uppercase tracking-widest text-sm flex-shrink-0 text-center md:text-left">
                {day}
              </div>
              
              <div className="flex-1 w-full relative">
                {plan?.days && plan.days[day] ? (
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between group">
                    <Link to={`/recipe/${plan.days[day]._id}`} className="font-bold text-gray-800 hover:text-primary transition flex-1">
                      {plan.days[day].title}
                    </Link>
                    <button onClick={() => removeRecipe(day)} className="text-red-400 hover:text-red-600 font-bold text-sm px-3 py-1 opacity-0 group-hover:opacity-100 transition">Remove</button>
                  </div>
                ) : (
                  <button onClick={() => setActiveDay(day)} className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-gray-400 font-medium hover:border-emerald-400 hover:text-emerald-500 transition hover:bg-emerald-50">
                    + Assign Recipe
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Recipe Selection Panel */}
        <div className="lg:col-span-1">
          <div className={`bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24 ${activeDay ? 'ring-2 ring-primary ring-opacity-50 shadow-xl' : 'opacity-80'}`}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">{activeDay ? `Selecting for ${activeDay.charAt(0).toUpperCase() + activeDay.slice(1)}` : 'Select a day first'}</h2>
            
            <form onSubmit={handleSearch} className="mb-4">
              <input 
                disabled={!activeDay}
                type="text" 
                placeholder="Search recipes..." 
                className={`w-full px-4 py-3 rounded-xl border ${activeDay ? 'border-gray-300 focus:border-primary' : 'border-gray-100 bg-gray-50'} focus:outline-none transition`}
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </form>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {searchResults.length === 0 && search && <div className="text-center text-sm text-gray-500 pt-4">No results found</div>}
              {searchResults.map(recipe => (
                <div key={recipe._id} onClick={() => assignRecipe(recipe)} className="border border-gray-100 p-3 rounded-xl hover:bg-orange-50 hover:border-orange-200 cursor-pointer transition flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-md overflow-hidden flex-shrink-0">
                    {recipe.photos?.[0] && <img src={recipe.photos[0]} className="w-full h-full object-cover" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{recipe.title}</h4>
                    <span className="text-xs text-gray-500">{recipe.prepTime + recipe.cookTime} mins</span>
                  </div>
                </div>
              ))}
            </div>

            {activeDay && searchResults.length === 0 && !search && (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500 mb-4">Search for a recipe above to add it to your plan.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealPlanner;
