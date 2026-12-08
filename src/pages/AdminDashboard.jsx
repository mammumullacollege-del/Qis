import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Users, IndianRupee, CheckCircle, Search, 
  LogOut, Plus, Edit, Loader2, ArrowLeft 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [members, setMembers] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    // Get all members
    const { data: mData } = await supabase.from('members').select('*').order('code');
    // Get pending payments
    const { data: pData } = await supabase
      .from('payments')
      .select('*, members(name, code)')
      .eq('status', 'pending')
      .order('paid_at', { ascending: false });

    setMembers(mData || []);
    setPendingPayments(pData || []);
    setLoading(false);
  };

  const confirmPayment = async (payment) => {
    if (!window.confirm('ഈ പേയ്‌മെന്റ് കൺഫേം ചെയ്യണോ?')) return;

    // 1. Update payment status to confirmed
    await supabase.from('payments').update({ status: 'confirmed' }).eq('id', payment.id);

    // 2. Update the collection amount_paid
    const { data: coll } = await supabase.from('collections')
      .select('amount_paid').eq('id', payment.collection_id).single();
    
    if (coll) {
      const newPaid = Number(coll.amount_paid) + Number(payment.amount);
      await supabase.from('collections').update({ amount_paid: newPaid }).eq('id', payment.collection_id);
    }

    alert('പേയ്‌മെന്റ് കൺഫേം ചെയ്തു ✅');
    fetchData(); // Reload
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.code.toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = pendingPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);

  return (
    <div className="min-h-screen bg-cream pb-10">
      {/* HEADER */}
      <div className="bg-green-800 text-white p-5 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-bold">Admin Panel</h1>
            <p className="text-green-200 text-sm">ഖുവ്വത്തുൽ ഇസ്ലാം സംഘം</p>
          </div>
          <button 
            onClick={() => supabase.auth.signOut()}
            className="p-2 bg-white/10 rounded-full hover:bg-white/20"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
            <div className="flex items-center gap-2 text-green-200 mb-1">
              <Users className="w-4 h-4" /> <span className="text-xs">ആകെ മെമ്പേഴ്സ്</span>
            </div>
            <p className="text-2xl font-bold">{members.length}</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur">
            <div className="flex items-center gap-2 text-green-200 mb-1">
              <IndianRupee className="w-4 h-4" /> <span className="text-xs">പെൻഡിംഗ് പേയ്‌മെന്റ്</span>
            </div>
            <p className="text-2xl font-bold">₹{totalCollected.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* PENDING PAYMENTS SECTION */}
        {pendingPayments.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-charcoal mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-gold-500" /> 
              കൺഫേം ചെയ്യാനുള്ള പേയ്‌മെന്റുകൾ
            </h2>
            <div className="space-y-3">
              {pendingPayments.map(p => (
                <div key={p.id} className="card !p-4 flex items-center justify-between border-l-4 border-gold-500">
                  <div>
                    <p className="font-bold text-sm">{p.members?.name}</p>
                    <p className="text-xs text-charcoal/60">{p.members?.code} • ₹{p.amount}</p>
                  </div>
                  <button onClick={() => confirmPayment(p)} className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold active:scale-95">
                    അപ്രൂവ് ചെയ്യുക
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEMBERS LIST */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-charcoal">മെമ്പേഴ്സ് ലിസ്റ്റ്</h2>
            <button 
  onClick={() => navigate('/admin/member/new')}
  className="bg-green-600 text-white p-2 rounded-lg shadow-md active:scale-95 flex items-center gap-1 text-sm"
>
              <Plus className="w-4 h-4" /> പുതിയത്
            </button>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal/40" />
            <input
              type="text"
              placeholder="പേര് അല്ലെങ്കിൽ കോഡ് തിരയുക..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10 bg-white"
            />
          </div>

          <div className="space-y-2">
            {filteredMembers.length === 0 && (
              <p className="text-center text-charcoal/50 py-4 text-sm">മെമ്പേഴ്സിനെ കണ്ടെത്തിയില്ല</p>
            )}
            {filteredMembers.map(m => (
              <div key={m.id} className="card !p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-charcoal text-sm">{m.name}</p>
                  <p className="text-xs text-charcoal/60 font-mono mt-0.5">{m.code} • {m.house_name || '-'}</p>
                </div>
                <button 
  onClick={() => navigate(`/admin/member/${m.id}`)}
  className="p-2 text-charcoal/40 hover:text-green-600 hover:bg-green-50 rounded-full"
>
                  <Edit className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
