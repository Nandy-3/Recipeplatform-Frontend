import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import RecipeForm from './pages/RecipeForm';
import RecipeDetails from './pages/RecipeDetails';
import MealPlanner from './pages/MealPlanner';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile/:id?" element={<Profile />} />
            <Route path="/recipe/new" element={<RecipeForm />} />
            <Route path="/recipe/:id" element={<RecipeDetails />} />
            <Route path="/meal-planner" element={<MealPlanner />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
