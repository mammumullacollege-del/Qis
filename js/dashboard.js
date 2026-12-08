import { supabase } from './supabase.js'

let currentMember = null
let currentPayments = []
let rates = { varisankhya: 0, ramadan: 200, food: 500 }
const ADMIN_WA = '919048020243'  // ← അഡ്മിൻ നമ്പർ
const UPI_ID = 'yourupi@okaxis'  // ← നിങ്ങളുടെ UPI ID

async function init() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) { window.location.href = 'index.html'; return }

  const { data: m } = await supabase.from('members').select('*').eq('id', user.id).single()
  if (!m) { window.location.href = 'index.html'; return }

  currentMember = m
  rates = { varisankhya: m.varisankhya, ramadan: m.ramadan_collection, food: m.food_expense }

  document.getElementById('memberName').textContent = `${m.name} (${m.uid}) — ${m.house_name || ''}`
  document.getElementById('varisankhyaRate').textContent = `₹${m.varisankhya} / മാസം`

  await loadPayments()
  setupForm()
}

async function loadPayments() {
  const { data } = await supabase.from('payments').select('*')
    .eq('member_id', currentMember.id).order('period', { ascending: false })
  currentPayments = data || []
  render()
}

function render() {
  let total = 0, v = 0, r = 0, f = 0
  currentPayments.forEach(p => {
    const due = Math.max(0, p.amount_due - p.amount_paid)
    total += due
    if (p.fund_type === 'varisankhya') v += due
    else if (p.fund_type === 'ramadan') r += due
    else if (p.fund_type === 'food') f += due
  })
  total += currentMember.opening_balance || 0

  document.getElementById('totalDue').textContent = `₹${total.toLocaleString('en-IN')}`
  document.getElementById('totalBottom').textContent = `₹${total.toLocaleString('en-IN')}`
  document.getElementById('varisankhyaDue').textContent = `₹${v}`
  document.getElementById('ramadanDue').textContent = `₹${r}`
  document.getElementById('foodDue').textContent = `₹${f}`

  renderTable()
  renderQR(total)
}

function renderTable() {
  const c = document.getElementById('fundTableContainer')
  if (!currentPayments.length) {
    c.innerHTML = '<p style="color:var(--text-muted);font-size:.85rem;">പേയ്മെന്റ് വിവരങ്ങൾ ലഭ്യമല്ല</p>'
    return
  }
  const names = { varisankhya: 'വരിസംഖ്യ', ramadan: 'റമദാൻ', food: 'ഫുഡ്' }
  let html = '<div class="admin-table-wrapper"><table class="admin-table"><thead><tr>'
  html += '<th>ഫണ്ട്</th><th>പിരീഡ്</th><th>അടയ്ക്കേണ്ടത്</th><th>അടച്ചത്</th><th>സ്റ്റാറ്റസ്</th>'
  html += '</tr></thead><tbody>'
  currentPayments.forEach(p => {
    const s = p.status === 'paid' ? '✅ Paid' : p.status === 'partial' ? '⏳ Partial' : '❌ Pending'
    html += `<tr><td>${names[p.fund_type]}</td><td>${p.period.slice(0, 7)}</td>`
    html += `<td>₹${p.amount_due}</td><td>₹${p.amount_paid}</td><td>${s}</td></tr>`
  })
  html += '</tbody></table></div>'
  c.innerHTML = html
}

function renderQR(amount) {
  const link = `upi://pay?pa=${UPI_ID}&pn=FinancialManager&am=${amount}&cu=INR&tn=Payment`
  document.getElementById('qrContainer').innerHTML =
    `<img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(link)}" alt="QR" width="180" height="180">`
  document.getElementById('whatsappAdminLink').href =
    `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(`ഞാൻ ₹${amount} അടച്ചു. സ്ക്രീൻഷോട്ട് അയയ്ക്കുന്നു.`)}`
}

function setupForm() {
  document.getElementById('payPeriod').value = new Date().toISOString().slice(0, 7)

  document.getElementById('submitPaymentForm').addEventListener('submit', async (e) => {
    e.preventDefault()
    const st = document.getElementById('submitStatus')
    const fund = document.getElementById('payFundType').value
    const period = document.getElementById('payPeriod').value + '-01'
    const amount = parseFloat(document.getElementById('payAmount').value)
    const txn = document.getElementById('payTxnRef').value.trim()

    const ex = currentPayments.find(p =>
      p.fund_type === fund && p.period.slice(0, 7) === period.slice(0, 7))

    let error
    if (ex) {
      const newPaid = Math.min(ex.amount_paid + amount, ex.amount_due)
      const res = await supabase.from('payments').update({
        amount_paid: newPaid,
        status: newPaid >= ex.amount_due ? 'paid' : 'partial',
        payment_date: new Date().toISOString(), txn_ref: txn
      }).eq('id', ex.id)
      error = res.error
    } else {
      const rate = fund === 'varisankhya' ? rates.varisankhya
        : fund === 'ramadan' ? rates.ramadan : rates.food
      const res = await supabase.from('payments').insert({
        member_id: currentMember.id, fund_type: fund, period,
        amount_due: Math.max(amount, rate), amount_paid: amount,
        status: amount >= rate ? 'paid' : 'partial',
        payment_date: new Date().toISOString(), txn_ref: txn
      })
      error = res.error
    }

    if (error) { st.textContent = 'എറർ: ' + error.message; return }
    st.textContent = '✅ സബ്മിറ്റ് ചെയ്തു. അഡ്മിൻ കൺഫേം ചെയ്യും.'
    e.target.reset()
    document.getElementById('payPeriod').value = new Date().toISOString().slice(0, 7)
    await loadPayments()
  })

  document.getElementById('checkBalanceWA').href =
    `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(`എന്റെ UID ${currentMember.uid}, ബാലൻസ് അറിയണം`)}`

  document.getElementById('advancePayBtn').onclick = () => {
    const d = new Date(); d.setMonth(d.getMonth() + 1)
    document.getElementById('payPeriod').value = d.toISOString().slice(0, 7)
    document.getElementById('submitPaymentForm').scrollIntoView({ behavior: 'smooth' })
  }
  document.getElementById('payAllBtn').onclick = () =>
    document.getElementById('qrContainer').scrollIntoView({ behavior: 'smooth' })

  document.getElementById('downloadReceiptBtn').onclick = async () => {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2/+esm')
    const doc = new jsPDF()
    const paid = currentPayments.reduce((s, p) => s + p.amount_paid, 0)
    doc.setFontSize(18); doc.text('Payment Receipt', 20, 30)
    doc.setFontSize(10)
    doc.text(`Name: ${currentMember.name}`, 20, 50)
    doc.text(`UID: ${currentMember.uid}`, 20, 60)
    doc.text(`House: ${currentMember.house_name || '-'}`, 20, 70)
    doc.text(`Mobile: ${currentMember.mobile}`, 20, 80)
    doc.text(`Total Paid: Rs. ${paid}`, 20, 100)
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 110)
    doc.save(`receipt_${currentMember.uid}.pdf`)
  }

  const logout = async () => {
    await supabase.auth.signOut(); window.location.href = 'index.html'
  }
  document.getElementById('logoutBtn').onclick = logout
  document.getElementById('mobileLogout').onclick = (e) => { e.preventDefault(); logout() }
}

init()
