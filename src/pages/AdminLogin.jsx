import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    const { error } = await supabase.auth.signInWithPassword({
      email: email, 
      password,
    });
    
    if (error) {
      setError('അഡ്മിൻ ലോഗിൻ വിവരങ്ങൾ തെറ്റാണ്');
    } else {
      nav('/admin');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream p-5">
      <div className="card w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-green-800 mb-6">Admin Login</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)} 
            className="input-field"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            required
          />
          <button type="submit" className="btn-primary">ലോഗിൻ ചെയ്യുക</button>
        </form>
      </div>
    </div>
  );
}
