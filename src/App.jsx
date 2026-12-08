import { HashRouter as BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'; 
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Login from './pages/Login';
import MemberDashboard from './pages/MemberDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-green-800 font-bold">ലോഡ് ചെയ്യുന്നു...</p>
      </div>
    );
  }

  // അഡ്മിൻ ആണോ എന്ന് പരിശോധിക്കുന്നു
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
              ? isAdmin 
                ? <Navigate to="/admin" /> // അഡ്മിൻ ആണെങ്കിൽ
                : <MemberDashboard />      // അല്ലെങ്കിൽ മെമ്പർ
              : <Navigate to="/login" />   // ലോഗിൻ ചെയ്തിട്ടില്ലെങ്കിൽ
          }
        />
        
        <Route
          path="/admin"
          element={
            session && isAdmin 
              ? <AdminDashboard /> 
              : <Navigate to="/admin/login" />
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
        import AdminMemberForm from './pages/AdminMemberForm'; // മുകളിൽ ഇമ്പോർട്ട് ചെയ്യുക

// Routes-നുള്ളിൽ ഇത് ചേർക്കുക:
<Route
  path="/admin/member/new"
  element={session && isAdmin ? <AdminMemberForm /> : <Navigate to="/admin/login" />}
/>
<Route
  path="/admin/member/:id"
  element={session && isAdmin ? <AdminMemberForm /> : <Navigate to="/admin/login" />}
/>
      </Routes>
    </BrowserRouter>
  );
}
