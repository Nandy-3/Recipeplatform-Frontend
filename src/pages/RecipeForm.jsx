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
  });
  
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '' }]);
  const [steps, setSteps] = useState(['']);
  const [submitting, setSubmitting] = useState(false);

  // Redirection guard
  if (!user) {
    navigate('/login');
    return null;
  }

  const handleAddIngredient = () => setIngredients([...ingredients, { name: '', quantity: '' }]);
  const handleRemoveIngredient = (index) => setIngredients(ingredients.filter((_, i) => i !== index));
  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const handleAddStep = () => setSteps([...steps, '']);
  const handleRemoveStep = (index) => setSteps(steps.filter((_, i) => i !== index));
  const handleStepChange = (index, value) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;
    
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        prepTime: Number(formData.prepTime),
        cookTime: Number(formData.cookTime),
        servings: Number(formData.servings),
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        ingredients: ingredients.filter(i => i.name && i.quantity),
        steps: steps.filter(s => s.trim())
      };
      
      const res = await axios.post('https://recipeplatform-backend.onrender.com/api/recipes', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate(`/recipe/${res.data._id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to publish recipe');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-lg border border-gray-100">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-8 pb-4 border-b border-gray-100">Publish New Recipe</h1>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">Recipe Title</label>
            <input required type="text"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              placeholder="e.g. Classic Margherita Pizza"
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Prep Time (mins)</label>
            <input required type="number" min="0"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              value={formData.prepTime} onChange={e => setFormData({...formData, prepTime: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Cook Time (mins)</label>
            <input required type="number" min="0"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              value={formData.cookTime} onChange={e => setFormData({...formData, cookTime: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Servings</label>
            <input required type="number" min="1"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              value={formData.servings} onChange={e => setFormData({...formData, servings: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Tags (comma separated)</label>
            <input type="text"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              placeholder="e.g. vegan, dinner, spicy"
              value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">YouTube Video URL (Optional)</label>
            <input type="url"
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition" 
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})}
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Ingredients</h2>
            <button type="button" onClick={handleAddIngredient} className="text-sm font-bold text-secondary hover:text-sky-600 flex items-center">
              <FaPlus className="mr-1" /> Add
            </button>
          </div>
          <div className="space-y-3">
            {ingredients.map((ing, idx) => (
              <div key={idx} className="flex space-x-3 items-center">
                <input required placeholder="Quantity (e.g. 2 cups)" className="w-1/3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition"
                  value={ing.quantity} onChange={e => handleIngredientChange(idx, 'quantity', e.target.value)} />
                <input required placeholder="Ingredient Name" className="flex-1 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition"
                  value={ing.name} onChange={e => handleIngredientChange(idx, 'name', e.target.value)} />
                {ingredients.length > 1 && (
                  <button type="button" onClick={() => handleRemoveIngredient(idx)} className="text-red-400 hover:text-red-600 p-2"><FaTrash /></button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Instructions</h2>
            <button type="button" onClick={handleAddStep} className="text-sm font-bold text-secondary hover:text-sky-600 flex items-center">
              <FaPlus className="mr-1" /> Add Step
            </button>
          </div>
          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div key={idx} className="flex space-x-3 items-start relative group">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 text-primary font-bold flex items-center justify-center mt-1 select-none">{idx + 1}</span>
                <textarea required rows="2" placeholder={`Step ${idx + 1} description`} className="flex-1 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition resize-none"
                  value={step} onChange={e => handleStepChange(idx, e.target.value)}></textarea>
                {steps.length > 1 && (
                  <button type="button" onClick={() => handleRemoveStep(idx)} className="opacity-0 group-hover:opacity-100 transition text-red-400 hover:text-red-600 p-2 absolute right-0 -top-2"><FaTrash /></button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={submitting} className={`w-full text-lg font-bold py-4 rounded-xl shadow-md transition transform ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-orange-600 text-white hover:-translate-y-1'}`}>
          {submitting ? 'Publishing...' : 'Publish Recipe'}
        </button>
      </form>
    </div>
  );
};

export default RecipeForm;
