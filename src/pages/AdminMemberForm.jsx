import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

export default function AdminMemberForm() {
  const { id } = useParams(); // Edit ചെയ്യാനാണെങ്കിൽ ID ഉണ്ടാകും
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    house_name: '',
    mobile: '',
    old_balance: 0
  });

  // (ഇവിടെ എഡിറ്റിന് വേണ്ടി ഡാറ്റ ലോഡ് ചെയ്യാനുള്ള കോഡ് പിന്നീട് ചേർക്കാം)

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEdit) {
        // Update Member
        await supabase.from('members').update({
          name: formData.name,
          house_name: formData.house_name,
          mobile: formData.mobile,
        }).eq('id', id);
      } else {
        // Insert New Member (Using our custom SQL function)
        const { error } = await supabase.rpc('import_member', {
          p_code: formData.code,
          p_name: formData.name,
          p_house_name: formData.house_name,
          p_mobile: formData.mobile,
          p_old_balance: Number(formData.old_balance)
        });

        if (error) throw error;
      }
      
      alert('വിജയകരമായി സേവ് ചെയ്തു ✅');
      navigate('/admin');
    } catch (err) {
      console.error(err);
      alert('എറർ വന്നു: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream pb-10">
      {/* HEADER */}
      <div className="bg-green-800 text-white p-5 flex items-center gap-4 sticky top-0 z-10">
        <button onClick={() => navigate('/admin')} className="p-1">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">
          {isEdit ? 'മെമ്പർ എഡിറ്റ് ചെയ്യുക' : 'പുതിയ മെമ്പർ ചേർക്കുക'}
        </h1>
      </div>

      <div className="p-5 max-w-md mx-auto">
        <form onSubmit={handleSave} className="space-y-4 bg-white p-5 rounded-2xl shadow-card">
          
          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">കോഡ് (User ID) *</label>
              <input
                required
                type="text"
                placeholder="A101"
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">പേര് *</label>
            <input
              required
              type="text"
              placeholder="മുഹമ്മദ് അലി"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">വീട്ടുപേര്</label>
            <input
              type="text"
              placeholder="മുഹമ്മദ് അലി"
              value={formData.house_name}
              onChange={(e) => setFormData({...formData, house_name: e.target.value})}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">മൊബൈൽ നമ്പർ (Password ആയി ഉപയോഗിക്കും)</label>
            <input
              type="text"
              placeholder="9876543210"
              value={formData.mobile}
              onChange={(e) => setFormData({...formData, mobile: e.target.value})}
              className="input-field"
            />
          </div>

          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">മുൻവർഷ കുടിശ്ശിക (₹)</label>
              <input
                type="number"
                value={formData.old_balance}
                onChange={(e) => setFormData({...formData, old_balance: e.target.value})}
                className="input-field"
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary mt-6 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {loading ? 'സേവ് ചെയ്യുന്നു...' : 'സേവ് ചെയ്യുക'}
          </button>

        </form>
      </div>
    </div>
  );
}
