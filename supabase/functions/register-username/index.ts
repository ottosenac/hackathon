import { createClient } from 'npm:@supabase/supabase-js@2.57.4'

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, x-visitor-key, apikey, content-type',
  'Content-Type': 'application/json',
}
const respond = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers })

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') return respond({ error: 'Método não permitido.' }, 405)

  let username = ''
  let password = ''
  try {
    const body = await request.json()
    username = String(body.username || '').trim().toLowerCase()
    password = String(body.password || '')
  } catch { return respond({ error: 'Dados inválidos.' }, 400) }
  if (!/^[a-z0-9_]{3,20}$/.test(username) || password.length < 8 || password.length > 128) return respond({ error: 'Use um usuário válido e senha de 8 a 128 caracteres.' }, 400)

  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return respond({ error: 'Cadastro indisponível.' }, 503)
  const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
  const email = `${username}@users.turistai.invalid`
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { username } })
  if (error) return respond({ error: /already|registered|exists/i.test(error.message) ? 'Este nome de usuário já existe.' : 'Não foi possível criar o perfil.' }, /already|registered|exists/i.test(error.message) ? 409 : 500)
  if (!data.user) return respond({ error: 'Não foi possível criar o perfil.' }, 500)

  const { error: profileError } = await admin.from('traveler_profiles').insert({ user_id: data.user.id, username })
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id)
    return respond({ error: profileError.code === '23505' ? 'Este nome de usuário já existe.' : 'Não foi possível criar o perfil.' }, profileError.code === '23505' ? 409 : 500)
  }
  return respond({ username }, 201)
})
