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
      alert('Profile updated successfully');

      window.location.reload();
    } catch (error) {
      console.log(error);
      alert('Profile update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-20">Profile not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center md:items-start gap-8 mb-8">
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-gray-100 border-4 border-white shadow-lg overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-300 text-6xl">
          {profile.profilePicture ? (
            <img
              src={profile.profilePicture}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <FaUserCircle />
          )}
        </div>

        <div className="flex-1 w-full text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
            {profile.username}
          </h1>

          {editing ? (
            <div className="space-y-4">
              {/* Custom File Upload */}
              <label className="block cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="border-2 border-dashed border-orange-400 bg-orange-50 hover:bg-orange-100 transition rounded-2xl p-5 flex flex-col items-center justify-center text-center">
                  <FaUpload className="text-orange-500 text-2xl mb-2" />
                  <p className="font-semibold text-gray-700">
                    Click to choose profile image
                  </p>
                  <p className="text-sm text-gray-500 mt-1">{fileName}</p>
                </div>
              </label>

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write your bio..."
                className="w-full border rounded-xl px-4 py-3 min-h-[120px]"
              />

              <button
                onClick={saveProfile}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl flex items-center gap-2"
              >
                <FaSave />
                Save Profile
              </button>
            </div>
          ) : (
            <>
              <p className="text-gray-500 mb-6">
                {profile.bio || 'No bio available'}
              </p>

              {isOwnProfile && (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 mb-6"
                >
                  <FaEdit />
                  Edit Profile
                </button>
              )}
            </>
          )}

          <div className="flex justify-center md:justify-start gap-8 font-medium flex-wrap">
            <div className="text-center">
              <span className="block text-2xl font-bold text-gray-900">
                {recipes.length}
              </span>
              <span className="text-gray-500 text-sm">Published</span>
            </div>

            {isOwnProfile && (
              <div className="text-center">
                <span className="block text-2xl font-bold text-gray-900">
                  {profile.savedRecipes?.length || 0}
                </span>
                <span className="text-gray-500 text-sm">Saved</span>
              </div>
            )}

            <div className="text-center">
              <span className="block text-2xl font-bold text-gray-900">
                {profile.followers?.length || 0}
              </span>
              <span className="text-gray-500 text-sm">Followers</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex border-b border-gray-200 mb-8 flex-wrap">
        <button
          onClick={() => setActiveTab('published')}
          className={`px-8 py-4 font-bold text-lg transition border-b-4 ${
            activeTab === 'published'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500'
          }`}
        >
          <div className="flex items-center">
            <FaBookOpen className="mr-2" />
            Published Recipes
          </div>
        </button>

        {isOwnProfile && (
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-8 py-4 font-bold text-lg transition border-b-4 ${
              activeTab === 'saved'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500'
            }`}
          >
            <div className="flex items-center">
              <FaBookmark className="mr-2" />
              Saved Favorites
            </div>
          </button>
        )}
      </div>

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
    className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col h-full"
  >
    <div className="h-48 bg-gray-200 overflow-hidden">
      {recipe.photos?.[0] ? (
        <img
          src={recipe.photos[0]}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      ) : (
        <div className="w-full h-full bg-slate-100"></div>
      )}
    </div>

    <div className="p-5 flex-grow">
      <h3 className="text-lg font-bold text-gray-800 line-clamp-2 group-hover:text-primary transition">
        {recipe.title}
      </h3>
    </div>
  </Link>
);

export default Profile;