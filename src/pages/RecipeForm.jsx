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
    photoUrl: ''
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
          .map((tag) => tag.trim())
          .filter(Boolean),
        ingredients: ingredients.filter(
          (item) => item.name && item.quantity
        ),
        steps: steps.filter((step) => step.trim())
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl mt-4 h-52 sm:h-64 md:h-80 flex items-center px-6 sm:px-10 md:px-14 mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80"></div>

        <div className="relative z-10 text-white">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-3 leading-tight">
            Publish Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">
              Recipe
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg opacity-90 max-w-xl">
            Share your favorite dishes with food lovers around the world.
          </p>
        </div>
      </div>

      {/* Glass Form */}
      <div className="backdrop-blur-xl bg-white/60 border border-white/30 shadow-xl rounded-3xl p-5 sm:p-8 md:p-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              required
              type="text"
              placeholder="Recipe Title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              required
              type="number"
              placeholder="Prep Time (mins)"
              value={formData.prepTime}
              onChange={(e) =>
                setFormData({ ...formData, prepTime: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              required
              type="number"
              placeholder="Cook Time (mins)"
              value={formData.cookTime}
              onChange={(e) =>
                setFormData({ ...formData, cookTime: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              required
              type="number"
              placeholder="Servings"
              value={formData.servings}
              onChange={(e) =>
                setFormData({ ...formData, servings: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              type="url"
              placeholder="Recipe Image URL"
              value={formData.photoUrl}
              onChange={(e) =>
                setFormData({ ...formData, photoUrl: e.target.value })
              }
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />

            <input
              type="url"
              placeholder="YouTube Video URL"
              value={formData.videoUrl}
              onChange={(e) =>
                setFormData({ ...formData, videoUrl: e.target.value })
              }
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/70"
            />
          </div>

          {/* Ingredients */}
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5">
              <h2 className="text-2xl font-bold">Ingredients</h2>

              <button
                type="button"
                onClick={handleAddIngredient}
                className="bg-sky-100 hover:bg-sky-200 px-4 py-3 rounded-full flex items-center justify-center gap-2 font-semibold"
              >
                <FaPlus /> Add Ingredient
              </button>
            </div>

            {ingredients.map((item, index) => (
              <div
                key={index}
                className="flex flex-col md:flex-row gap-3 mb-4"
              >
                <input
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    handleIngredientChange(
                      index,
                      'quantity',
                      e.target.value
                    )
                  }
                  className="w-full md:w-1/3 px-4 py-4 rounded-xl border border-slate-200 bg-white/70"
                />

                <input
                  placeholder="Ingredient"
                  value={item.name}
                  onChange={(e) =>
                    handleIngredientChange(index, 'name', e.target.value)
                  }
                  className="flex-1 px-4 py-4 rounded-xl border border-slate-200 bg-white/70"
                />

                {ingredients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(index)}
                    className="h-14 md:w-14 bg-red-100 hover:bg-red-200 rounded-xl flex items-center justify-center"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Steps */}
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5">
              <h2 className="text-2xl font-bold">Instructions</h2>

              <button
                type="button"
                onClick={handleAddStep}
                className="bg-sky-100 hover:bg-sky-200 px-4 py-3 rounded-full flex items-center justify-center gap-2 font-semibold"
              >
                <FaPlus /> Add Step
              </button>
            </div>

            {steps.map((step, index) => (
              <div
                key={index}
                className="flex flex-col md:flex-row gap-3 mb-4"
              >
                <textarea
                  rows="4"
                  placeholder={`Step ${index + 1}`}
                  value={step}
                  onChange={(e) =>
                    handleStepChange(index, e.target.value)
                  }
                  className="flex-1 px-4 py-4 rounded-xl border border-slate-200 bg-white/70 resize-none"
                />

                {steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveStep(index)}
                    className="h-14 md:w-14 bg-red-100 hover:bg-red-200 rounded-xl flex items-center justify-center"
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
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-lg sm:text-xl py-4 sm:py-5 rounded-2xl transition-all"
          >
            {submitting ? 'Publishing...' : 'Publish Recipe'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RecipeForm;