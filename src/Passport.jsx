import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Camera, Check, Compass, MapPin, QrCode, Ticket, X } from 'lucide-react'
import { achievedSeals, checkinFromInput, makeCheckinCode, municipalities, sealCategories, seals } from './regionalData'
import './regional.css'

function Stamp({ seal, earned, compact = false }) {
  return <div className={`passport-stamp ${earned ? 'earned' : 'locked'} ${compact ? 'compact' : ''}`} style={{ '--stamp-color': seal.color }} aria-hidden="true"><span className="passport-stamp-ring"><b>{seal.symbol}</b><small>TURISTAÍ</small></span></div>
}

function CameraScanner({ onResult, onClose }) {
  const videoRef = useRef(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    let controls
    import('@zxing/browser').then(({ BrowserQRCodeReader }) => {
      if (!active) return
      const reader = new BrowserQRCodeReader()
      return reader.decodeFromVideoDevice(undefined, videoRef.current, result => {
        if (active && result) { controls?.stop(); onResult(result.getText()) }
      })
    }).then(value => { if (value) { if (active) controls = value; else value.stop() } }).catch(() => { if (active) setError('Não foi possível abrir a câmera. Use o código abaixo ou confira a permissão do navegador.') })
    return () => { active = false; controls?.stop() }
  }, [onResult])
  return <div className="passport-camera-overlay" onClick={onClose}><section className="passport-camera-dialog" role="dialog" aria-modal="true" aria-label="Ler QR Code" onClick={event => event.stopPropagation()}><div><strong>Leia o QR do parceiro</strong><button onClick={onClose} aria-label="Fechar câmera"><X size={20} /></button></div><video ref={videoRef} muted playsInline />{error ? <p role="alert">{error}</p> : <p>Aponte para o código exibido no local ou evento.</p>}</section></div>
}

function PartnerDemo() {
  const [sealId, setSealId] = useState('city-lages')
  const [now, setNow] = useState(Date.now())
  const [qr, setQr] = useState('')
  const [expanded, setExpanded] = useState(false)
  const code = makeCheckinCode(sealId, now)
  const link = `${window.location.origin}/?checkin=${encodeURIComponent(code)}`
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id) }, [])
  useEffect(() => { if (!expanded) return; let active = true; import('qrcode').then(({ default: QRCode }) => QRCode.toDataURL(link, { width: 240, margin: 1, color: { dark: '#174D4A', light: '#FFFFFF' } })).then(value => { if (active) setQr(value) }).catch(() => { if (active) setQr('') }); return () => { active = false } }, [expanded, link])
  return <details className="partner-demo" onToggle={event => setExpanded(event.currentTarget.open)}><summary>Ver QR de demonstração do parceiro</summary><div className="partner-demo-content"><div><label htmlFor="demo-seal">Local ou evento</label><select id="demo-seal" value={sealId} onChange={event => setSealId(event.target.value)}>{seals.filter(item => item.category !== 'achievement').map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select><p>Exiba este QR em outro dispositivo e leia pelo passaporte. Ele muda a cada 10 minutos. Nesta demonstração, o registro fica salvo no seu perfil de teste.</p><code data-testid="partner-code">{code}</code></div>{qr && <img src={qr} alt={`QR de demonstração para o selo ${seals.find(item => item.id === sealId)?.title}`} />}</div></details>
}

