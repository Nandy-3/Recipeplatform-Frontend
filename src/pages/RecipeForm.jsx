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
    <div className="max-w-5xl mx-auto px-4 pb-12">
      {/* Banner */}
      <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl mt-6 h-64 md:h-80 flex items-center p-8 md:p-14 mb-10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg"
            alt=""
            className="w-full h-full object-cover brightness-[0.35]"
          />
        </div>

        <div className="relative z-10 text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-4 tracking-tight drop-shadow-md">
            Publish Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">
              Recipe
            </span>
          </h1>

          <p className="text-lg md:text-xl font-medium opacity-90 max-w-xl">
            Share your favorite dishes with the community and inspire others to cook.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="glass-card p-8 md:p-14 rounded-[2.5rem]">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              required
              type="text"
              placeholder="Recipe Title"
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />

            <input
              required
              type="number"
              placeholder="Prep Time"
              value={formData.prepTime}
              onChange={(e) =>
                setFormData({ ...formData, prepTime: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border"
            />

            <input
              required
              type="number"
              placeholder="Cook Time"
              value={formData.cookTime}
              onChange={(e) =>
                setFormData({ ...formData, cookTime: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border"
            />

            <input
              required
              type="number"
              placeholder="Servings"
              value={formData.servings}
              onChange={(e) =>
                setFormData({ ...formData, servings: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border"
            />

            <input
              type="text"
              placeholder="Tags"
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
              className="w-full px-5 py-4 rounded-xl border"
            />

            <input
              type="url"
              placeholder="Recipe Image URL"
              value={formData.photoUrl}
              onChange={(e) =>
                setFormData({ ...formData, photoUrl: e.target.value })
              }
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border"
            />

            <input
              type="url"
              placeholder="YouTube Video URL"
              value={formData.videoUrl}
              onChange={(e) =>
                setFormData({ ...formData, videoUrl: e.target.value })
              }
              className="md:col-span-2 w-full px-5 py-4 rounded-xl border"
            />
          </div>

          {/* Ingredients */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Ingredients</h2>
              <button
                type="button"
                onClick={handleAddIngredient}
                className="bg-sky-100 px-4 py-2 rounded-full flex items-center gap-2"
              >
                <FaPlus /> Add
              </button>
            </div>

            {ingredients.map((item, index) => (
              <div key={index} className="flex gap-3 mb-3">
                <input
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    handleIngredientChange(index, 'quantity', e.target.value)
                  }
                  className="w-1/3 px-4 py-3 rounded-xl border"
                />
                <input
                  placeholder="Ingredient"
                  value={item.name}
                  onChange={(e) =>
                    handleIngredientChange(index, 'name', e.target.value)
                  }
                  className="flex-1 px-4 py-3 rounded-xl border"
                />
                {ingredients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(index)}
                    className="px-4 bg-red-100 rounded-xl"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Steps */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Instructions</h2>
              <button
                type="button"
                onClick={handleAddStep}
                className="bg-sky-100 px-4 py-2 rounded-full flex items-center gap-2"
              >
                <FaPlus /> Add Step
              </button>
            </div>

            {steps.map((step, index) => (
              <div key={index} className="flex gap-3 mb-3">
                <textarea
                  rows="3"
                  placeholder={`Step ${index + 1}`}
                  value={step}
                  onChange={(e) =>
                    handleStepChange(index, e.target.value)
                  }
                  className="flex-1 px-4 py-3 rounded-xl border"
                />

                {steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveStep(index)}
                    className="px-4 bg-red-100 rounded-xl"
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
            className="w-full bg-primary text-white font-bold text-xl py-5 rounded-2xl"
          >
            {submitting ? 'Publishing...' : 'Publish Recipe'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RecipeForm;