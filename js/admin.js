import { supabase, SUPABASE_URL } from './supabase.js'

let allMembers = []
let allPayments = []

async function init() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) { window.location.href = 'index.html'; return }

  const { data: m } = await supabase.from('members')
    .select('is_admin').eq('id', user.id).single()
  if (!m?.is_admin) { window.location.href = 'dashboard.html'; return }

  await loadAll()
  setup()
}

async function loadAll() {
  const [memRes, payRes] = await Promise.all([
    supabase.from('members').select('*').order('uid'),
    supabase.from('payments').select('*')
  ])
  allMembers = memRes.data || []
  allPayments = payRes.data || []
  renderStats()
  renderMembers()
  loadPending()
}

function calcBal(id) {
  const m = allMembers.find(x => x.id === id)
  let b = m?.opening_balance || 0
  allPayments.filter(p => p.member_id === id).forEach(p => {
    b += (p.amount_due - p.amount_paid)
  })
  return b
}

function renderStats() {
  document.getElementById('totalMembers').textContent = allMembers.length
  const coll = allPayments.reduce((s, p) => s + p.amount_paid, 0)
  document.getElementById('totalCollection').textContent = `₹${coll.toLocaleString('en-IN')}`
  const withBal = allMembers.filter(m => calcBal(m.id) > 0).length
  document.getElementById('membersWithBalance').textContent = withBal
}

function renderMembers() {
  const tb = document.getElementById('membersBody')
  if (!allMembers.length) {
    tb.innerHTML = '<tr><td colspan="8" class="text-center">മെമ്പർമാരില്ല</td></tr>'
    return
  }
  tb.innerHTML = allMembers.map(m => `
    <tr>
      <td><strong>${m.uid}</strong></td>
      <td>${m.name}</td>
      <td>${m.house_name || '-'}</td>
      <td><span class="badge">${m.group_code}</span></td>
      <td>${m.mobile}</td>
      <td>₹${m.varisankhya}</td>
      <td>₹${Math.max(0, calcBal(m.id)).toFixed(0)}</td>
      <td>
        <button class="btn btn-sm btn-outline edit-member" data-id="${m.id}">എഡിറ്റ്</button>
      </td>
    </tr>`).join('')

  tb.querySelectorAll('.edit-member').forEach(b => {
    b.onclick = () => editMember(b.dataset.id)
  })
}

async function editMember(id) {
  const m = allMembers.find(x => x.id === id)
  if (!m) return
  const nr = prompt(`വരിസംഖ്യ (നിലവിൽ ₹${m.varisankhya}):`, m.varisankhya)
  if (nr === null) return
  const eff = prompt('ഏത് മാസം മുതൽ ബാധകം? (YYYY-MM-01):',
    new Date().toISOString().slice(0, 7) + '-01')
  if (!eff) return

  const { error } = await supabase.rpc('update_varisankhya', {
    p_member_id: id, p_new_rate: parseFloat(nr), p_effective_from: eff
  })
  if (error) { alert(error.message); return }
  alert('അപ്ഡേറ്റ് ചെയ്തു')
  await loadAll()
}

async function loadPending() {
  const { data } = await supabase.from('payments')
    .select('*, members(name, uid)')
    .gt('amount_paid', 0).neq('status', 'paid')
    .order('payment_date', { ascending: false }).limit(50)

  const tb = document.getElementById('pendingPaymentsBody')
  if (!data?.length) {
    tb.innerHTML = '<tr><td colspan="6" class="text-center">കൺഫേം ചെയ്യാനുള്ളതില്ല</td></tr>'
    return
  }
  const names = { varisankhya: 'വരിസംഖ്യ', ramadan: 'റമദാൻ', food: 'ഫുഡ്' }
  tb.innerHTML = data.map(p => `
    <tr>
      <td>${p.members?.name || '-'} (${p.members?.uid || '-'})</td>
      <td>${names[p.fund_type]}</td>
      <td>${p.period.slice(0, 7)}</td>
      <td>₹${p.amount_paid} / ₹${p.amount_due}</td>
      <td>${p.txn_ref || '-'}</td>
      <td><button class="btn btn-sm btn-success confirm-pay" data-id="${p.id}">കൺഫേം</button></td>
    </tr>`).join('')

  tb.querySelectorAll('.confirm-pay').forEach(b => {
    b.onclick = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from('payments').update({
        status: 'paid', confirmed_by: user.id
      }).eq('id', b.dataset.id)
      if (error) { alert(error.message); return }
      await loadAll()
    }
  })
}

function setup() {
  document.getElementById('adminLogout').onclick = async () => {
    await supabase.auth.signOut(); window.location.href = 'index.html'
  }

  document.getElementById('addMemberBtn').onclick = async () => {
    const name = prompt('പേര്:'); if (!name) return
    const house = prompt('വീട്ടുപേര്:') || ''
    const mobile = prompt('മൊബൈൽ (10 അക്കം):')
    if (!/^[0-9]{10}$/.test(mobile)) { alert('ശരിയായ നമ്പർ നൽകുക'); return }
    const group = prompt('ഗ്രൂപ്പ് (A-H):')?.toUpperCase()
    if (!'ABCDEFGH'.includes(group)) { alert('A-H മാത്രം'); return }
    const vs = parseFloat(prompt('വരിസംഖ്യ:', '100') || '0')
    const jp = prompt('ചേരുന്ന മാസം (YYYY-MM-01):',
      new Date().toISOString().slice(0, 7) + '-01')
    if (!jp) return

    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch(`${SUPABASE_URL}/functions/v1/create-member`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name, house_name: house, mobile, group_code: group,
        varisankhya: vs, join_period: jp
      })
    })
    const r = await res.json()
    if (r.error) { alert('എറർ: ' + r.error); return }
    alert(`മെമ്പർ ചേർത്തു. UID: ${r.uid}, പാസ്‌വേഡ്: ${mobile}`)
    await loadAll()
  }

  document.getElementById('sendRemindersBtn').onclick = async () => {
    const today = new Date().getDate()
    const group = 'ABCDEFGH'[Math.min(today - 1, 7)]
    const gm = allMembers.filter(m => m.group_code === group && calcBal(m.id) > 0)
    const st = document.getElementById('reminderStatus')

    if (!gm.length) { st.textContent = `ഗ്രൂപ്പ് ${group}: ബാലൻസ് ഉള്ളവരില്ല`; return }

    const first = gm[0]
    const bal = calcBal(first.id)
    const msg = `അസ്സലാമു അലൈക്കും ${first.name}, നിങ്ങളുടെ ബാലൻസ് ₹${bal.toFixed(0)} അടയ്ക്കാൻ ഓർമ്മിപ്പിക്കുന്നു.`

    window.open(`https://wa.me/91${first.mobile}?text=${encodeURIComponent(msg)}`, '_blank')

    await supabase.from('notifications').insert(gm.map(x => ({
      member_id: x.id, sent_on: new Date().toISOString().split('T')[0], message: msg
    })))

    st.textContent = `ഗ്രൂപ്പ് ${group}: ${gm.length} മെമ്പർമാർ. ആദ്യത്തെ WhatsApp തുറന്നു.`
  }
}

init()
