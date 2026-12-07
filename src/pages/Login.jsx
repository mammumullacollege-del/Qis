import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, codeToEmail } from '../lib/supabase';
import { User, Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Login() {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: codeToEmail(code),
      password,
    });
    setLoading(false);
    if (error) {
      setError('User ID അല്ലെങ്കിൽ Password തെറ്റാണ്');
    } else {
      nav('/');
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-gradient-to-b from-green-800 via-green-600 to-green-400 bg-pattern">
      {/* Header */}
      <div className="pt-16 pb-10 px-6 text-center">
        <div className="w-24 h-24 mx-auto rounded-full 
                        bg-gradient-to-br from-gold-400 to-gold-600
                        flex items-center justify-center
                        shadow-2xl shadow-black/20
                        border-4 border-white/20">
          <span className="text-3xl font-display text-green-900 font-bold">ഖ</span>
        </div>
        <h1 className="mt-5 text-2xl font-display font-bold text-white">
          ഖുവ്വത്തുൽ ഇസ്‌ലാം സംഘം
        </h1>
        <div className="mt-2 mx-auto w-24 gold-divider" />
        <p className="mt-2 text-gold-100/90 text-sm">Collection Management</p>
      </div>

      {/* Login Card */}
      <div className="flex-1 bg-cream rounded-t-[2rem] px-6 pt-8 pb-6 shadow-2xl">
        <div className="max-w-md mx-auto">
          <h2 className="text-xl font-bold text-green-800 mb-1">സ്വാഗതം</h2>
          <p className="text-sm text-charcoal/60 mb-6">
            നിങ്ങളുടെ User ID ഉം Password ഉം നൽകുക
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-green-800 mb-2">
                User ID
              </label>
              <div className="relative">
  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-600" />
  <input
    type="text"
    value={code}
    onChange={(e) => setCode(e.target.value.toUpperCase())}
    placeholder="A101"
    required
    className="input-field pl-12 font-mono tracking-wider"
    autoComplete="username"
  />
</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-green-800 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-600" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="input-field pl-12 pr-12"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-green-600"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {loading ? 'ലോഗിൻ ചെയ്യുന്നു...' : 'ലോഗിൻ ചെയ്യുക'}
            </button>
          </form>

          <div className="mt-6 p-4 rounded-xl bg-gold-50 border border-gold-100">
            <p className="text-xs text-charcoal/70 leading-relaxed">
              💡 <strong>ആദ്യ ലോഗിൻ:</strong> Password = നിങ്ങളുടെ മൊബൈൽ നമ്പർ 
              (അല്ലെങ്കിൽ User ID). മറന്നാൽ അഡ്മിനെ ബന്ധപ്പെടുക.
            </p>
          </div>

                    {/* Admin Login Link */}
          <div className="mt-8 text-center">
            <Link 
              to="/admin/login" 
              className="inline-flex items-center gap-1 text-xs text-charcoal/40 hover:text-green-600 transition-colors font-medium"
            >
              <span className="w-1 h-1 rounded-full bg-charcoal/30" />
              Admin
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-charcoal/40">
            © 2026 ഖുവ്വത്തുൽ ഇസ്ലാം സംഘം
          </p>
        </div>
      </div>
    </div>
  );
}
