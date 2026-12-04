import React, { useEffect, useMemo, useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { FeedbackAnswers, copy } from './MvpSurvey'
import './survey.css'

const dateLabel = value => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

export default function FeedbackDashboard({ db, userId }) {
  const [state, setState] = useState('loading')
  const [responses, setResponses] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!db || !userId) { setState('denied'); return }
    let active = true
    async function load() {
      const membership = await db.from('feedback_reviewers').select('user_id').eq('user_id', userId).maybeSingle()
      if (!active) return
      if (membership.error || !membership.data) { setState('denied'); return }
      const result = await db.from('mvp_feedback').select('id, created_at, locale, answers').order('created_at', { ascending: false }).limit(500)
      if (!active) return
      if (result.error) { setState('error'); return }
      setResponses(result.data || [])
      setState('ready')
    }
    load()
    return () => { active = false }
  }, [db, userId])

  const average = useMemo(() => {
    const ratings = responses.map(item => Number(item.answers?.rating)).filter(value => Number.isFinite(value) && value >= 0 && value <= 10)
    return ratings.length ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1) : '—'
  }, [responses])
  const shown = responses.filter(item => filter === 'all' || (filter === 'with_notes' ? !!item.answers?.improvement : Number(item.answers?.rating) <= 6))

  if (state === 'loading') return <main className="feedback-dashboard" role="status">Carregando respostas...</main>
  if (state === 'denied') return <main className="feedback-dashboard"><h1>Acesso restrito</h1><p>Este link é exclusivo para quem revisa as respostas do projeto.</p></main>
  if (state === 'error') return <main className="feedback-dashboard" role="alert"><h1>Não foi possível carregar as respostas</h1><p>Tente abrir o link novamente.</p></main>

  return <main className="feedback-dashboard">
    <span className="survey-eyebrow"><ClipboardList size={17} /> SERRA INSIGHTHUB</span>
    <h1>Respostas do teste do Turistaí</h1>
    <p>Visão interna para analisar o feedback do MVP. As perguntas antigas continuam visíveis nas respostas enviadas antes da simplificação.</p>
    <div className="feedback-metrics"><div><strong>{responses.length}</strong><span>respostas</span></div><div><strong>{average}</strong><span>nota média</span></div><div><strong>{responses.filter(item => item.answers?.improvement).length}</strong><span>sugestões escritas</span></div></div>
    <div className="feedback-toolbar"><label htmlFor="feedback-filter">Mostrar</label><select id="feedback-filter" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">Todas as respostas</option><option value="with_notes">Com sugestão escrita</option><option value="low_rating">Nota até 6</option></select></div>
    {shown.length ? <div className="feedback-response-list">{shown.map((item, index) => <details key={item.id} className="feedback-response"><summary><span>Resposta {responses.length - responses.indexOf(item)} <small>{dateLabel(item.created_at)}</small></span><strong>{item.answers?.rating === undefined ? 'Sem nota' : `Nota ${item.answers.rating}/10`}</strong></summary><FeedbackAnswers answers={item.answers} locale={item.locale && copy[item.locale] ? item.locale : 'pt'} /></details>)}</div> : <p className="feedback-empty">Nenhuma resposta neste filtro.</p>}
  </main>
}
