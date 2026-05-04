import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaPlus, FaTrash } from 'react-icons/fa';

const RecipeForm = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    prepTime: '',
    cookTime: '',
    servings: '',
    videoUrl: '',
    tags: '',
    photoUrl: '',
  });

  const [ingredients, setIngredients] = useState([
    { name: '', quantity: '' }
  ]);

  const [steps, setSteps] = useState(['']);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '' }]);
  };

  const handleRemoveIngredient = (index) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index, field, value) => {
    const updated = [...ingredients];
    updated[index][field] = value;
    setIngredients(updated);
  };

  const handleAddStep = () => {
    setSteps([...steps, '']);
  };

  const handleRemoveStep = (index) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleStepChange = (index, value) => {
    const updated = [...steps];
    updated[index] = value;
    setSteps(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) return;

    setSubmitting(true);

    try {
      const payload = {
        title: formData.title,
        prepTime: Number(formData.prepTime),
        cookTime: Number(formData.cookTime),
        servings: Number(formData.servings),
        videoUrl: formData.videoUrl,
        photos: formData.photoUrl ? [formData.photoUrl] : [],
        tags: formData.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(Boolean),
        ingredients: ingredients.filter(
          item => item.name && item.quantity
        ),
        steps: steps.filter(step => step.trim())
      };

      const res = await axios.post(
        'https://recipeplatform-backend.onrender.com/api/recipes',
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      navigate(`/recipe/${res.data._id}`);
    } catch (error) {
      console.error(error);
      alert('Failed to publish recipe');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-lg border border-gray-100">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-8 pb-4 border-b border-gray-100">
        Publish New Recipe
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Recipe Title
            </label>
            <input
              required
              type="text"
              placeholder="Chicken Biryani"
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Prep Time
            </label>
            <input
              required
              type="number"
              min="0"
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.prepTime}
              onChange={(e) =>
                setFormData({ ...formData, prepTime: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Cook Time
            </label>
            <input
              required
              type="number"
              min="0"
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.cookTime}
              onChange={(e) =>
                setFormData({ ...formData, cookTime: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Servings
            </label>
            <input
              required
              type="number"
              min="1"
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.servings}
              onChange={(e) =>
                setFormData({ ...formData, servings: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              placeholder="indian, spicy"
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
            />
          </div>

          {/* IMAGE URL */}
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Recipe Image URL
            </label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.photoUrl}
              onChange={(e) =>
                setFormData({ ...formData, photoUrl: e.target.value })
              }
            />
          </div>

          {/* VIDEO URL */}
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              YouTube Video URL
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-4 py-3 rounded-lg border border-gray-200"
              value={formData.videoUrl}
              onChange={(e) =>
                setFormData({ ...formData, videoUrl: e.target.value })
              }
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold">Ingredients</h2>
            <button
              type="button"
              onClick={handleAddIngredient}
              className="text-blue-500 flex items-center"
            >
              <FaPlus className="mr-1" /> Add
            </button>
          </div>

          {ingredients.map((item, index) => (
            <div key={index} className="flex gap-3 mb-3">
              <input
                required
                placeholder="2 cups"
                className="w-1/3 px-4 py-3 border rounded-lg"
                value={item.quantity}
                onChange={(e) =>
                  handleIngredientChange(index, 'quantity', e.target.value)
                }
              />
              <input
                required
                placeholder="Rice"
                className="flex-1 px-4 py-3 border rounded-lg"
                value={item.name}
                onChange={(e) =>
                  handleIngredientChange(index, 'name', e.target.value)
                }
              />
              {ingredients.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveIngredient(index)}
                  className="text-red-500"
                >
                  <FaTrash />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Steps */}
        <div>
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-bold">Instructions</h2>
            <button
              type="button"
              onClick={handleAddStep}
              className="text-blue-500 flex items-center"
            >
              <FaPlus className="mr-1" /> Add Step
            </button>
          </div>

          {steps.map((step, index) => (
            <div key={index} className="flex gap-3 mb-3">
              <textarea
                required
                rows="2"
                placeholder={`Step ${index + 1}`}
                className="flex-1 px-4 py-3 border rounded-lg"
                value={step}
                onChange={(e) => handleStepChange(index, e.target.value)}
              />
              {steps.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveStep(index)}
                  className="text-red-500"
                >
                  <FaTrash />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl"
        >
          {submitting ? 'Publishing...' : 'Publish Recipe'}
        </button>
      </form>
    </div>
  );
};

export default RecipeForm;