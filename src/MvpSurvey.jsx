import React, { useEffect, useState } from 'react'
import { ArrowRight, Check, ClipboardList } from 'lucide-react'
import './survey.css'

const questions = [
  { key: 'purpose', type: 'single', options: ['immediately', 'partly', 'no'] },
  { key: 'interest', type: 'single', options: ['yes', 'partly', 'no'] },
  { key: 'problem', type: 'text' },
  { key: 'tested', type: 'multi', options: ['events', 'cities', 'businesses', 'map', 'route', 'passport', 'none'] },
  { key: 'navigation', type: 'single', options: ['easy', 'some_difficulty', 'needed_help', 'unable'] },
  { key: 'found', type: 'single', options: ['yes', 'partly', 'no'] },
  { key: 'organization', type: 'single', options: ['much', 'reasonable', 'little', 'not_at_all'] },
  { key: 'visual', type: 'single', options: ['excellent', 'good', 'regular', 'bad', 'very_bad'] },
  { key: 'information', type: 'single', options: ['sufficient', 'partly', 'insufficient', 'not_tested'] },
  { key: 'missing', type: 'text', optional: true },
  { key: 'useful', type: 'single', options: ['events', 'cities', 'businesses', 'map', 'route', 'passport', 'none', 'other'] },
  { key: 'blocker', type: 'multi', options: ['no_issues', 'prototype', 'bug', 'not_found', 'not_tested'] },
  { key: 'discovery', type: 'single', options: ['much', 'yes', 'little', 'no', 'not_tested'] },
  { key: 'advantage', type: 'single', options: ['many', 'some', 'no_difference', 'alternatives', 'not_sure'] },
  { key: 'reuse', type: 'single', options: ['certainly', 'probably', 'maybe', 'no'] },
  { key: 'recommend', type: 'single', options: ['yes', 'maybe', 'no'] },
  { key: 'rating', type: 'rating' },
  { key: 'positive', type: 'text' },
  { key: 'improvement', type: 'text', optional: true },
]

// Keep every historical question here so older answers remain readable.
const activeKeys = new Set(['purpose', 'tested', 'navigation', 'found', 'information', 'useful', 'blocker', 'discovery', 'reuse', 'rating', 'improvement'])
const activeQuestions = questions.filter(question => activeKeys.has(question.key))
const sections = { 0: 'first', 3: 'navigation', 8: 'features', 12: 'value', 16: 'overall' }
const blockerNeedsDetail = values => values?.some(value => ['prototype', 'bug', 'not_found'].includes(value))
const answered = value => Array.isArray(value) ? value.length > 0 : value !== undefined && String(value).trim() !== ''

