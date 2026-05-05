import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  FaUserCircle,
  FaBookOpen,
  FaBookmark,
  FaEdit,
  FaSave,
  FaUpload
} from 'react-icons/fa';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [activeTab, setActiveTab] = useState('published');
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [fileName, setFileName] = useState('No image selected');

  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwnProfile = !id || id === currentUserId;

  useEffect(() => {
    if (currentUser || id) {
      fetchProfileData();
    }
  }, [id, currentUser]);

  const fetchProfileData = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      if (isOwnProfile) {
        const res = await axios.get(
          'https://recipeplatform-backend.onrender.com/api/users/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setProfile(res.data);
        setBio(res.data.bio || '');

        const recipesRes = await axios.get(
          `https://recipeplatform-backend.onrender.com/api/users/${res.data._id}`
        );

        setRecipes(recipesRes.data.recipes || []);
      } else {
        const res = await axios.get(
          `https://recipeplatform-backend.onrender.com/api/users/${id}`
        );

        setProfile(res.data.user);
        setRecipes(res.data.recipes || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfilePicture(file);
      setFileName(file.name);
    }
  };

  const saveProfile = async () => {
    try {
      const token = localStorage.getItem('token');

      const formData = new FormData();
      formData.append('bio', bio);

      if (profilePicture) {
        formData.append('profilePicture', profilePicture);
      }

      const res = await axios.put(
        'https://recipeplatform-backend.onrender.com/api/users/me',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setProfile(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));

      setEditing(false);
      setProfilePicture(null);
      setFileName('No image selected');

      alert('Profile updated successfully');
    } catch (error) {
      console.log(error);
      alert('Profile update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-slate-200 border-t-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-20">Profile not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">
      {/* Banner */}
      <div className="relative rounded-[2.5rem] overflow-hidden mb-12 shadow-2xl mt-4">
        <div className="absolute top-0 left-0 right-0 h-48 md:h-64 z-0">
          <img
            src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg"
            alt=""
            className="w-full h-full object-cover brightness-[0.7]"
          />
        </div>

        {/* Profile Card */}
        <div className="relative z-10 mt-24 md:mt-32 mx-4 md:mx-8 mb-8 bg-white/90 backdrop-blur-md p-8 md:p-12 rounded-[2rem] flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-white border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-slate-300 text-6xl -mt-16 md:-mt-20">
            {profile.profilePicture ? (
              <img
                src={profile.profilePicture}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <FaUserCircle className="text-slate-200" />
            )}
          </div>

          <div className="flex-1 w-full text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-black text-slate-800 mb-4">
              {profile.username}
            </h1>

            {editing ? (
              <div className="space-y-4">
                <label className="block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="border-2 border-dashed border-primary bg-primary/5 hover:bg-primary/10 rounded-2xl p-6 text-center transition">
                    <FaUpload className="mx-auto text-3xl text-primary mb-3" />
                    <p className="font-bold text-slate-700">
                      Click to choose profile image
                    </p>
                    <p className="text-sm text-slate-500 mt-2">{fileName}</p>
                  </div>
                </label>

                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write your bio..."
                  className="w-full border border-slate-300 rounded-2xl px-5 py-4 min-h-[120px]"
                />

                <button
                  onClick={saveProfile}
                  className="bg-primary text-white px-8 py-4 rounded-full font-bold flex items-center gap-2"
                >
                  <FaSave />
                  Save Profile
                </button>
              </div>
            ) : (
              <>
                <p className="text-slate-600 text-lg mb-6">
                  {profile.bio || 'No bio available'}
                </p>

                {isOwnProfile && (
                  <button
                    onClick={() => setEditing(true)}
                    className="bg-slate-800 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2"
                  >
                    <FaEdit />
                    Edit Profile
                  </button>
                )}
              </>
            )}

            <div className="flex justify-center md:justify-start gap-10 flex-wrap pt-6 border-t border-slate-200 mt-8">
              <div className="text-center">
                <span className="block text-3xl font-black">
                  {recipes.length}
                </span>
                <span className="text-sm text-slate-500 uppercase">
                  Published
                </span>
              </div>

              {isOwnProfile && (
                <div className="text-center">
                  <span className="block text-3xl font-black">
                    {profile.savedRecipes?.length || 0}
                  </span>
                  <span className="text-sm text-slate-500 uppercase">Saved</span>
                </div>
              )}

              <div className="text-center">
                <span className="block text-3xl font-black">
                  {profile.followers?.length || 0}
                </span>
                <span className="text-sm text-slate-500 uppercase">
                  Followers
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b-2 border-slate-100 mb-10 flex-wrap">
        <button
          onClick={() => setActiveTab('published')}
          className={`px-8 py-5 font-bold border-b-4 ${
            activeTab === 'published'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <FaBookOpen />
            Published Recipes
          </div>
        </button>

        {isOwnProfile && (
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-8 py-5 font-bold border-b-4 ${
              activeTab === 'saved'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <FaBookmark />
              Saved Favorites
            </div>
          </button>
        )}
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {activeTab === 'published' &&
          recipes.map((recipe) => (
            <RecipeCard key={recipe._id} recipe={recipe} />
          ))}

        {activeTab === 'saved' &&
          isOwnProfile &&
          profile.savedRecipes?.map((recipe) => (
            <RecipeCard key={recipe._id} recipe={recipe} />
          ))}
      </div>
    </div>
  );
};

const RecipeCard = ({ recipe }) => (
  <Link
    to={`/recipe/${recipe._id}`}
    className="group overflow-hidden flex flex-col h-full rounded-3xl bg-white shadow-md"
  >
    <div className="h-56 bg-slate-100 overflow-hidden">
      {recipe.photos?.[0] ? (
        <img
          src={recipe.photos[0]}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
        />
      ) : (
        <div className="w-full h-full bg-slate-100"></div>
      )}
    </div>

    <div className="p-6">
      <h3 className="text-xl font-bold text-slate-800">
        {recipe.title}
      </h3>
    </div>
  </Link>
);

export default Profile;