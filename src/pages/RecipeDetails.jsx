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
    if (user?.savedRecipes) {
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
    if (!token) {
      alert('Please login to save recipes');
      return;
    }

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

      setIsSaved((prev) => !prev);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      alert('Please login');
      return;
    }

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
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Hero Banner */}
      {recipe.photos?.[0] && (
        <div className="w-full h-80 md:h-[450px] rounded-[2.5rem] overflow-hidden shadow-2xl">
          <img
            src={recipe.photos[0]}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Header */}
      <div className="glass-card rounded-3xl p-8 md:p-12 shadow-sm">
        <div className="flex flex-wrap gap-2 mb-6">
          {recipe.tags?.map((tag) => (
            <span
              key={tag}
              className="text-xs font-bold uppercase tracking-wider bg-primary-light text-primary-dark px-4 py-1.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="text-4xl md:text-5xl font-black mb-6">
          {recipe.title}
        </h1>

        <div className="flex flex-wrap items-center gap-6 mb-8">
          <div className="flex items-center">
            <FaUser className="mr-2" />
            By{' '}
            {recipe.author ? (
              <Link
                to={`/profile/${recipe.author._id}`}
                className="ml-1 text-primary font-bold"
              >
                {recipe.author.username}
              </Link>
            ) : (
              <span className="ml-1 font-bold">Admin</span>
            )}
          </div>

          <div className="flex items-center text-yellow-500">
            <FaStar className="mr-2" />
            {recipe.averageRating || 'Unrated'}
          </div>

          <div className="flex items-center">
            <FaClock className="mr-2" />
            {recipe.prepTime + recipe.cookTime} mins
          </div>
        </div>

        <button
          onClick={handleSaveToggle}
          className={`px-8 py-4 rounded-full font-bold flex items-center gap-2 ${
            isSaved
              ? 'bg-slate-200 text-slate-800'
              : 'bg-slate-800 text-white'
          }`}
        >
          {isSaved ? (
            <>
              <FaBookmark />
              Saved
            </>
          ) : (
            <>
              <FaRegBookmark />
              Save Recipe
            </>
          )}
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Ingredients */}
        <div className="glass-card p-8 rounded-3xl">
          <h2 className="text-2xl font-black mb-6">Ingredients</h2>
          <ul className="space-y-4">
            {recipe.ingredients?.map((ing, idx) => (
              <li key={idx}>
                <strong>{ing.quantity}</strong> {ing.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 space-y-8">
          {/* Video */}
          {ytId && (
            <div className="glass-card p-6 rounded-3xl">
              <iframe
                className="w-full rounded-2xl"
                height="450"
                src={`https://www.youtube.com/embed/${ytId}`}
                title={recipe.title}
                allowFullScreen
              />
            </div>
          )}

          {/* Directions */}
          <div className="glass-card p-8 rounded-3xl">
            <h2 className="text-3xl font-black mb-8">Directions</h2>

            <div className="space-y-6">
              {recipe.steps?.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <p>{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews & Comments */}
          <div className="glass-card p-8 rounded-3xl">
            <h2 className="text-2xl font-black mb-8">Reviews & Comments</h2>

            {token && (
              <form onSubmit={handleCommentSubmit} className="mb-8 space-y-4">
                <textarea
                  rows="4"
                  className="w-full border rounded-xl p-4"
                  placeholder="Write your review..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />

                {/* Rating selector */}
                <div>
                  <p className="font-semibold mb-2">Your Rating</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="text-2xl"
                      >
                        <FaStar
                          className={
                            star <= rating
                              ? 'text-yellow-400'
                              : 'text-slate-300'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingComment}
                  className="bg-primary text-white font-bold px-8 py-3 rounded-full"
                >
                  {submittingComment ? 'Posting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {comments.length === 0 ? (
              <p>No reviews yet</p>
            ) : (
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment._id} className="border-b pb-4">
                    <div className="flex items-center justify-between">
                      <p className="font-bold">
                        {comment.userId?.username || 'User'}
                      </p>

                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FaStar
                            key={star}
                            className={
                              star <= comment.rating
                                ? 'text-yellow-400'
                                : 'text-slate-300'
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-2">{comment.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetails;