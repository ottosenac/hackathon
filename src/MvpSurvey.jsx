import React, { useEffect, useState } from 'react'
import { ArrowRight, Check, ClipboardList } from 'lucide-react'
import './survey.css'

const questions = [
  { key: 'profile', type: 'single', options: ['family', 'couple', 'friends', 'solo', 'other'] },
  { key: 'sources', type: 'multi', options: ['maps', 'social', 'friends_source', 'city_site', 'ai', 'other'] },
  { key: 'purpose', type: 'single', options: ['immediately', 'partly', 'no'] },
  { key: 'login', type: 'single', options: ['easy', 'hard', 'unable', 'not_tested'] },
  { key: 'tested', type: 'multi', options: ['events', 'cities', 'businesses', 'map', 'route', 'passport', 'none'] },
  { key: 'navigation', type: 'single', options: ['easy', 'some_difficulty', 'needed_help', 'unable'] },
  { key: 'found', type: 'single', options: ['yes', 'partly', 'no'] },
  { key: 'issues', type: 'single', options: ['no', 'yes'] },
  { key: 'information', type: 'single', options: ['sufficient', 'partly', 'insufficient'] },
  { key: 'useful', type: 'single', options: ['agenda', 'cities', 'businesses', 'map', 'route', 'passport', 'other'] },
  { key: 'advantage', type: 'single', options: ['many', 'some', 'no_difference', 'alternatives'] },
  { key: 'reuse', type: 'single', options: ['certainly', 'probably', 'maybe', 'no'] },
  { key: 'rating', type: 'rating' },
  { key: 'improvement', type: 'text', optional: true },
]

