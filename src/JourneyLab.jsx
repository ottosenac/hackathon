import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, CloudRain, Coins, Compass, MapPin, Route, Sun, X } from 'lucide-react'
import './journey.css'

const destinations = [
  { id: 'all', label: 'Toda a serra', weatherCity: 'Lages', latitude: -27.815, longitude: -50.326 },
  { id: 'lages', label: 'Lages', weatherCity: 'Lages', latitude: -27.815, longitude: -50.326 },
  { id: 'urubici', label: 'Urubici', weatherCity: 'Urubici', latitude: -28.015, longitude: -49.592 },
  { id: 'sao-joaquim', label: 'São Joaquim', weatherCity: 'São Joaquim', latitude: -28.294, longitude: -49.932 },
  { id: 'bom-jardim', label: 'Bom Jardim da Serra', weatherCity: 'Bom Jardim da Serra', latitude: -28.336, longitude: -49.629 },
]
const intents = [
  { id: 'aconchego', label: 'Aconchego', detail: 'Lugares tranquilos e acolhedores', categories: ['Hospedagem', 'Gastronomia'] },
  { id: 'gastronomia', label: 'Gastronomia', detail: 'Sabores e experiências locais', categories: ['Gastronomia'] },
  { id: 'aventura', label: 'Natureza', detail: 'Paisagens e passeios ao ar livre', categories: ['Natureza'] },
]
const rainCodes = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95]
const placeName = item => item.location || item.city || 'Serra Catarinense'

