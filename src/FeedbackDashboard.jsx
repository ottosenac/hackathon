import React, { useEffect, useMemo, useState } from 'react'
import { ClipboardList, Download } from 'lucide-react'
import { FeedbackAnswers, activeQuestions, copy, questions } from './MvpSurvey'
import { exportFeedbackExcel, summarizeQuestion } from './feedbackReport'
import './survey.css'

const dateLabel = value => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

export default function FeedbackDashboard({ db }) {
  const [state, setState] = useState('loading')
  const [responses, setResponses] = useState([])
  const [filter, setFilter] = useState('all')
  const [exportState, setExportState] = useState('idle')

  useEffect(() => {
    if (!db) { setState('error'); return }
    let active = true
    async function load() {
      const rows = []
      for (let offset = 0; active; offset += 500) {
        const result = await db.from('feedback_dashboard_responses').select('id, created_at, locale, answers').order('created_at', { ascending: false }).range(offset, offset + 499)
        if (!active) return
        if (result.error) { setState('error'); return }
        rows.push(...(result.data || []))
        if ((result.data || []).length < 500) break
      }
      setResponses(rows)
      setState('ready')
    }
    load()
    return () => { active = false }
  }, [db])

  const average = useMemo(() => {
    const ratings = responses.map(item => Number(item.answers?.rating)).filter(value => Number.isFinite(value) && value >= 0 && value <= 10)
    return ratings.length ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1) : '—'
  }, [responses])
  const shown = responses.filter(item => filter === 'all' || (filter === 'with_notes' ? !!item.answers?.improvement : Number(item.answers?.rating) <= 6))
  const summaries = useMemo(() => questions.map(question => summarizeQuestion(question, responses)), [responses])
  const activeKeys = new Set(activeQuestions.map(question => question.key))

  async function downloadExcel() {
    setExportState('working')
    try { await exportFeedbackExcel(responses); setExportState('idle') }
    catch { setExportState('error') }
  }

  function questionCard(result) {
    const { question, count, distribution, texts, average: questionAverage } = result
    const index = questions.indexOf(question)
    return <article className="feedback-question-card" key={question.key}>
      <div className="feedback-question-heading"><h3>{index + 1}. {copy.pt.q[index]}</h3><span>{count} {count === 1 ? 'resposta' : 'respostas'}</span></div>
      {questionAverage !== null && questionAverage !== undefined && <p className="feedback-question-average">Média: <strong>{questionAverage.toFixed(1)}/10</strong></p>}
      {distribution ? <div className="feedback-distribution">{distribution.map(({ option, count: optionCount }) => <div className="feedback-distribution-row" key={option}><span>{question.type === 'rating' ? `Nota ${option}` : copy.pt.labels[option] || option}</span><div className="feedback-bar"><b style={{ width: `${count ? optionCount / count * 100 : 0}%` }} /></div><strong>{optionCount} <small>({count ? Math.round(optionCount / count * 100) : 0}%)</small></strong></div>)}</div> : <div className="feedback-written">{texts.length ? <><p>{texts.length} {texts.length === 1 ? 'comentário escrito' : 'comentários escritos'}</p><ul>{texts.slice(0, 3).map((value, textIndex) => <li key={textIndex}>{value}</li>)}</ul>{texts.length > 3 && <details><summary>Ver os outros {texts.length - 3} comentários</summary><ul>{texts.slice(3).map((value, textIndex) => <li key={textIndex}>{value}</li>)}</ul></details>}</> : <p>Esta pergunta ainda não recebeu respostas.</p>}</div>}
    </article>
  }

  if (state === 'loading') return <main className="feedback-dashboard" role="status">Carregando respostas...</main>
  if (state === 'error') return <main className="feedback-dashboard" role="alert"><h1>Não foi possível carregar as respostas</h1><p>Tente abrir o link novamente.</p></main>

  return <main className="feedback-dashboard">
    <span className="survey-eyebrow"><ClipboardList size={17} /> SERRA INSIGHTHUB</span>
    <h1>Respostas do teste do Turistaí</h1>
    <p>Resumo por pergunta e respostas individuais. Percentuais usam como base quem respondeu cada pergunta; nas perguntas de múltipla escolha, a soma pode passar de 100%.</p>
    <div className="feedback-metrics"><div><strong>{responses.length}</strong><span>respostas</span></div><div><strong>{average}</strong><span>nota média</span></div><div><strong>{responses.filter(item => item.answers?.improvement).length}</strong><span>sugestões escritas</span></div></div>
    <div className="feedback-export"><button onClick={downloadExcel} disabled={exportState === 'working' || !responses.length}><Download size={17} />{exportState === 'working' ? 'Preparando Excel...' : 'Exportar Excel (.xlsx)'}</button>{exportState === 'error' && <span role="alert">Não foi possível gerar o arquivo. Tente novamente.</span>}</div>
    <section className="feedback-overview"><h2>Resumo por pergunta</h2><p>Questionário atual</p><div className="feedback-question-grid">{summaries.filter(result => activeKeys.has(result.question.key)).map(questionCard)}</div><details className="feedback-historical"><summary>Perguntas inativas e respostas históricas</summary><p>Estas perguntas não aparecem mais no formulário, mas as respostas anteriores foram mantidas.</p><div className="feedback-question-grid">{summaries.filter(result => !activeKeys.has(result.question.key)).map(questionCard)}</div></details></section>
    <h2 className="feedback-individual-title">Respostas individuais</h2>
    <div className="feedback-toolbar"><label htmlFor="feedback-filter">Mostrar</label><select id="feedback-filter" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">Todas as respostas</option><option value="with_notes">Com sugestão escrita</option><option value="low_rating">Nota até 6</option></select></div>
    {shown.length ? <div className="feedback-response-list">{shown.map(item => <details key={item.id} className="feedback-response"><summary><span>Resposta {responses.length - responses.indexOf(item)} <small>{dateLabel(item.created_at)}</small></span><strong>{item.answers?.rating === undefined ? 'Sem nota' : `Nota ${item.answers.rating}/10`}</strong></summary><FeedbackAnswers answers={item.answers} locale={item.locale && copy[item.locale] ? item.locale : 'pt'} /></details>)}</div> : <p className="feedback-empty">Nenhuma resposta neste filtro.</p>}
  </main>
}