const copy = {
  pt: {
    eyebrow: 'TESTE DO MVP', title: 'Como foi usar o Turistaí?', intro: 'Escolha as opções que combinam com o que você testou. A sugestão escrita é opcional.', progress: 'perguntas respondidas', optional: 'opcional', otherPrompt: 'Qual recurso? (opcional)', blockerPrompt: 'Conte o que aconteceu (opcional)', missing: 'Responda às perguntas obrigatórias.', error: 'Não foi possível salvar. Confira sua conexão e tente novamente.', sending: 'Enviando...', send: 'Enviar avaliação', privacy: 'Sua resposta fica vinculada ao perfil de teste para que o Serra InsightHub possa analisar o MVP. Não pedimos seu nome, telefone ou e-mail.', success: 'Obrigado por testar!', saved: 'Sua resposta foi registrada e ajudará a melhorar o Turistaí.', explore: 'Continuar explorando', loading: 'Carregando pesquisa...',
    sections: { first: 'Primeira impressão', navigation: 'Navegação', features: 'Informações e funcionalidades', value: 'Valor da solução', overall: 'Avaliação geral' },
    q: [
      'Ao acessar o Turistaí, você entendeu a finalidade da plataforma?',
      'A apresentação inicial despertou seu interesse em continuar navegando?',
      'Na sua opinião, qual problema o Turistaí pretende resolver?',
      'Quais partes você conseguiu explorar?',
      'Você conseguiu navegar sem precisar de ajuda?',
      'Encontrou facilmente o conteúdo que procurava?',
      'A organização das informações facilitou sua navegação?',
      'Como você avalia o visual da plataforma?',
      'As informações dos locais foram suficientes para avaliar um passeio?',
      'Qual informação importante faltou sobre algum local?',
      'Qual recurso testado foi mais útil?',
      'Durante o teste, você encontrou algum destes casos?',
      'O Turistaí ajudou você a descobrir lugares ou eventos que não conhecia?',
      'Comparado à sua pesquisa habitual, o Turistaí trouxe alguma vantagem?',
      'Você usaria o Turistaí antes ou durante uma viagem?',
      'Você recomendaria o Turistaí a alguém que quer conhecer a Serra Catarinense?',
      'De 0 a 10, que nota você daria à experiência de teste?',
      'Qual foi o ponto mais positivo do que você testou?',
      'Se pudéssemos melhorar apenas uma coisa agora, o que deveria ser?',
    ],
    hints: { tested: 'Selecione tudo o que você realmente abriu ou tentou usar.', blocker: 'Selecione todos os casos. Diferencie uma função demonstrativa de um erro inesperado.', rating: '0 = muito ruim; 10 = excelente.' },
    placeholders: { problem: 'Escreva com suas palavras.', missing: 'Ex.: horário, preço, acesso, contato. Se não faltou nada, pode deixar em branco.', positive: 'O que funcionou melhor para você?', improvement: 'Descreva a melhoria mais importante.' },
    labels: { immediately: 'Sim, imediatamente', partly: 'Parcialmente', no: 'Não', yes: 'Sim', events: 'Agenda de eventos', cities: 'Perfis dos municípios', businesses: 'Locais e estabelecimentos', map: 'Mapa', route: 'Roteiro', passport: 'Passaporte e selos', none: 'Nenhuma', easy: 'Sim, facilmente', some_difficulty: 'Sim, com alguma dificuldade', needed_help: 'Precisei de ajuda', unable: 'Não consegui', much: 'Muito', reasonable: 'Razoavelmente', little: 'Pouco', not_at_all: 'Nada', excellent: 'Excelente', good: 'Bom', regular: 'Regular', bad: 'Ruim', very_bad: 'Muito ruim', sufficient: 'Sim, foram suficientes', insufficient: 'Não foram suficientes', not_tested: 'Não testei', other: 'Outro', no_issues: 'Não encontrei problemas', prototype: 'Encontrei uma função apenas demonstrativa', bug: 'Encontrei um erro inesperado', not_found: 'Não encontrei a função que procurava', many: 'Muitas vantagens', some: 'Algumas vantagens', no_difference: 'Não percebi diferença', alternatives: 'Prefiro outras ferramentas', not_sure: 'Ainda não sei', certainly: 'Com certeza', probably: 'Provavelmente', maybe: 'Talvez' },
  },
  en: {
    eyebrow: 'MVP TEST', title: 'How was Turistaí to use?', intro: 'Explore the app as if planning a trip to Serra Catarinense. Then answer based on what you could test. Some features are still demos; tell us when you find a demo or an error.', progress: 'questions answered', optional: 'optional', otherPrompt: 'Which feature?', blockerPrompt: 'Which feature did you try and what happened?', missing: 'Answer the required questions and explain the selected options.', error: 'Could not save. Check your connection and try again.', sending: 'Sending...', send: 'Send feedback', privacy: 'Your answer is linked to your test profile so Serra InsightHub can review the MVP. We do not ask for your name, phone or email.', success: 'Thanks for testing!', saved: 'Your answer was saved and will help improve Turistaí.', explore: 'Keep exploring', loading: 'Loading survey...',
    sections: { first: 'First impression', navigation: 'Navigation', features: 'Information and features', value: 'Value', overall: 'Overall experience' },
    q: ['Did you understand the purpose of Turistaí when you opened it?', 'Did the opening page make you want to continue exploring?', 'In your own words, what problem does Turistaí try to solve?', 'Which parts did you explore?', 'Could you navigate without help?', 'Could you find the content you wanted?', 'Did the information layout help you navigate?', 'How would you rate the visual design?', 'Was the place information sufficient to assess an outing?', 'What important information was missing from a place?', 'Which feature you tested was most useful?', 'Did you encounter any of these situations while testing?', 'Did Turistaí help you discover places or events you did not know?', 'Compared with your usual research, did Turistaí offer an advantage?', 'Would you use Turistaí before or during a trip?', 'Would you recommend it to someone visiting Serra Catarinense?', 'From 0 to 10, how would you rate this test experience?', 'What was the best part of what you tested?', 'If we could improve one thing now, what should it be?'],
    hints: { tested: 'Select what you actually opened or tried.', blocker: 'Select all that apply. Distinguish a demo feature from an unexpected error.', rating: '0 = very poor; 10 = excellent.' },
    placeholders: { problem: 'Describe it in your own words.', missing: 'E.g. hours, price, access, contact. Leave blank if nothing was missing.', positive: 'What worked best for you?', improvement: 'Describe the most important improvement.' },
    labels: { immediately: 'Yes, immediately', partly: 'Partly', no: 'No', yes: 'Yes', events: 'Event calendar', cities: 'City profiles', businesses: 'Places and businesses', map: 'Map', route: 'Itinerary', passport: 'Passport and badges', none: 'None', easy: 'Yes, easily', some_difficulty: 'Yes, with some difficulty', needed_help: 'I needed help', unable: 'I could not', much: 'A lot', reasonable: 'Somewhat', little: 'A little', not_at_all: 'Not at all', excellent: 'Excellent', good: 'Good', regular: 'Fair', bad: 'Poor', very_bad: 'Very poor', sufficient: 'Yes, sufficient', insufficient: 'Not sufficient', not_tested: 'I did not test it', other: 'Other', no_issues: 'I found no problems', prototype: 'I found a demo-only feature', bug: 'I found an unexpected error', not_found: 'I could not find the feature', many: 'Many advantages', some: 'Some advantages', no_difference: 'I noticed no difference', alternatives: 'I prefer other tools', not_sure: 'I am not sure yet', certainly: 'Definitely', probably: 'Probably', maybe: 'Maybe' },
  },
  es: {
    eyebrow: 'PRUEBA DEL MVP', title: '¿Cómo fue usar Turistaí?', intro: 'Explora la aplicación como si planearas una visita a la Serra Catarinense. Responde según lo que pudiste probar. Algunas funciones son demostraciones; cuéntanos si encuentras una demostración o un error.', progress: 'preguntas respondidas', optional: 'opcional', otherPrompt: '¿Qué función?', blockerPrompt: '¿Qué función intentaste usar y qué ocurrió?', missing: 'Responde las preguntas obligatorias y explica las opciones elegidas.', error: 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.', sending: 'Enviando...', send: 'Enviar opinión', privacy: 'Tu respuesta queda vinculada a tu perfil de prueba para que Serra InsightHub analice el MVP. No pedimos nombre, teléfono ni correo.', success: '¡Gracias por probarla!', saved: 'Tu respuesta quedó registrada y ayudará a mejorar Turistaí.', explore: 'Seguir explorando', loading: 'Cargando encuesta...',
    sections: { first: 'Primera impresión', navigation: 'Navegación', features: 'Información y funciones', value: 'Valor de la solución', overall: 'Evaluación general' },
    q: ['¿Entendiste la finalidad de Turistaí al entrar?', '¿La presentación inicial te animó a seguir explorando?', 'En tus palabras, ¿qué problema intenta resolver Turistaí?', '¿Qué partes pudiste explorar?', '¿Pudiste navegar sin ayuda?', '¿Encontraste el contenido que buscabas?', '¿La organización de la información facilitó la navegación?', '¿Cómo valoras el diseño visual?', '¿La información de los lugares fue suficiente para evaluar una visita?', '¿Qué información importante faltó sobre algún lugar?', '¿Qué función que probaste fue la más útil?', '¿Encontraste alguno de estos casos durante la prueba?', '¿Turistaí te ayudó a descubrir lugares o eventos nuevos?', 'Frente a tu búsqueda habitual, ¿Turistaí ofrece alguna ventaja?', '¿Usarías Turistaí antes o durante un viaje?', '¿La recomendarías a alguien que quiera conocer la Serra Catarinense?', 'Del 0 al 10, ¿qué nota darías a la experiencia de prueba?', '¿Qué fue lo mejor de lo que probaste?', 'Si pudiéramos mejorar una sola cosa ahora, ¿cuál sería?'],
    hints: { tested: 'Selecciona lo que realmente abriste o intentaste usar.', blocker: 'Selecciona todos los casos. Distingue una demostración de un error inesperado.', rating: '0 = muy mala; 10 = excelente.' },
    placeholders: { problem: 'Descríbelo con tus palabras.', missing: 'Ej.: horario, precio, acceso, contacto. Déjalo vacío si no faltó nada.', positive: '¿Qué funcionó mejor para ti?', improvement: 'Describe la mejora más importante.' },
    labels: { immediately: 'Sí, inmediatamente', partly: 'Parcialmente', no: 'No', yes: 'Sí', events: 'Agenda de eventos', cities: 'Perfiles municipales', businesses: 'Lugares y negocios', map: 'Mapa', route: 'Itinerario', passport: 'Pasaporte y sellos', none: 'Ninguna', easy: 'Sí, fácilmente', some_difficulty: 'Sí, con alguna dificultad', needed_help: 'Necesité ayuda', unable: 'No pude', much: 'Mucho', reasonable: 'Razonablemente', little: 'Poco', not_at_all: 'Nada', excellent: 'Excelente', good: 'Bueno', regular: 'Regular', bad: 'Malo', very_bad: 'Muy malo', sufficient: 'Sí, suficiente', insufficient: 'Insuficiente', not_tested: 'No lo probé', other: 'Otro', no_issues: 'No encontré problemas', prototype: 'Encontré una función solo demostrativa', bug: 'Encontré un error inesperado', not_found: 'No encontré la función', many: 'Muchas ventajas', some: 'Algunas ventajas', no_difference: 'No noté diferencia', alternatives: 'Prefiero otras herramientas', not_sure: 'Todavía no sé', certainly: 'Con seguridad', probably: 'Probablemente', maybe: 'Tal vez' },
  },
}

export { questions, copy, activeQuestions }

export function FeedbackAnswers({ answers = {}, locale = 'pt' }) {
  const t = copy[locale] || copy.pt
  const keys = [...questions.map(question => question.key), ...Object.keys(answers).filter(key => !questions.some(question => question.key === key))]
  return <dl className="feedback-answers">{keys.filter(key => answered(answers[key]) && !['usefulOther', 'blockerDetail'].includes(key)).map(key => {
    const index = questions.findIndex(question => question.key === key)
    const raw = answers[key]
    const values = Array.isArray(raw) ? raw : [raw]
    const detail = key === 'useful' ? answers.usefulOther : key === 'blocker' ? answers.blockerDetail : null
    return <div key={key}><dt>{index >= 0 ? t.q[index] : key}</dt><dd>{values.map(value => t.labels[value] || String(value)).join(', ')}{detail ? ` — ${detail}` : ''}</dd></div>
  })}</dl>
}

export default function MvpSurvey({ db, userId, locale = 'pt', onExplore, onSubmitted }) {
  const t = copy[locale] || copy.pt
  const [answers, setAnswers] = useState({})
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const [savedResponse, setSavedResponse] = useState(null)
  const completed = activeQuestions.filter(question => answered(answers[question.key])).length

  useEffect(() => {
    if (!db || !userId) { setStatus('idle'); return }
    let active = true
    db.from('mvp_feedback').select('id, created_at, locale, answers').eq('user_id', userId).maybeSingle().then(({ data, error }) => {
      if (active) { setSavedResponse(data || null); setStatus(error ? 'idle' : data ? 'sent' : 'idle'); if (error) setMessage(t.error) }
    })
    return () => { active = false }
  }, [db, userId, t.error])

  function update(key, value) { setAnswers(current => ({ ...current, [key]: value })) }
  function toggle(key, value) {
    setAnswers(current => {
      const previous = current[key] || []
      const exclusive = key === 'tested' ? ['none'] : key === 'blocker' ? ['no_issues', 'not_tested'] : []
      const next = previous.includes(value) ? previous.filter(item => item !== value) : exclusive.includes(value) ? [value] : [...previous.filter(item => !exclusive.includes(item)), value]
      return { ...current, [key]: next }
    })
  }
  async function submit(event) {
    event.preventDefault()
    const requiredMissing = activeQuestions.some(question => !question.optional && !answered(answers[question.key]))
    if (requiredMissing) { setMessage(t.missing); return }
    if (!db || !userId) { setMessage(t.error); return }
    setStatus('sending'); setMessage('')
    const clean = Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, typeof value === 'string' ? value.trim().slice(0, 500) : value]))
    try {
      const { error } = await db.from('mvp_feedback').insert({ user_id: userId, locale, answers: clean })
      if (error && error.code !== '23505') throw error
      onSubmitted?.()
      setSavedResponse({ created_at: new Date().toISOString(), locale, answers: clean })
      setStatus('sent')
    } catch { setStatus('idle'); setMessage(t.error) }
  }
  if (status === 'loading') return <main className="survey-page" role="status">{t.loading}</main>
  if (status === 'sent') return <main className="survey-page survey-complete"><div className="survey-success-icon"><Check size={36} /></div><span className="survey-eyebrow">TURISTAÍ · MVP</span><h1>{t.success}</h1><p>{t.saved}</p><section className="feedback-own-response"><h2>{locale === 'pt' ? 'Suas respostas' : locale === 'es' ? 'Tus respuestas' : 'Your answers'}</h2><FeedbackAnswers answers={savedResponse?.answers} locale={savedResponse?.locale || locale} /></section><button onClick={onExplore}>{t.explore} <ArrowRight size={18} /></button></main>

  function choice(question, value) {
    const selected = question.type === 'multi' ? (answers[question.key] || []).includes(value) : answers[question.key] === value
    return <button type="button" key={value} className={`survey-choice ${selected ? 'selected' : ''}`} onClick={() => question.type === 'multi' ? toggle(question.key, value) : update(question.key, value)} aria-pressed={selected}><span className="survey-control">{selected && <Check size={13} />}</span>{t.labels[value]}</button>
  }
  function extra(key, prompt, show) { return show && <input className="survey-other" value={answers[key] || ''} onChange={event => update(key, event.target.value)} placeholder={prompt} maxLength={500} aria-label={prompt} /> }
  return <main className="survey-page"><header className="survey-hero"><span className="survey-eyebrow"><ClipboardList size={17} /> {t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p><div className="survey-progress"><span>{completed}/{activeQuestions.length} {t.progress}</span><div><b style={{ width: `${completed / activeQuestions.length * 100}%` }} /></div></div></header><form onSubmit={submit} noValidate>
    {activeQuestions.map((question, activeIndex) => { const index = questions.indexOf(question); return <React.Fragment key={question.key}>{activeIndex === 0 && <h2 className="survey-section-title">{t.sections.first}</h2>}{activeIndex === 4 && <h2 className="survey-section-title">{t.sections.features}</h2>}{activeIndex === 7 && <h2 className="survey-section-title">{t.sections.value}</h2>}{activeIndex === 9 && <h2 className="survey-section-title">{t.sections.overall}</h2>}<fieldset className="survey-question"><legend>{activeIndex + 1}. {t.q[index]}{question.optional && <small> ({t.optional})</small>}</legend>{t.hints[question.key] && <p>{t.hints[question.key]}</p>}
      {question.options && <div className="survey-options">{question.options.map(value => choice(question, value))}</div>}
      {question.type === 'text' && <textarea rows={3} maxLength={500} value={answers[question.key] || ''} onChange={event => update(question.key, event.target.value)} placeholder={t.placeholders[question.key]} aria-label={t.placeholders[question.key]} />}
      {question.key === 'useful' && extra('usefulOther', t.otherPrompt, answers.useful === 'other')}
      {question.key === 'blocker' && extra('blockerDetail', t.blockerPrompt, blockerNeedsDetail(answers.blocker))}
      {question.type === 'rating' && <div className="survey-slider"><output htmlFor="survey-rating">{answers.rating === undefined ? (locale === 'en' ? 'Choose a score' : locale === 'es' ? 'Elige una nota' : 'Escolha uma nota') : `${answers.rating}/10`}</output><input id="survey-rating" type="range" min="0" max="10" step="1" value={answers.rating ?? 5} onPointerDown={() => { if (answers.rating === undefined) update('rating', 5) }} onChange={event => update('rating', Number(event.target.value))} aria-label={t.q[index]} /><div className="survey-slider-ends"><span>0</span><span>10</span></div></div>}
    </fieldset></React.Fragment> })}
    <div className="survey-submit"><p>{t.privacy}</p>{message && <p className="survey-error" role="alert">{message}</p>}<button disabled={status === 'sending'}>{status === 'sending' ? t.sending : t.send} <ArrowRight size={18} /></button></div>
  </form></main>
}