export default function JourneyLab({ experiences, businesses, weather, route, onRouteChange, onOpenPlace, onOpenCompare, onGenerated }) {
  const [destinationId, setDestinationId] = useState('all')
  const [intentId, setIntentId] = useState('aconchego')
  const [days, setDays] = useState(1)
  const [credits, setCredits] = useState(() => Number(localStorage.getItem('trilha-demo-credits') ?? 3))
  const [forecast, setForecast] = useState(null)
  const [generated, setGenerated] = useState(false)
  const [notice, setNotice] = useState('')
  const resultRef = useRef(null)
  const destination = destinations.find(value => value.id === destinationId) || destinations[0]
  const intent = intents.find(value => value.id === intentId) || intents[0]
  const places = useMemo(() => [...businesses, ...experiences], [businesses, experiences])

  useEffect(() => {
    if (destinationId === 'all' || destinationId === 'lages') {
      setForecast({ ...weather, city: 'Lages', reference: destinationId === 'all' })
      return
    }
    let active = true
    setForecast(null)
    const query = new URLSearchParams({ latitude: destination.latitude, longitude: destination.longitude, current: 'weather_code,temperature_2m' })
    fetch(`https://api.open-meteo.com/v1/forecast?${query}`)
      .then(response => response.json())
      .then(data => {
        if (!active || !data.current) return
        const wet = rainCodes.includes(data.current.weather_code)
        setForecast({ icon: wet ? 'CloudRain' : 'Sun', label: `${Math.round(data.current.temperature_2m)}°C em ${destination.weatherCity}`, city: destination.weatherCity })
      })
      .catch(() => { if (active) setForecast({ icon: 'Unknown', label: `Previsão indisponível em ${destination.weatherCity}`, city: destination.weatherCity }) })
    return () => { active = false }
  }, [destinationId, destination.latitude, destination.longitude, destination.weatherCity, weather])

  const proposed = useMemo(() => {
    const pool = destinationId === 'all' ? places : places.filter(item => placeName(item).includes(destination.label))
    const wet = forecast?.icon === 'CloudRain'
    return pool.map(item => {
      let score = intent.categories.includes(item.category) ? 5 : 0
      if (intentId === 'aconchego' && item.category === 'Hospedagem') score += 2
      if (intentId === 'aconchego' && (item.amenities || []).some(value => /café|vista|wi|estacionamento/i.test(value))) score += 1
      if (wet && item.category === 'Natureza') score -= 4
      if (forecast?.icon === 'Sun' && item.category === 'Natureza') score += 1
      return { item, score }
    }).sort((a, b) => b.score - a.score).slice(0, days * 3).map(value => value.item)
  }, [places, destinationId, destination.label, intent, intentId, days, forecast?.icon])

  function generate() {
    if (credits < 1) { setNotice('Seus créditos de demonstração terminaram. Reinicie a demonstração para continuar.'); return }
    if (!proposed.length) { setNotice('Ainda não há locais suficientes para essa escolha. Tente outra cidade.'); return }
    const next = credits - 1
    localStorage.setItem('trilha-demo-credits', String(next))
    setCredits(next)
    onRouteChange(proposed)
    onGenerated?.()
    setGenerated(true)
    setNotice('Roteiro pronto. Abra cada parada para conferir os detalhes antes de viajar.')
    if (window.matchMedia('(max-width: 760px)').matches) requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function resetCredits() {
    localStorage.setItem('trilha-demo-credits', '3')
    setCredits(3)
    setNotice('Créditos de demonstração reiniciados.')
  }

  return <section className="journey">
    <header className="route-hero">
      <div><span className="route-kicker">PLANEJE NO SEU RITMO</span><h1>Uma viagem com a sua cara.</h1><p>Escolha o destino, o tempo e o tipo de experiência. O Turistaí organiza as primeiras paradas.</p></div>
      <button className="route-compare-trigger" onClick={onOpenCompare}><Compass size={19} /> Comparar dois lugares <ArrowRight size={17} /></button>
    </header>

    <div className="route-layout">
      <div className="route-form">
        <div className="route-panel-heading"><span>01 / SUAS ESCOLHAS</span><h2>Como você quer viajar?</h2></div>
        <div className="route-field"><label htmlFor="route-destination">Para onde?</label><select id="route-destination" value={destinationId} onChange={event => { setDestinationId(event.target.value); setGenerated(false); setNotice('') }}>{destinations.map(value => <option key={value.id} value={value.id}>{value.label}</option>)}</select><small>Você pode explorar toda a região ou escolher uma cidade.</small></div>
        <div className="route-field"><span className="route-label">Por quanto tempo?</span><div className="route-choice-grid route-days">{[1, 2, 3].map(value => <button key={value} className={days === value ? 'chosen' : ''} onClick={() => { setDays(value); setGenerated(false) }} aria-pressed={days === value}>{value} {value === 1 ? 'dia' : 'dias'}{days === value && <Check size={16} />}</button>)}</div></div>
        <div className="route-field"><span className="route-label">O que combina com você?</span><div className="route-choice-grid route-intents">{intents.map(value => <button key={value.id} className={intentId === value.id ? 'chosen' : ''} onClick={() => { setIntentId(value.id); setGenerated(false) }} aria-pressed={intentId === value.id}><strong>{value.label}</strong><small>{value.detail}</small></button>)}</div></div>
        <div className="route-weather">{forecast?.icon === 'CloudRain' ? <CloudRain size={19} /> : <Sun size={19} />}<div><strong>{forecast?.label || 'Consultando o clima...'}</strong><span>{destinationId === 'all' ? 'Lages é a referência climática; confira a previsão de cada parada.' : forecast?.icon === 'CloudRain' ? 'Lugares cobertos ganham prioridade.' : 'Confira a previsão antes de sair.'}</span></div></div>
        <button className="route-generate" onClick={generate} disabled={credits < 1}><Route size={19} /> Montar meu roteiro <ArrowRight size={18} /></button>
        <div className="route-credits"><Coins size={16} /><span>{credits} {credits === 1 ? 'crédito de demonstração' : 'créditos de demonstração'} · gerar usa 1 · sem cobrança</span>{credits < 1 && <button onClick={resetCredits}>Reiniciar demo</button>}</div>
      </div>

      <div className="route-result" ref={resultRef}>
        <div className="route-panel-heading"><span>02 / SEU ROTEIRO</span><div className="route-result-heading"><h2>{generated ? 'Pronto para explorar' : 'Suas paradas'}</h2><small>{route.length} {route.length === 1 ? 'local' : 'locais'}</small></div></div>
        {notice && <p className="route-notice" role="status">{notice}</p>}
        {route.length ? <><p className="route-result-intro">{generated ? `${destination.label} · ${days} ${days === 1 ? 'dia' : 'dias'} · ${intent.label}` : 'Lugares que você adicionou ao roteiro.'}</p><div className="route-stops">{route.map((item, index) => <article key={item.id} className="route-stop"><span className="route-stop-number">{String(index + 1).padStart(2, '0')}</span>{item.photo && <img src={item.photo} alt="" loading="lazy" />}<div><strong>{item.title || item.name}</strong><small><MapPin size={13} />{placeName(item)}</small><span>{item.price || 'Consulte valores'}</span></div><button className="route-stop-open" onClick={() => onOpenPlace(item)} aria-label={`Ver detalhes de ${item.title || item.name}`}><ArrowRight size={19} /></button><button className="route-stop-remove" onClick={() => onRouteChange(route.filter(value => value.id !== item.id))} aria-label={`Remover ${item.title || item.name}`}><X size={17} /></button></article>)}</div><button className="route-clear" onClick={() => { onRouteChange([]); setGenerated(false); setNotice('Roteiro limpo. Você pode montar outro.') }}>Limpar roteiro</button></> : <div className="route-placeholder"><Route size={35} /><h3>O próximo caminho começa aqui.</h3><p>Escolha suas preferências e toque em “Montar meu roteiro”. As paradas aparecerão neste espaço.</p><div><span>1</span><span>2</span><span>3</span></div></div>}
      </div>
    </div>
  </section>
}