const text = {
  pt: {
    eyebrow: 'TESTE DO MVP', title: 'Ajude a melhorar o Turistaí', intro: 'Antes de responder, explore um evento, um local ou negócio, tente usar o mapa e crie seu perfil. São 14 perguntas rápidas, sem pedir seu nome.', progress: 'perguntas respondidas', optional: 'opcional', otherPrompt: 'Qual?', issuePrompt: 'Onde você ficou perdido ou o que não funcionou?', missingPrompt: 'O que faltou? Por exemplo: horário, preço, acesso ou contato.', changePrompt: 'Se pudesse mudar apenas uma coisa, o que seria?', missing: 'Responda às perguntas obrigatórias e detalhe as opções “Outro” ou “Sim”.', error: 'Não foi possível salvar. Confira sua conexão e tente novamente.', sending: 'Enviando...', send: 'Enviar avaliação', privacy: 'A resposta fica vinculada ao seu perfil de teste no Supabase para análise do Serra InsightHub. Não pedimos nome, telefone ou e-mail.', success: 'Obrigado por testar!', saved: 'Sua resposta foi registrada. Ela ajudará a equipe a melhorar o Turistaí.', explore: 'Continuar explorando',
    q: ['1. Com quem você costuma fazer viagens curtas ou passeios?', '2. Onde costuma buscar informações para planejar esses passeios?', '3. Ao entrar no Turistaí, você entendeu a finalidade da plataforma?', '4. Como foi criar o perfil ou entrar com usuário e senha?', '5. O que você conseguiu testar no app?', '6. Você conseguiu navegar sem precisar de ajuda?', '7. Encontrou as informações que procurava?', '8. Alguma função falhou ou você ficou sem saber como continuar?', '9. As informações sobre os locais ajudaram na escolha do passeio?', '10. Qual recurso foi mais útil?', '11. Comparado à sua pesquisa habitual, o Turistaí trouxe vantagem?', '12. Você usaria o Turistaí numa próxima viagem?', '13. De 0 a 10, que nota daria à experiência?', '14. O que deveríamos melhorar primeiro?'],
    hints: ['', 'Selecione todas as opções que usa.', '', '', 'Selecione tudo o que tentou.', '', '', '', 'Se faltou algo, conte abaixo.', '', '', '', '0 = muito ruim; 10 = excelente.', 'Resposta aberta.'],
    labels: { family: 'Família', couple: 'Casal', friends: 'Amigos', solo: 'Sozinho(a)', other: 'Outro', maps: 'Google / Maps', social: 'Instagram ou outras redes', friends_source: 'Amigos e família', city_site: 'Sites de turismo ou prefeituras', ai: 'Ferramentas de IA', immediately: 'Sim, imediatamente', partly: 'Parcialmente', no: 'Não', easy: 'Sim, facilmente', hard: 'Consegui, mas foi difícil', unable: 'Não consegui', not_tested: 'Não testei', events: 'Agenda de eventos', cities: 'Perfis dos municípios', businesses: 'Estabelecimentos', map: 'Mapa', route: 'Roteiro', passport: 'Passaporte e selos', none: 'Não consegui testar', some_difficulty: 'Sim, com algumas dificuldades', needed_help: 'Precisei de ajuda', yes: 'Sim', sufficient: 'Sim, foram suficientes', insufficient: 'Não foram suficientes', agenda: 'Agenda regional', many: 'Muitas vantagens', some: 'Algumas vantagens', no_difference: 'Não percebi diferença', alternatives: 'Prefiro outras ferramentas', certainly: 'Com certeza', probably: 'Provavelmente', maybe: 'Talvez' },
  },
  en: {
    eyebrow: 'MVP TEST', title: 'Help improve Turistaí', intro: 'Before answering, explore an event, place or business, try the map, and create your profile. There are 14 short questions; no name is required.', progress: 'questions answered', optional: 'optional', otherPrompt: 'Which one?', issuePrompt: 'Where did you get stuck or what did not work?', missingPrompt: 'What was missing? For example: hours, price, access or contact.', changePrompt: 'If you could change one thing, what would it be?', missing: 'Answer the required questions and explain “Other” or “Yes” where selected.', error: 'Could not save. Check your connection and try again.', sending: 'Sending...', send: 'Send feedback', privacy: 'Your response is linked to your test profile in Supabase for Serra InsightHub to review. We do not ask for your name, phone or email.', success: 'Thanks for testing!', saved: 'Your response was saved. It will help the team improve Turistaí.', explore: 'Keep exploring',
    q: ['1. Who do you usually travel with on short trips?', '2. Where do you look for information to plan them?', '3. Did you understand the purpose of Turistaí when you opened it?', '4. How was creating a profile or signing in?', '5. What did you test in the app?', '6. Could you navigate without help?', '7. Did you find the information you wanted?', '8. Did anything fail or leave you unsure what to do next?', '9. Did the place information help you choose an outing?', '10. Which feature was most useful?', '11. Compared with your usual research, did Turistaí offer an advantage?', '12. Would you use Turistaí on a future trip?', '13. How would you rate the experience from 0 to 10?', '14. What should we improve first?'],
    hints: ['', 'Select all that apply.', '', '', 'Select all you tried.', '', '', '', 'If something was missing, tell us below.', '', '', '', '0 = very poor; 10 = excellent.', 'Open response.'],
    labels: { family: 'Family', couple: 'Partner', friends: 'Friends', solo: 'Alone', other: 'Other', maps: 'Google / Maps', social: 'Instagram or social media', friends_source: 'Friends and family', city_site: 'Tourism or city websites', ai: 'AI tools', immediately: 'Yes, immediately', partly: 'Partly', no: 'No', easy: 'Yes, easily', hard: 'I could, but it was difficult', unable: 'I could not', not_tested: 'I did not test it', events: 'Event calendar', cities: 'City profiles', businesses: 'Businesses', map: 'Map', route: 'Itinerary', passport: 'Passport and badges', none: 'I could not test it', some_difficulty: 'Yes, with some difficulty', needed_help: 'I needed help', yes: 'Yes', sufficient: 'Yes, sufficient', insufficient: 'Not sufficient', agenda: 'Regional calendar', many: 'Many advantages', some: 'Some advantages', no_difference: 'I noticed no difference', alternatives: 'I prefer other tools', certainly: 'Definitely', probably: 'Probably', maybe: 'Maybe' },
  },
  es: {
    eyebrow: 'PRUEBA DEL MVP', title: 'Ayúdanos a mejorar Turistaí', intro: 'Antes de responder, explora un evento, lugar o negocio, prueba el mapa y crea tu perfil. Son 14 preguntas breves y no pedimos tu nombre.', progress: 'preguntas respondidas', optional: 'opcional', otherPrompt: '¿Cuál?', issuePrompt: '¿Dónde te perdiste o qué no funcionó?', missingPrompt: '¿Qué faltó? Por ejemplo: horario, precio, acceso o contacto.', changePrompt: 'Si pudieras cambiar una sola cosa, ¿cuál sería?', missing: 'Responde las preguntas obligatorias y explica “Otro” o “Sí” cuando corresponda.', error: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.', sending: 'Enviando...', send: 'Enviar opinión', privacy: 'Tu respuesta queda vinculada a tu perfil de prueba en Supabase para que Serra InsightHub la analice. No pedimos nombre, teléfono ni correo.', success: '¡Gracias por probarla!', saved: 'Tu respuesta quedó registrada y ayudará a mejorar Turistaí.', explore: 'Seguir explorando',
    q: ['1. ¿Con quién sueles hacer viajes cortos?', '2. ¿Dónde buscas información para planearlos?', '3. ¿Entendiste la finalidad de Turistaí al entrar?', '4. ¿Cómo fue crear el perfil o iniciar sesión?', '5. ¿Qué pudiste probar en la aplicación?', '6. ¿Pudiste navegar sin ayuda?', '7. ¿Encontraste la información que buscabas?', '8. ¿Algo falló o no supiste cómo continuar?', '9. ¿La información de los lugares te ayudó a elegir un paseo?', '10. ¿Qué recurso fue más útil?', '11. Frente a tu forma habitual de investigar, ¿Turistaí ofrece alguna ventaja?', '12. ¿Usarías Turistaí en un próximo viaje?', '13. De 0 a 10, ¿qué nota darías a la experiencia?', '14. ¿Qué deberíamos mejorar primero?'],
    hints: ['', 'Selecciona todas las opciones que correspondan.', '', '', 'Selecciona todo lo que intentaste.', '', '', '', 'Si faltó algo, cuéntanos abajo.', '', '', '', '0 = muy mala; 10 = excelente.', 'Respuesta abierta.'],
    labels: { family: 'Familia', couple: 'Pareja', friends: 'Amigos', solo: 'Solo(a)', other: 'Otro', maps: 'Google / Maps', social: 'Instagram u otras redes', friends_source: 'Amigos y familia', city_site: 'Sitios turísticos o municipales', ai: 'Herramientas de IA', immediately: 'Sí, inmediatamente', partly: 'Parcialmente', no: 'No', easy: 'Sí, fácilmente', hard: 'Pude, pero fue difícil', unable: 'No pude', not_tested: 'No lo probé', events: 'Agenda de eventos', cities: 'Perfiles municipales', businesses: 'Negocios', map: 'Mapa', route: 'Itinerario', passport: 'Pasaporte y sellos', none: 'No pude probarla', some_difficulty: 'Sí, con dificultades', needed_help: 'Necesité ayuda', yes: 'Sí', sufficient: 'Sí, suficiente', insufficient: 'Insuficiente', agenda: 'Agenda regional', many: 'Muchas ventajas', some: 'Algunas ventajas', no_difference: 'No noté diferencia', alternatives: 'Prefiero otras herramientas', certainly: 'Con seguridad', probably: 'Probablemente', maybe: 'Tal vez' },
  },
}

