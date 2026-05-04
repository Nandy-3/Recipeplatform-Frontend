import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  FaClock,
  FaUser,
  FaStar,
  FaBookmark,
  FaRegBookmark
} from 'react-icons/fa';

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
      setIsSaved(user.savedRecipes.some((r) => r._id === id || r === id));
    }
  }, [user, id]);

  const fetchRecipeData = async () => {
    try {
      const [recipeRes, commentRes] = await Promise.all([
        axios.get(
          `https://recipeplatform-backend.onrender.com/api/recipes/${id}`
        ),
        axios.get(
          `https://recipeplatform-backend.onrender.com/api/comments/${id}`
        )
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
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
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
        {
          text: commentText,
          rating
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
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

  // FIXED YOUTUBE URL HANDLER
  const getYouTubeId = (url) => {
    if (!url) return null;

    const regExp =
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^?&/"'>]+)/;

    const match = url.match(regExp);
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
    return (
      <div className="text-center py-20 text-2xl font-bold">
        Recipe not found
      </div>
    );
  }

  const ytId = getYouTubeId(recipe.videoUrl);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <div className="flex flex-wrap gap-2 mb-4">
          {recipe.tags?.map((tag) => (
            <span
              key={tag}
              className="text-xs font-bold uppercase tracking-wider bg-sky-100 text-sky-700 px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="text-4xl font-bold mb-4">{recipe.title}</h1>

        <div className="flex flex-wrap items-center text-sm text-gray-600 gap-6 mb-6">
          <div className="flex items-center">
            <FaUser className="mr-2 text-gray-400" />
            By{' '}
            {recipe.author ? (
              <Link
                to={`/profile/${recipe.author._id}`}
                className="ml-1 text-primary hover:underline"
              >
                {recipe.author.username}
              </Link>
            ) : (
              <span className="ml-1 text-gray-600">Admin</span>
            )}
          </div>

          <div className="flex items-center text-yellow-500">
            <FaStar className="mr-1" />
            <span className="text-gray-700 font-bold ml-1">
              {recipe.averageRating || 'Unrated'}
            </span>
          </div>
        </div>

        <div className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 mb-6">
          <div className="flex-1 text-center">
            <span className="block text-xs text-gray-400">Prep Time</span>
            <span className="font-bold flex justify-center items-center">
              <FaClock className="mr-2" />
              {recipe.prepTime} min
            </span>
          </div>

          <div className="flex-1 text-center">
            <span className="block text-xs text-gray-400">Cook Time</span>
            <span className="font-bold flex justify-center items-center">
              <FaClock className="mr-2" />
              {recipe.cookTime} min
            </span>
          </div>

          <div className="flex-1 text-center">
            <span className="block text-xs text-gray-400">Servings</span>
            <span className="font-bold">{recipe.servings}</span>
          </div>
        </div>

        <button
          onClick={handleSaveToggle}
          className={`px-4 py-2 rounded-lg font-bold ${isSaved ? 'bg-gray-200' : 'bg-black text-white'
            }`}
        >
          {isSaved ? (
            <>
              <FaBookmark className="inline mr-2" />
              Saved
            </>
          ) : (
            <>
              <FaRegBookmark className="inline mr-2" />
              Save Recipe
            </>
          )}
        </button>
      </div>

      {/* Ingredients */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Ingredients</h2>
        <ul className="space-y-2">
          {recipe.ingredients.map((ing, idx) => (
            <li key={idx}>
              <strong>{ing.quantity}</strong> - {ing.name}
            </li>
          ))}
        </ul>
      </div>

      {/* Embedded Video */}
      {ytId && (
        <div className="bg-white p-4 rounded-2xl shadow">
          <iframe
            className="w-full rounded-xl"
            height="400"
            src={`https://www.youtube.com/embed/${ytId}`}
            title={recipe.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}

      {/* Directions */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Directions</h2>
        {recipe.steps.map((step, idx) => (
          <p key={idx} className="mb-3">
            {idx + 1}. {step}
          </p>
        ))}
      </div>

      {/* Comments */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Reviews</h2>

        {token && (
          <form onSubmit={handleCommentSubmit} className="mb-6">
            <textarea
              rows="3"
              className="w-full border rounded-lg p-3 mb-3"
              placeholder="Write your review..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              required
            ></textarea>

            <button
              type="submit"
              disabled={submittingComment}
              className="bg-black text-white px-4 py-2 rounded-lg"
            >
              {submittingComment ? 'Posting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {comments.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="border-b py-3">
              <p className="font-bold">{comment.userId?.username}</p>
              <p>{comment.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecipeDetails;