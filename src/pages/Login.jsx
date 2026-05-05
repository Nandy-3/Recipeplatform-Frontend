import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('https://recipeplatform-backend.onrender.com/api/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center relative rounded-[2.5rem] overflow-hidden shadow-2xl mb-12">
      <div className="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2000&auto=format&fit=crop" alt="Food background" className="w-full h-full object-cover brightness-[0.4]" />
      </div>
      <div className="relative z-10 glass-card p-10 rounded-3xl shadow-2xl w-full max-w-md mx-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <h2 className="text-4xl font-black text-center text-slate-800 mb-3 tracking-tight">Welcome Back</h2>
        <p className="text-center text-slate-500 font-medium mb-8">Sign in to share and discover recipes</p>
        
        {error && <div className="bg-rose-50 text-rose-500 p-4 rounded-xl mb-6 text-sm font-bold text-center shadow-sm">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-slate-700 font-bold mb-2 ml-1" htmlFor="email">Email Address</label>
            <input 
              id="email" type="email" required
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/80 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all font-medium text-slate-800 shadow-inner"
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-slate-700 font-bold mb-2 ml-1" htmlFor="password">Password</label>
            <input 
              id="password" type="password" required
              className="w-full px-5 py-4 rounded-xl border border-slate-200 bg-white/80 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all font-medium text-slate-800 shadow-inner"
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 transition-all hover:-translate-y-1 text-lg mt-2">
            Sign In
          </button>
        </form>
        <p className="mt-6 text-center text-gray-600">
          Don't have an account? <Link to="/register" className="text-primary hover:text-primary-dark hover:underline font-bold transition-colors">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