const answered = value => Array.isArray(value) ? value.length > 0 : value !== undefined && value !== ''

export default function MvpSurvey({ db, userId, locale = 'pt', onExplore, onSubmitted }) {
  const t = text[locale] || text.pt
  const [answers, setAnswers] = useState({})
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const completed = questions.filter(question => answered(answers[question.key])).length
  useEffect(() => { if (!db || !userId) { setStatus('idle'); return }; db.from('mvp_feedback').select('id').eq('user_id', userId).maybeSingle().then(({ data }) => setStatus(data ? 'sent' : 'idle')) }, [db, userId])

  function update(key, value) { setAnswers(current => ({ ...current, [key]: value })) }
  function toggle(key, value) {
    setAnswers(current => {
      const previous = current[key] || []
      const exclusive = key === 'tested' ? 'none' : null
      const next = previous.includes(value) ? previous.filter(item => item !== value) : value === exclusive ? [value] : [...previous.filter(item => item !== exclusive), value]
      return { ...current, [key]: next }
    })
  }
  async function submit(event) {
    event.preventDefault()
    const requiredMissing = questions.some(question => !question.optional && !answered(answers[question.key]))
    const detailsMissing = (answers.profile === 'other' && !answers.profileOther?.trim()) || (answers.sources?.includes('other') && !answers.sourcesOther?.trim()) || (answers.useful === 'other' && !answers.usefulOther?.trim()) || (answers.issues === 'yes' && !answers.issueDetail?.trim())
    if (requiredMissing || detailsMissing) { setMessage(t.missing); return }
    if (!db || !userId) { setMessage(t.error); return }
    setStatus('sending'); setMessage('')
    const clean = Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, typeof value === 'string' ? value.trim().slice(0, 500) : value]))
    try {
      const { error } = await db.from('mvp_feedback').insert({ user_id: userId, locale, answers: clean })
      if (error && error.code !== '23505') throw error
      onSubmitted?.()
      setStatus('sent')
    } catch { setStatus('idle'); setMessage(t.error) }
  }
  if (status === 'loading') return <main className="survey-page" role="status">Carregando pesquisa...</main>
  if (status === 'sent') return <main className="survey-page survey-complete"><div className="survey-success-icon"><Check size={36} /></div><span className="survey-eyebrow">TURISTAÍ · MVP</span><h1>{t.success}</h1><p>{t.saved}</p><button onClick={onExplore}>{t.explore} <ArrowRight size={18} /></button></main>

  function choice(question, value) {
    const selected = question.type === 'multi' ? (answers[question.key] || []).includes(value) : answers[question.key] === value
    return <button type="button" key={value} className={`survey-choice ${selected ? 'selected' : ''}`} onClick={() => question.type === 'multi' ? toggle(question.key, value) : update(question.key, value)} aria-pressed={selected}><span className="survey-control">{selected && <Check size={13} />}</span>{t.labels[value]}</button>
  }
  function extra(key, placeholder, show, required = false) { return show && <input className="survey-other" value={answers[key] || ''} onChange={event => update(key, event.target.value)} placeholder={placeholder} maxLength={500} required={required} aria-label={placeholder} /> }
  return <main className="survey-page"><header className="survey-hero"><span className="survey-eyebrow"><ClipboardList size={17} /> {t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p><div className="survey-progress"><span>{completed}/14 {t.progress}</span><div><b style={{ width: `${completed / 14 * 100}%` }} /></div></div></header><form onSubmit={submit} noValidate>
    {questions.map((question, index) => <fieldset className="survey-question" key={question.key}><legend>{t.q[index]}{question.optional && <small> ({t.optional})</small>}</legend>{t.hints[index] && <p>{t.hints[index]}</p>}
      {question.options && <div className="survey-options">{question.options.map(value => choice(question, value))}</div>}
      {question.key === 'profile' && extra('profileOther', t.otherPrompt, answers.profile === 'other', true)}
      {question.key === 'sources' && extra('sourcesOther', t.otherPrompt, answers.sources?.includes('other'), true)}
      {question.key === 'issues' && extra('issueDetail', t.issuePrompt, answers.issues === 'yes', true)}
      {question.key === 'information' && extra('informationMissing', t.missingPrompt, answers.information !== undefined && answers.information !== 'sufficient')}
      {question.key === 'useful' && extra('usefulOther', t.otherPrompt, answers.useful === 'other', true)}
      {question.type === 'rating' && <div className="survey-scale survey-rating">{Array.from({ length: 11 }, (_, value) => <button type="button" key={value} className={answers.rating === value ? 'selected' : ''} onClick={() => update('rating', value)} aria-pressed={answers.rating === value}>{value}</button>)}</div>}
      {question.type === 'text' && <textarea rows={4} maxLength={500} value={answers.improvement || ''} onChange={event => update('improvement', event.target.value)} placeholder={t.changePrompt} aria-label={t.changePrompt} />}
    </fieldset>)}
    <div className="survey-submit"><p>{t.privacy}</p>{message && <p className="survey-error" role="alert">{message}</p>}<button disabled={status === 'sending'}>{status === 'sending' ? t.sending : t.send} <ArrowRight size={18} /></button></div>
  </form></main>
}
