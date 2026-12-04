import React, { useEffect, useState } from 'react'
import { ArrowRight, Compass, LogOut, LockKeyhole, Ticket, UserRound } from 'lucide-react'
import { loginTraveler, registerTraveler } from './travelerAuth'
import { achievedSeals } from './regionalData'
import './survey.css'

const styles = ['Aconchego', 'Gastronomia', 'Natureza', 'Aventura', 'Cultura']

export default function AccountPage({ db, userId, username, onAuthenticated, onLogout, activity, checkins, savedCount = 0, savedContent, passportContent, onGoSurvey }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [travelStyle, setTravelStyle] = useState('')
  const [styleError, setStyleError] = useState('')
  useEffect(() => { if (!db || !userId) return; db.from('traveler_profiles').select('travel_style').eq('user_id', userId).maybeSingle().then(({ data }) => setTravelStyle(data?.travel_style || '')) }, [db, userId])
  const achievements = achievedSeals(checkins, activity, !!username)
  const earnedCount = Object.values(achievements).filter(Boolean).length + checkins.length

  async function submit(event) {
    event.preventDefault(); setError(''); setPending(true)
    try {
      if (!db) throw new Error('O login está indisponível neste momento.')
      const user = mode === 'register' ? await registerTraveler(db, name, password) : await loginTraveler(db, name, password)
      setPassword(''); onAuthenticated(user)
    } catch (cause) { setError(cause.message) }
    finally { setPending(false) }
  }

  async function chooseStyle(style) {
    if (!db || !userId) return
    const { error: saveError } = await db.from('traveler_profiles').update({ travel_style: style }).eq('user_id', userId)
    if (saveError) { setStyleError('Não foi possível salvar seu perfil. Tente novamente.'); return }
    setStyleError(''); setTravelStyle(style)
  }

  if (username) return <main className="account-page">
    <div className="account-header"><span className="survey-eyebrow"><UserRound size={16} /> SEU PERFIL</span><h1>Olá, {username}.</h1><p>Seu caderno de descobertas e conquistas no Turistaí.</p><button onClick={onLogout}><LogOut size={16} /> Sair</button></div>
    <section className="account-layout">
      <div className="account-panel"><h2>Seu jeito de viajar</h2><p>Escolha o interesse que mais combina com você. Isso ajuda a avaliar recomendações futuras.</p><div className="account-styles">{styles.map(style => <button key={style} className={travelStyle === style ? 'selected' : ''} onClick={() => chooseStyle(style)}>{style}</button>)}</div>{styleError && <small role="alert">{styleError}</small>}<small>Perfil salvo na sua conta.</small></div>
      <div className="account-panel account-stats"><Ticket size={28} /><strong>{earnedCount}</strong><span>{earnedCount === 1 ? 'selo conquistado' : 'selos conquistados'}</span><span>{savedCount === 1 ? '1 local salvo' : `${savedCount} locais salvos`}</span></div>
    </section>
    <section className="account-test"><Compass size={22} /><div><h2>{activity.feedback ? 'Sua avaliação do app' : 'Você já testou o app?'}</h2><p>{activity.feedback ? 'Consulte as respostas que você enviou.' : 'Conte o que funcionou e o que precisa melhorar.'}</p></div><button onClick={onGoSurvey}>{activity.feedback ? 'Ver minhas respostas' : 'Responder pesquisa'} <ArrowRight size={16} /></button></section>
    <section className="account-saved" id="profile-saved"><span className="survey-eyebrow">SEU CADERNO DE VIAGEM</span><h2>Locais salvos</h2><p>Seus lugares guardados para uma próxima viagem.</p>{savedContent}</section>
    <section className="account-passport" id="profile-passport" aria-label="Passaporte Turistaí">{passportContent}</section>
    <p className="account-note">O perfil e os selos ficam salvos no Supabase. Como o acesso usa apenas usuário e senha, a recuperação automática de senha ainda não está disponível.</p>
  </main>

  return <main className="account-page account-entry"><div className="account-intro"><span className="survey-eyebrow"><UserRound size={16} /> PERFIL DO VIAJANTE</span><h1>Sua viagem começa aqui.</h1><p>Crie um perfil simples para guardar suas conquistas enquanto testa o Turistaí.</p><div><Ticket size={23} /><span>Explore lugares, eventos e roteiros para ganhar selos de descoberta.</span></div></div><section className="account-form"><div className="account-switch"><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError('') }}>Entrar</button><button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError('') }}>Criar perfil</button></div><form onSubmit={submit}><h2>{mode === 'register' ? 'Crie seu perfil' : 'Bem-vindo de volta'}</h2><label>Nome de usuário<input required autoComplete="username" minLength={3} maxLength={20} value={name} onChange={event => setName(event.target.value)} placeholder="ex.: lucas_serra" /></label><label>Senha<input required type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={event => setPassword(event.target.value)} placeholder="Pelo menos 8 caracteres" /></label>{error && <p className="account-error" role="alert">{error}</p>}<button className="account-submit" disabled={pending}><LockKeyhole size={17} /> {pending ? 'Aguarde...' : mode === 'register' ? 'Criar perfil' : 'Entrar'} <ArrowRight size={17} /></button><small>Seu perfil ficará salvo no Supabase. Use uma senha exclusiva para o teste; a recuperação automática ainda não está disponível.</small></form></section></main>
}
