import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, codeToEmail } from '../lib/supabase';

export default function Login() {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
     
    const { error } = await supabase.auth.signInWithPassword({
      email: codeToEmail(code), // മെമ്പർ ഐഡിയെ ഇമെയിലാക്കി മാറ്റുന്നു
      password,
    });
    
    if (error) {
      setError('User ID അല്ലെങ്കിൽ Password തെറ്റാണ്');
    } else {
      nav('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream p-5 justify-center items-center">
      <div className="card w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-green-800 mb-6">Member Login</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            placeholder="User ID (e.g. A101)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())} // ഇവിടെ CAPS ആക്കുന്നു
            className="input-field font-mono tracking-wider"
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
