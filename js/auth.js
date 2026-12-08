import { supabase } from './supabase.js'

const form = document.getElementById('loginForm')
const errEl = document.getElementById('loginError')

form?.addEventListener('submit', async (e) => {
  e.preventDefault()
  errEl.textContent = ''
  const mobile = document.getElementById('loginMobile').value.trim()
  const password = document.getElementById('loginPassword').value

  if (!/^[0-9]{10}$/.test(mobile)) {
    errEl.textContent = '10 അക്ക മൊബൈൽ നമ്പർ നൽകുക'; return
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: `${mobile}@member.local`, password
  })
  if (error) { errEl.textContent = 'ലോഗിൻ പരാജയപ്പെട്ടു'; return }

  const { data: m } = await supabase.from('members')
    .select('is_admin').eq('id', data.user.id).single()

  window.location.href = m?.is_admin ? 'admin.html' : 'dashboard.html'
})

supabase.auth.getSession().then(async ({ data: { session } }) => {
  if (!session) return
  const { data } = await supabase.from('members')
    .select('is_admin').eq('id', session.user.id).single()
  if (data) window.location.href = data.is_admin ? 'admin.html' : 'dashboard.html'
})
