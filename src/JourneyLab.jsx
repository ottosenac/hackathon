import React, { useMemo, useState } from 'react'
import { ArrowRight, Check, CloudRain, Coins, MapPin, Plus, Sparkles, Star, X } from 'lucide-react'
import './journey.css'

const intents = [
  { id: 'aconchego', label: 'Aconchego', terms: ['Hospedagem', 'Gastronomia'], guide: 'Turismo cultural' },
  { id: 'gastronomia', label: 'Gastronomia', terms: ['Gastronomia'], guide: 'Turismo cultural' },
  { id: 'aventura', label: 'Aventura', terms: ['Natureza'], guide: 'Aventura' },
]
const safeText = value => String(value || '').toLowerCase()
const kind = item => item.category || 'Localidade'
const city = item => item.city || item.location || 'Serra Catarinense'
const match = (item, intent) => intent.terms.includes(kind(item))
const matchGuide = (guide, intent) => (guide.niches || []).some(niche => safeText(niche).includes(safeText(intent.guide)))

export default function JourneyLab({ experiences, businesses, guides, weather, route, onRouteChange, onOpenGuide, onOpenPlace }) {
  const [intentId, setIntentId] = useState('aconchego')
  const [credits, setCredits] = useState(() => Number(localStorage.getItem('trilha-demo-credits') ?? 3))
  const [generated, setGenerated] = useState(false)
  const [leftId, setLeftId] = useState('')
  const [rightId, setRightId] = useState('')
  const [notice, setNotice] = useState('')
  const intent = intents.find(value => value.id === intentId)
  const places = useMemo(() => [...businesses, ...experiences], [businesses, experiences])
  const wet = weather.icon === 'CloudRain'
  const proposed = useMemo(() => {
    const rated = places.map(item => {
      let score = match(item, intent) ? 4 : 0
      if (intentId === 'aconchego' && (item.amenities || []).some(value => /café|vista|wi|estacionamento/i.test(value))) score += 2
      if (wet && /natureza|cachoeira|mirante/i.test(kind(item) + ' ' + item.title)) score -= 4
      if (!wet && kind(item) === 'Natureza') score += 1
      return { item, score }
    }).sort((a, b) => b.score - a.score)
    return rated.slice(0, 3).map(value => value.item)
  }, [places, intent, intentId, wet])
  const suggestedGuide = guides.find(guide => matchGuide(guide, intent)) || guides[0]
  const left = places.find(item => String(item.id) === leftId)
  const right = places.find(item => String(item.id) === rightId)
  const compare = left && right && left.id !== right.id
  function generate() {
    if (credits < 1) { setNotice('Seus créditos demonstrativos terminaram.'); return }
    const next = credits - 1
    localStorage.setItem('trilha-demo-credits', String(next))
    setCredits(next)
    onRouteChange(proposed)
    setGenerated(true)
    setNotice('Roteiro criado. Você pode remover paradas e escolher se quer um guia.')
  }
  function add(item) {
    if (!route.some(value => value.id === item.id)) onRouteChange([...route, item])
    setNotice('Parada adicionada ao seu roteiro.')
  }
  return <section className="journey">
    <div className="journey-heading"><span className="journey-kicker">PLANEJE NO SEU RITMO</span><h1>Seu dia na serra,<br /><em>do seu jeito.</em></h1><p>Escolha uma intenção. O roteiro considera as opções cadastradas e o clima em Lages.</p></div>
    <div className="credit-card"><Coins size={21}/><span><strong>{credits} créditos de demonstração</strong><small>Gerar um roteiro usa 1 crédito. Nenhuma cobrança é realizada.</small></span></div>
    <div className="journey-panel"><h2>O que combina com você hoje?</h2><div className="intent-grid">{intents.map(value => <button key={value.id} className={intentId === value.id ? 'chosen' : ''} onClick={() => { setIntentId(value.id); setGenerated(false) }}>{value.label}{intentId === value.id && <Check size={15}/>}</button>)}</div><div className="weather-note">{wet ? <CloudRain size={18}/> : <Sparkles size={18}/>}<span>{weather.label}. {wet ? 'Experiências cobertas ganham prioridade.' : 'Experiências ao ar livre podem entrar no roteiro.'}</span></div><button className="journey-main" onClick={generate} disabled={credits < 1}><Sparkles size={18}/> Criar roteiro <ArrowRight size={18}/></button></div>
    {notice && <p className="journey-notice" role="status">{notice}</p>}
    <div className="journey-section-title"><h2>{generated ? 'Seu roteiro sugerido' : 'Seu roteiro atual'}</h2><span>{route.length} paradas</span></div>
    {route.length ? <div className="journey-stops">{route.map((item,index) => <article key={item.id} className="journey-stop"><b>{String(index+1).padStart(2,'0')}</b><div><strong>{item.title || item.name}</strong><small><MapPin size={12}/>{city(item)} · {item.price || 'Consulte valores'}</small></div><button aria-label={'Remover ' + (item.title || item.name)} onClick={() => onRouteChange(route.filter(value => value.id !== item.id))}><X size={17}/></button></article>)}</div> : <p className="journey-empty">Gere um roteiro ou adicione lugares do catálogo.</p>}
    {route.length > 0 && suggestedGuide && <article className="guide-suggestion"><span className="journey-kicker">GUIA OPCIONAL</span><h3>{suggestedGuide.name}</h3><p>{suggestedGuide.city} · {suggestedGuide.languages?.join(' / ')} · especialidade em {suggestedGuide.niches?.[0]?.toLowerCase()}.</p><button onClick={() => onOpenGuide(suggestedGuide)}>Conhecer o perfil <ArrowRight size={16}/></button><small>A contratação é uma escolha sua e não está incluída no roteiro.</small></article>}
    <div className="journey-section-title compare-title"><h2>Compare lugares</h2></div><p className="compare-intro">Veja diferenças práticas antes de decidir. O comparativo usa dados cadastrados; ainda não há inferência sobre o perfil de outros viajantes.</p>
    <div className="compare-pickers"><label>Primeiro local<select value={leftId} onChange={event => setLeftId(event.target.value)}><option value="">Escolher local</option>{places.map(item => <option key={item.id} value={item.id}>{item.title || item.name}</option>)}</select></label><label>Segundo local<select value={rightId} onChange={event => setRightId(event.target.value)}><option value="">Escolher local</option>{places.map(item => <option key={item.id} value={item.id}>{item.title || item.name}</option>)}</select></label></div>
    {compare && <div className="compare-result">{[left,right].map(item => <article key={item.id}><h3>{item.title || item.name}</h3><p>{kind(item)} · {city(item)}</p><b><Star size={15}/> {item.rating || 'Sem nota'} · {item.price || 'Consulte'}</b><p>{item.access || 'Acesso ainda não informado'}</p><small>{(item.amenities || []).slice(0,3).join(' · ') || 'Estrutura ainda não informada'}</small><div><button onClick={() => onOpenPlace(item)}>Detalhes</button><button onClick={() => add(item)}><Plus size={14}/> Roteiro</button></div></article>)}</div>}
    {leftId && rightId && leftId === rightId && <p className="journey-notice">Escolha dois lugares diferentes.</p>}
  </section>
}