export default function Passport({ checkins, activity, username, onCheckin, onOpenPlace, onGoHub, onGoAccount, initialCode, embedded = false }) {
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [scanning, setScanning] = useState(false)
  const initialUsed = useRef(false)
  const earned = useMemo(() => new Set(checkins.map(item => item.sealId)), [checkins])
  const achievements = achievedSeals(checkins, activity, !!username)
  const cities = seals.filter(item => item.category === 'municipality' && earned.has(item.id)).length
  const total = checkins.length + Object.values(achievements).filter(Boolean).length

  async function redeem(value) {
    const result = checkinFromInput(value)
    if (result.error) { setMessage(result.error); return }
    if (earned.has(result.seal.id)) { setMessage(`Você já conquistou o selo ${result.seal.title}.`); return }
    const saved = await onCheckin(result.seal)
    if (!saved) { setMessage('Não foi possível registrar a visita. Tente novamente.'); return }
    setCode('')
    setMessage(`Selo ${result.seal.title} conquistado!`)
  }

  useEffect(() => {
    if (!initialCode || initialUsed.current) return
    initialUsed.current = true
    redeem(initialCode)
    window.history.replaceState({}, '', `${window.location.pathname}?page=${embedded ? 'profile' : 'passport'}`)
  }, [initialCode])

  const Container = embedded ? 'div' : 'main'
  const Heading = embedded ? 'h2' : 'h1'
  return <Container className={`passport-page ${embedded ? 'passport-embedded' : ''}`}><header className="passport-hero"><div><span className="regional-kicker">PASSAPORTE TURISTAÍ</span><Heading>Uma Serra para colecionar.</Heading><p>Registre lugares e experiências visitados. Cada selo conta um pedaço da sua viagem.</p><div className="passport-hero-actions"><button className="regional-primary" onClick={() => setScanning(true)}><Camera size={18} /> Ler QR Code</button><button className="regional-secondary" onClick={onGoHub}>Explorar a central <ArrowRight size={17} /></button></div></div><div className="passport-progress"><span>SEU PASSAPORTE</span><strong>{String(total).padStart(2, '0')}</strong><small>{total === 1 ? 'selo conquistado' : 'selos conquistados'}</small><div><b style={{ width: `${Math.min(100, cities / 3 * 100)}%` }} /></div><p>{cities} de 3 municípios para conquistar o selo “Pela Serra”.</p></div></header>
    {!username && <section className="passport-login-note"><p>Crie um perfil para guardar selos pelas ações que fizer no app.</p><button onClick={onGoAccount}>Criar perfil <ArrowRight size={16} /></button></section>}
    <section className="passport-checkin"><div><QrCode size={28} /><div><h2>Registrar uma visita</h2><p>Leia o QR disponibilizado pelo parceiro ou digite o código.</p></div></div><form onSubmit={event => { event.preventDefault(); redeem(code) }}><label htmlFor="checkin-code">Código do parceiro</label><div><input id="checkin-code" value={code} onChange={event => setCode(event.target.value)} placeholder="TR-..." autoComplete="off" /><button disabled={!code.trim()}>Resgatar selo <ArrowRight size={16} /></button></div></form>{message && <p className="passport-message" role="status">{message}</p>}</section>
    <section className="passport-challenge"><div><span className="regional-kicker">DESAFIO REGIONAL</span><h2>Conheça 3 municípios</h2><p>Passe por Lages, Urubici, São Joaquim ou Bom Jardim da Serra. Registre três visitas municipais para ganhar uma conquista especial.</p><button onClick={onGoHub}>Ver municípios <ArrowRight size={17} /></button></div><div className="challenge-cities">{municipalities.map(city => <span key={city.id} className={earned.has(`city-${city.id}`) ? 'done' : ''}>{earned.has(`city-${city.id}`) ? <Check size={15} /> : <MapPin size={15} />}{city.name}</span>)}</div></section>
    {sealCategories.map(category => <section className="passport-section" key={category.id}><div className="passport-section-heading"><div><span className="regional-kicker">{category.label.toUpperCase()}</span><h2>{category.label}</h2><p>{category.description}</p></div><span>{seals.filter(item => item.category === category.id && (earned.has(item.id) || achievements[item.id])).length} / {seals.filter(item => item.category === category.id).length}</span></div><div className="passport-grid">{seals.filter(item => item.category === category.id).map(seal => { const isEarned = earned.has(seal.id) || !!achievements[seal.id]; return <article className="passport-card" key={seal.id}><Stamp seal={seal} earned={isEarned} /><div><span>{isEarned ? 'CONQUISTADO' : 'A DESCOBRIR'}</span><h3>{seal.title}</h3><p>{seal.subtitle}</p>{seal.placeId && <button onClick={() => onOpenPlace(seal.placeId)}>Ver local <ArrowRight size={15} /></button>}</div></article> })}</div></section>)}
    <PartnerDemo />
    {scanning && <CameraScanner onResult={value => { setScanning(false); redeem(value) }} onClose={() => setScanning(false)} />}
  </Container>
}
