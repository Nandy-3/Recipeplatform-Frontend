import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaClock, FaUser, FaStar, FaBookmark, FaRegBookmark, FaPlayCircle } from 'react-icons/fa';

const RecipeDetails = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);

  const [recipe, setRecipe] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchRecipeData();
  }, [id]);

  useEffect(() => {
    if (user && user.savedRecipes) {
      setIsSaved(user.savedRecipes.some(r => r._id === id || r === id));
    }
  }, [user, id]);

  const fetchRecipeData = async () => {
    try {
      const [recipeRes, commentRes] = await Promise.all([
        axios.get(`https://recipeplatform-backend.onrender.com/api/recipes/${id}`),
        axios.get(`https://recipeplatform-backend.onrender.com/api/comments/${id}`)
      ]);
      setRecipe(recipeRes.data);
      setComments(commentRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    if (!token) return alert('Please login to save recipes');
    try {
      await axios.post(
        `https://recipeplatform-backend.onrender.com/api/users/save-recipe/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsSaved(!isSaved);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!token) return alert('Please login');
    setSubmittingComment(true);
    try {
      await axios.post(
        `https://recipeplatform-backend.onrender.com/api/comments/${id}`,
        { text: commentText, rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCommentText('');
      setRating(5);
      fetchRecipeData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // ✅ FIXED YouTube ID extractor (works for all formats)
  const getYouTubeId = (url) => {
    if (!url) return null;

    if (url.includes('embed/')) {
      return url.split('embed/')[1]?.split('?')[0];
    }

    const match = url.match(/(?:v=|youtu\.be\/)([^&]+)/);
    return match ? match[1] : null;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (!recipe) {
    return <div className="text-center py-20 text-2xl font-bold">Recipe not found</div>;
  }

  const ytId = getYouTubeId(recipe.videoUrl);

  return (
    <div className="max-w-5xl mx-auto space-y-8">

      {/* HEADER */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h1 className="text-4xl font-bold mb-4">{recipe.title}</h1>

        <div className="flex gap-4 mb-6">
          <button
            onClick={handleSaveToggle}
            className={`px-4 py-2 rounded-lg font-bold ${
              isSaved ? 'bg-gray-200' : 'bg-black text-white'
            }`}
          >
            {isSaved ? 'Saved' : 'Save Recipe'}
          </button>

          {ytId && (
            <a
              href="#video-section"
              className="px-4 py-2 bg-red-100 text-red-600 rounded-lg flex items-center"
            >
              <FaPlayCircle className="mr-2" />
              Watch Video
            </a>
          )}
        </div>
      </div>

      {/* INGREDIENTS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Ingredients</h2>
        <ul>
          {recipe.ingredients.map((ing, idx) => (
            <li key={idx}>
              {ing.quantity} - {ing.name}
            </li>
          ))}
        </ul>
      </div>

      {/* VIDEO SECTION ✅ FIXED */}
      {ytId && (
        <div
          id="video-section"
          className="bg-white p-4 rounded-2xl shadow"
        >
          <iframe
            width="100%"
            height="400"
            src={`https://www.youtube.com/embed/${ytId}?rel=0`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      )}

      {/* STEPS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Directions</h2>
        {recipe.steps.map((step, idx) => (
          <p key={idx} className="mb-2">
            {idx + 1}. {step}
          </p>
        ))}
      </div>

      {/* COMMENTS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Reviews</h2>

        {token && (
          <form onSubmit={handleCommentSubmit} className="mb-4">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full border p-2 mb-2"
              placeholder="Write comment..."
            ></textarea>
            <button className="bg-black text-white px-4 py-2 rounded">
              Submit
            </button>
          </form>
        )}

        {comments.map((c) => (
          <div key={c._id} className="border-b py-2">
            <b>{c.userId?.username}</b>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecipeDetails;