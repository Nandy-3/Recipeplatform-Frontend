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
  
  // Custom Comment State
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [isSaved, setIsSaved] = useState(false); // Depends on user me data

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
      const res = await axios.post(`https://recipeplatform-backend.onrender.com/api/users/save-recipe/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsSaved(!isSaved); // Simplified optimistic update
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!token) return alert('Please login rules');
    setSubmittingComment(true);
    try {
      await axios.post(`https://recipeplatform-backend.onrender.com/api/comments/${id}`, { text: commentText, rating }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCommentText('');
      setRating(5);
      fetchRecipeData(); // Refresh data for new averages and comments
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Helper to extract youtube ID
  const getYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
  if (!recipe) return <div className="text-center py-20 text-2xl font-bold">Recipe not found</div>;

  const ytId = recipe.videoUrl ? getYouTubeId(recipe.videoUrl) : null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header section */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
        {/* Abstract Background pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary opacity-5 rounded-bl-full pointer-events-none -z-0"></div>
        
        <div className="flex-1 z-10 w-full">
          <div className="flex flex-wrap gap-2 mb-4">
            {recipe.tags && recipe.tags.map(tag => <span key={tag} className="text-xs font-bold uppercase tracking-wider bg-sky-100 text-sky-700 px-3 py-1 rounded-full">{tag}</span>)}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">{recipe.title}</h1>
          
          <div className="flex flex-wrap items-center text-sm font-medium text-gray-600 gap-6 mb-6">
            <div className="flex items-center"><FaUser className="mr-2 text-gray-400"/> By <Link to={`/profile/${recipe.author._id}`} className="ml-1 text-primary hover:underline">{recipe.author.username}</Link></div>
            <div className="flex items-center text-yellow-500"><FaStar className="mr-1"/> <span className="text-gray-700 font-bold ml-1">{recipe.averageRating || 'Unrated'}</span> <span className="text-gray-400 ml-1 font-normal text-xs">({recipe.ratingsCount} reviews)</span></div>
          </div>
          
          <div className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 mb-6">
            <div className="flex-1 text-center border-r border-gray-200">
              <span className="block text-gray-400 text-xs uppercase tracking-widest mb-1">Prep Time</span>
              <span className="font-bold text-gray-800 flex items-center justify-center"><FaClock className="mr-2 text-primary opacity-50"/> {recipe.prepTime} m</span>
            </div>
            <div className="flex-1 text-center border-r border-gray-200">
              <span className="block text-gray-400 text-xs uppercase tracking-widest mb-1">Cook Time</span>
              <span className="font-bold text-gray-800 flex items-center justify-center"><FaClock className="mr-2 text-primary opacity-50"/> {recipe.cookTime} m</span>
            </div>
            <div className="flex-1 text-center">
              <span className="block text-gray-400 text-xs uppercase tracking-widest mb-1">Yields</span>
              <span className="font-bold text-gray-800">{recipe.servings} Servings</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={handleSaveToggle} className={`flex items-center px-6 py-3 rounded-xl font-bold transition shadow-sm ${isSaved ? 'bg-sky-50 text-secondary border border-sky-200 hover:bg-sky-100' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
              {isSaved ? <><FaBookmark className="mr-2"/> Saved</> : <><FaRegBookmark className="mr-2"/> Save Recipe</>}
            </button>
            {ytId && (
              <a href="#video-section" className="flex items-center px-6 py-3 rounded-xl font-bold bg-red-50 text-red-600 hover:bg-red-100 transition shadow-sm border border-red-100">
                <FaPlayCircle className="mr-2"/> Watch Video
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Ingredients */}
        <div className="md:col-span-1 bg-white rounded-3xl p-8 shadow-sm border border-gray-100 h-fit">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Ingredients</h2>
          <ul className="space-y-4">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx} className="flex border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                <span className="font-bold text-gray-800 w-1/3 text-sm">{ing.quantity}</span>
                <span className="text-gray-600 font-medium">{ing.name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions & Video */}
        <div className="md:col-span-2 space-y-8">
          {ytId && (
            <div id="video-section" className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 overflow-hidden">
              <div className="aspect-w-16 aspect-h-9 rounded-2xl overflow-hidden bg-gray-900 relative">
                 <iframe 
                   className="absolute top-0 left-0 w-full h-full"
                   src={`https://www.youtube.com/embed/${ytId}`} 
                   title="YouTube video player" 
                   frameBorder="0" 
                   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                   allowFullScreen>
                 </iframe>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 font-serif">Directions</h2>
            <div className="space-y-8">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4 group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 text-primary font-bold flex items-center justify-center text-lg">{idx + 1}</div>
                  <p className="text-gray-700 leading-relaxed pt-2 group-hover:text-gray-900 transition">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Comments */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 font-serif">Reviews & Ratings</h2>
        
        {token ? (
          <form onSubmit={handleCommentSubmit} className="mb-10 bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Leave a Review</h3>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-600 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(num => (
                  <button key={num} type="button" onClick={() => setRating(num)} className={`text-2xl ${rating >= num ? 'text-yellow-400' : 'text-gray-300'}`}>
                    <FaStar />
                  </button>
                ))}
              </div>
            </div>
            <textarea required rows="3" placeholder="What did you think of this recipe?" className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary mb-4 resize-none"
              value={commentText} onChange={e => setCommentText(e.target.value)}></textarea>
            <button type="submit" disabled={submittingComment} className="bg-primary hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl transition shadow-sm">
              {submittingComment ? 'Posting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <div className="mb-10 p-6 bg-sky-50 rounded-2xl flex items-center justify-between border border-sky-100">
            <p className="font-medium text-sky-800">Login to leave a review and rate this recipe.</p>
            <Link to="/login" className="bg-white text-secondary font-bold py-2 px-6 rounded-lg shadow-sm">Login</Link>
          </div>
        )}

        <div className="space-y-6">
          {comments.length === 0 ? (
            <p className="text-gray-500 italic">No reviews yet. Be the first!</p>
          ) : (
            comments.map(comment => (
              <div key={comment._id} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="flex items-center mb-2">
                  <div className="w-10 h-10 rounded-full bg-gray-200 mr-3 flex items-center justify-center font-bold text-gray-500 overflow-hidden">
                    {comment.userId?.profilePicture ? <img src={comment.userId.profilePicture} /> : comment.userId?.username?.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">{comment.userId?.username}</div>
                    <div className="flex text-yellow-500 text-xs">
                      {[...Array(5)].map((_, i) => <FaStar key={i} className={i < comment.rating ? '' : 'text-gray-300'} />)}
                    </div>
                  </div>
                  <div className="ml-auto text-xs font-medium text-gray-400">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <p className="text-gray-700 mt-2 pl-13">{comment.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeDetails;
