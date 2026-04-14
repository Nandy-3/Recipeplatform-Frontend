import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaUserCircle, FaBookOpen, FaBookmark } from 'react-icons/fa';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('published'); // 'published' or 'saved'
  const [loading, setLoading] = useState(true);

  // If no ID is provided, assume it's the current user's profile
  const profileId = id || currentUser?.id;

  useEffect(() => {
    if (profileId) fetchProfileData();
  }, [profileId]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      if (!id || id === currentUser?.id) {
        // Fetch current user details (includes saved recipes)
        const token = localStorage.getItem('token');
        const res = await axios.get('https://recipeplatform-backend.onrender.com/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(res.data);
        
        // Also fetch their published recipes
        const recipesRes = await axios.get(`https://recipeplatform-backend.onrender.com/api/users/${res.data._id}`);
        setRecipes(recipesRes.data.recipes);
      } else {
        // Fetch public profile
        const res = await axios.get(`https://recipeplatform-backend.onrender.com/api/users/${id}`);
        setProfile(res.data.user);
        setRecipes(res.data.recipes);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
  if (!profile) return <div className="text-center py-20 text-2xl font-bold">Profile not found</div>;

  const isOwnProfile = !id || id === currentUser?.id;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-8 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary opacity-5 rounded-bl-full pointer-events-none"></div>
        
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-gray-100 border-4 border-white shadow-lg overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-300 z-10 text-6xl">
          {profile.profilePicture ? <img src={profile.profilePicture} className="w-full h-full object-cover" /> : <FaUserCircle />}
        </div>
        
        <div className="flex-1 text-center md:text-left z-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{profile.username}</h1>
          <p className="text-gray-500 mb-6">{profile.bio || (isOwnProfile ? "Add a bio to tell people about yourself." : "No bio available.")}</p>
          
          <div className="flex justify-center md:justify-start gap-8 font-medium">
            <div className="text-center">
              <span className="block text-2xl font-bold text-gray-900">{recipes.length}</span>
              <span className="text-gray-500 text-sm">Published</span>
            </div>
            {isOwnProfile && (
              <div className="text-center">
                <span className="block text-2xl font-bold text-gray-900">{profile.savedRecipes?.length || 0}</span>
                <span className="text-gray-500 text-sm">Saved</span>
              </div>
            )}
            <div className="text-center">
              <span className="block text-2xl font-bold text-gray-900">{profile.followers?.length || 0}</span>
              <span className="text-gray-500 text-sm">Followers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8">
        <button 
          onClick={() => setActiveTab('published')}
          className={`px-8 py-4 font-bold text-lg transition border-b-4 ${activeTab === 'published' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          <div className="flex items-center"><FaBookOpen className="mr-2"/> Published Recipes</div>
        </button>
        {isOwnProfile && (
          <button 
            onClick={() => setActiveTab('saved')}
            className={`px-8 py-4 font-bold text-lg transition border-b-4 ${activeTab === 'saved' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <div className="flex items-center"><FaBookmark className="mr-2"/> Saved Favorites</div>
          </button>
        )}
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {activeTab === 'published' && (
          recipes.length === 0 ? (
            <div className="col-span-full py-20 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">
              <p className="text-xl">No published recipes yet.</p>
              {isOwnProfile && <Link to="/recipe/new" className="mt-4 inline-block bg-primary text-white font-bold py-3 px-8 rounded-full">Create One Now</Link>}
            </div>
          ) : (
            recipes.map(recipe => <RecipeCard key={recipe._id} recipe={recipe} />)
          )
        )}
        
        {activeTab === 'saved' && isOwnProfile && (
          !profile.savedRecipes || profile.savedRecipes.length === 0 ? (
            <div className="col-span-full py-20 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">
              <p className="text-xl">No saved recipes.</p>
              <Link to="/" className="mt-4 inline-block bg-secondary text-white font-bold py-3 px-8 rounded-full">Discover Recipes</Link>
            </div>
          ) : (
            profile.savedRecipes.map(recipe => <RecipeCard key={recipe._id} recipe={recipe} />)
          )
        )}
      </div>
    </div>
  );
};

// Mini Recipe Card for Profile View
const RecipeCard = ({ recipe }) => (
  <Link to={`/recipe/${recipe._id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col h-full">
    <div className="h-48 bg-gray-200 relative overflow-hidden">
      {recipe.photos && recipe.photos[0] ? (
        <img src={recipe.photos[0]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
      ) : (
        <div className="w-full h-full bg-slate-100"></div>
      )}
    </div>
    <div className="p-5 flex-grow">
      <h3 className="text-lg font-bold text-gray-800 line-clamp-2 group-hover:text-primary transition">{recipe.title}</h3>
    </div>
  </Link>
);

export default Profile;
