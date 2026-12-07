import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Home, UtensilsCrossed, Moon, LogOut, Wallet,
  ChevronRight, Loader2, IndianRupee, CheckCircle2
} from 'lucide-react';

const TABS = [
  { id: 'madrasa', label: 'മദ്രസ', icon: Home,    color: 'green' },
  { id: 'food',    label: 'ഭക്ഷണം', icon: UtensilsCrossed, color: 'amber' },
  { id: 'ramadan', label: 'റമദാൻ', icon: Moon,    color: 'purple' },
];

export default function MemberDashboard() {
  const [member, setMember] = useState(null);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('madrasa');
  const [payModal, setPayModal] = useState(null);
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        // യൂസർ ലോഗിൻ ചെയ്തിട്ടില്ലെങ്കിൽ ഒന്നും ചെയ്യേണ്ട
        if (!user) {
          setLoading(false);
          return;
        }

        const { data: m, error: memberError } = await supabase
          .from('members').select('*').eq('auth_uid', user.id).single();
        
        // മെമ്പർ വിവരങ്ങൾ ലഭിച്ചില്ലെങ്കിൽ (അല്ലെങ്കിൽ RLS തടഞ്ഞാൽ) ക്രാഷ് ആകാതിരിക്കാൻ
        if (memberError || !m) {
          console.error("Member data error:", memberError);
          setLoading(false);
          return;
        }

        const { data: c } = await supabase
          .from('collections').select('*').eq('member_id', m.id)
          .order('period', { ascending: false });
          
        const { data: s } = await supabase
          .from('settings').select('value').eq('key', 'upi_id').single();

        setMember(m);
        setCollections(c || []);
        setUpiId(s?.value || '');
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const calc = (type) => {
    const items = collections.filter((c) => c.type === type);
    const due = items.reduce((s, i) => s + Number(i.amount_due), 0);
    const paid = items.reduce((s, i) => s + Number(i.amount_paid), 0);
    return { due, paid, balance: due - paid };
  };

  const oldBal = calc('old').balance;
  const grandBalance =
    oldBal + calc('madrasa').balance + calc('food').balance + calc('ramadan').balance;

  const openPay = (type) => {
    const items = collections.filter((c) => c.type === type && c.amount_due > c.amount_paid);
    if (items.length === 0) return alert('ഈ വിഭാഗത്തിൽ കുടിശ്ശികയില്ല ✅');
    setPayModal({ type, item: items[0], max: items[0].amount_due - items[0].amount_paid });
  };

  const handlePay = async (amount) => {
    const { item } = payModal;
    if (!upiId) return alert('UPI ID ഇപ്പോൾ സെറ്റ് ചെയ്തിട്ടില്ല. അഡ്മിനെ ബന്ധപ്പെടുക.');
    const upiLink = `upi://pay?pa=${upiId}&pn=Kuwwathul Islam&am=${amount}&cu=INR&tn=${member.code}-${item.period}`;
    window.location.href = upiLink;

    // Record pending payment (admin confirms later)
    await supabase.from('payments').insert({
      member_id: member.id,
      collection_id: item.id,
      amount,
      method: 'upi',
      status: 'pending',
    });
    setTimeout(() => {
      setPayModal(null);
      alert('പേയ്‌മെന്റ് ചെയ്ത ശേഷം അഡ്മിൻ confirm ചെയ്യും. നന്ദി!');
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-cream">
        <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  // മെമ്പർ വിവരങ്ങൾ ലഭിച്ചില്ലെങ്കിൽ കാണിക്കേണ്ട സ്ക്രീൻ
  if (!member) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-cream p-5 text-center">
        <p className="text-red-500 mb-4">മെമ്പർ വിവരങ്ങൾ കണ്ടെത്താൻ സാധിച്ചില്ല.</p>
        <button onClick={() => supabase.auth.signOut()} className="btn-primary w-auto px-6">
          ലോഗിൻ പേജിലേക്ക് പോകുക
        </button>
      </div>
    );
  }

  const activeTab = TABS.find((t) => t.id === tab);
  const activeCalc = calc(tab);
  const activeItems = collections.filter((c) => c.type === tab);

  return (
    <div className="min-h-[100dvh] bg-cream pb-24">
      {/* ===== HEADER ===== */}
      <div className="bg-gradient-to-br from-green-800 to-green-600 bg-pattern
                      rounded-b-[2rem] px-5 pt-12 pb-20 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-gold-500/10" />
        <div className="absolute -left-8 bottom-4 w-32 h-32 rounded-full bg-white/5" />

        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-gold-200 text-xs font-medium">അസ്സലാമു അലൈക്കും</p>
            <h1 className="text-2xl font-bold text-white mt-1">{member.name}</h1>
            <p className="text-white/60 text-sm mt-0.5 font-mono">{member.code}</p>
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            className="p-2.5 rounded-full bg-white/10 backdrop-blur
                       active:bg-white/20 transition-colors"
          >
            <LogOut className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* ===== TOTAL BALANCE CARD ===== */}
      <div className="-mt-14 mx-5 relative z-10">
        <div className="bg-gradient-to-br from-gold-500 to-gold-400 
                        rounded-2xl p-5 shadow-gold
                        border border-gold-600/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-900/70 text-xs font-semibold uppercase tracking-wide">
                ആകെ കുടിശ്ശിക
              </p>
              <p className="text-3xl font-bold text-green-900 mt-1">
                ₹{grandBalance.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="w-14 h-14 rounded-full bg-green-900/10 
                            flex items-center justify-center">
              <Wallet className="w-7 h-7 text-green-900" />
            </div>
          </div>
          {oldBal > 0 && (
            <div className="mt-3 pt-3 border-t border-green-900/20 text-sm text-green-900/80">
              മുൻവർഷ കുടിശ്ശിക: ₹{oldBal.toLocaleString('en-IN')}
            </div>
          )}
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div className="mt-5 mx-5">
        <div className="bg-white rounded-2xl p-1.5 shadow-card flex gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 min-h-[56px] rounded-xl flex flex-col items-center justify-center gap-1
                  transition-all font-medium text-xs
                  ${active
                    ? 'bg-gradient-to-br from-green-600 to-green-800 text-white shadow-md'
                    : 'text-charcoal/60 active:bg-green-50'}`}
              >
                <Icon className="w-5 h-5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== TAB CONTENT ===== */}
      <div className="mt-5 mx-5 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card !p-4">
            <p className="text-xs text-charcoal/60">ആകെ നൽകേണ്ടത്</p>
            <p className="text-xl font-bold text-green-800 mt-1">
              ₹{activeCalc.due.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="card !p-4">
            <p className="text-xs text-charcoal/60">അടച്ചത്</p>
            <p className="text-xl font-bold text-green-600 mt-1">
              ₹{activeCalc.paid.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Balance banner */}
        {activeCalc.balance > 0 ? (
          <div className="card border-2 border-red-100 !p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-charcoal/60">ബാക്കി</p>
              <p className="text-2xl font-bold text-red-600">
                ₹{activeCalc.balance.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              onClick={() => openPay(tab)}
              className="btn-gold !w-auto px-5 !min-h-[44px] flex items-center gap-1.5"
            >
              <IndianRupee className="w-4 h-4" /> അടയ്ക്കുക
            </button>
          </div>
        ) : (
          <div className="card !p-4 flex items-center gap-3 border-2 border-green-100">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
            <div>
              <p className="font-semibold text-green-800">കുടിശ്ശികയില്ല</p>
              <p className="text-xs text-charcoal/60">ജസാക്കല്ലാഹു ഖൈർ 🌟</p>
            </div>
          </div>
        )}

        {/* Period-wise list */}
        <div>
          <h3 className="text-sm font-semibold text-charcoal/70 mb-2 px-1">
            {activeTab.label} വിവരങ്ങൾ
          </h3>
          <div className="space-y-2">
            {activeItems.length === 0 && (
              <div className="card text-center text-sm text-charcoal/50 py-8">
                വിവരങ്ങൾ ലഭ്യമല്ല
              </div>
            )}
            {activeItems.map((item) => {
              const bal = Number(item.amount_due) - Number(item.amount_paid);
              return (
                <div key={item.id} className="card !p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-charcoal text-sm">
                      {formatPeriod(item.period)}
                    </p>
                    <p className="text-xs text-charcoal/50 mt-0.5">
                      അടച്ചത്: ₹{Number(item.amount_paid).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${bal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {bal > 0 ? `₹${bal.toLocaleString('en-IN')}` : '✓ അടച്ചു'}
                    </p>
                    {bal > 0 && (
                      <button
                        onClick={() => openPay(tab)}
                        className="text-xs text-green-700 font-medium mt-1 flex items-center gap-0.5 ml-auto"
                      >
                        അടയ്ക്കുക <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== PAY MODAL ===== */}
      {payModal && (
        <PayModal
          onClose={() => setPayModal(null)}
          onPay={handlePay}
          data={payModal}
        />
      )}
    </div>
  );
}

function PayModal({ data, onClose, onPay }) {
  const [amount, setAmount] = useState(data.max);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
         onClick={onClose}>
      <div className="bg-cream w-full max-w-md rounded-t-[2rem] sm:rounded-2xl p-6 pb-8"
           onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-1.5 bg-charcoal/20 rounded-full mx-auto mb-5 sm:hidden" />
        <h3 className="text-lg font-bold text-green-800 mb-1">പേയ്‌മെന്റ്</h3>
        <p className="text-sm text-charcoal/60 mb-5">
          {formatPeriod(data.item.period)} — {data.item.amount_due - data.item.amount_paid} ബാക്കി
        </p>
        <label className="block text-sm font-medium text-green-800 mb-2">
          തുക (₹)
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Math.min(data.max, Math.max(1, Number(e.target.value))))}
          className="input-field !text-2xl !font-bold mb-4"
          min="1"
          max={data.max}
        />
        <button onClick={() => onPay(amount)} className="btn-gold mb-3">
          Google Pay-ൽ അടയ്ക്കുക
        </button>
        <button onClick={onClose} className="w-full py-3 text-sm text-charcoal/60 font-medium">
          റദ്ദാക്കുക
        </button>
      </div>
    </div>
  );
}

function formatPeriod(p) {
  if (p === 'opening') return 'മുൻവർഷ കുടിശ്ശിക';
  const months = ['ജനുവരി','ഫെബ്രുവരി','മാർച്ച്','ഏപ്രിൽ','മേയ്','ജൂൺ',
                  'ജൂലൈ','ഓഗസ്റ്റ്','സെപ്റ്റംബർ','ഒക്ടോബർ','നവംബർ','ഡിസംബർ'];
  if (p.includes('-H1')) return `${p.split('-')[0]} (ജനു–ജൂൺ)`;
  if (p.includes('-H2')) return `${p.split('-')[0]} (ജൂലൈ–ഡിസം)`;
  if (p.match(/^\d{4}-\d{2}$/)) {
    const [y, m] = p.split('-');
    return `${months[Number(m) - 1]} ${y}`;
  }
  return p;
}
