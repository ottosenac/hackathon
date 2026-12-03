const normalized = value => String(value || '').trim().toLowerCase()
const emailFor = username => `${username}@users.turistai.invalid`

export async function registerTraveler(db, rawUsername, password) {
  const username = normalized(rawUsername)
  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error('Use 3 a 20 letras, números ou _ no nome de usuário.')
  if (password.length < 8 || password.length > 128) throw new Error('Use uma senha de 8 a 128 caracteres.')
  const { data, error } = await db.functions.invoke('register-username', { body: { username, password } })
  if (error) {
    const response = error.context
    const detail = response?.json ? await response.json().catch(() => null) : null
    throw new Error(detail?.error || data?.error || 'Não foi possível criar o perfil.')
  }
  return loginTraveler(db, username, password)
}

export async function loginTraveler(db, rawUsername, password) {
  const username = normalized(rawUsername)
  const { data, error } = await db.auth.signInWithPassword({ email: emailFor(username), password })
  if (error || !data.user) throw new Error('Usuário ou senha incorretos.')
  return { id: data.user.id, username }
}

export async function currentTraveler(db) {
  const { data, error } = await db.auth.getUser()
  if (error || !data.user) return null
  const { data: profile } = await db.from('traveler_profiles').select('username').eq('user_id', data.user.id).maybeSingle()
  return { id: data.user.id, username: profile?.username || data.user.user_metadata?.username || data.user.email?.split('@')[0] }
}
