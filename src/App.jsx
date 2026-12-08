import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Login from './pages/Login';
import MemberDashboard from './pages/MemberDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminMemberForm from './pages/AdminMemberForm'; // പുതിയ ഇമ്പോർട്ട്

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <SplashScreen />;
  }

  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        
        <Route
          path="/"
          element={
            session
              ? isAdmin ? <Navigate to="/admin" /> : <MemberDashboard />
              : <Navigate to="/login" />
          }
        />
        
        <Route
          path="/admin"
          element={session && isAdmin ? <AdminDashboard /> : <Navigate to="/admin/login" />}
        />

        {/* പുതിയ മെമ്പർ ഫോമിന്റെ റൂട്ടുകൾ */}
        <Route
          path="/admin/member/new"
          element={session && isAdmin ? <AdminMemberForm /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/member/:id"
          element={session && isAdmin ? <AdminMemberForm /> : <Navigate to="/admin/login" />}
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

function SplashScreen() {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-800 to-green-600 
                    bg-pattern flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 mx-auto rounded-full border-4 border-gold-500 
                        border-t-transparent animate-spin" />
        <p className="mt-6 text-gold-400 font-display text-2xl">ഖുവ്വത്തുൽ ഇസ്ലാം</p>
      </div>
    </div>
  );
}
