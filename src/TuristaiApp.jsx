import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Bookmark, Check, ChevronDown, Clock3, CloudRain, Compass, Heart, Map as MapIcon, MapPin, Menu, MessageCircle, Plus, Route, Search, SlidersHorizontal, Sparkles, Star, Sun, Ticket, UserRound, Wallet, X } from 'lucide-react'
import { MapContainer, Marker, Popup, TileLayer, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { createSupabase, demoExperiences } from './lib'
import JourneyLab from './JourneyLab'
import CompareDialog from './CompareDialog'
import RegionalHub from './RegionalHub'
import Passport from './Passport'
import AccountPage from './AccountPage'
import MvpSurvey from './MvpSurvey'
import FeedbackDashboard from './FeedbackDashboard'
import { currentTraveler } from './travelerAuth'
import './turistai.css'

const visitorKey = localStorage.getItem('trilha-visitor') || crypto.randomUUID()
localStorage.setItem('trilha-visitor', visitorKey)
const db = createSupabase(visitorKey)
const placesSeed = [
  { ...demoExperiences[0], kind: 'place', photo: '/images/avencal-wide.jpg', color: 'sage' },
  { id: 'lages-catedral', title: 'Catedral Diocesana', category: 'Cultura', location: 'Lages, SC', latitude: -27.8169, longitude: -50.3256, price: 'Gratuito', duration: '30–60 min', status: 'Centro de Lages', photo: '/images/catedral-lages.jpg', description: 'Um marco arquitetônico no coração de Lages, fácil de incluir em um passeio a pé pelo centro.', access: 'Acesso urbano asfaltado', amenities: ['Acesso central', 'Próximo a cafés'], kind: 'place', color: 'clay' },
  { ...demoExperiences[3], kind: 'place', photo: '/images/serra-do-rio-do-rastro.jpg', color: 'clay' },
  { id: 'vinhedos-sao-joaquim', approximate: true, title: 'Vinhedos de altitude', category: 'Gastronomia', location: 'São Joaquim, SC', latitude: -28.295, longitude: -49.935, price: 'Consultar', duration: '1–2 h', status: 'Agende a visita', photo: '/images/villa-francioni.jpg', photoNote: 'Foto: vinhedos da Villa Francioni', description: 'Paisagens e experiências de enoturismo na região de São Joaquim. A foto mostra os vinhedos da Villa Francioni; consulte cada vinícola para horários e preços.', access: 'Acesso rural; confirme as condições da estrada', amenities: ['Degustação sob agendamento', 'Vista para vinhedos'], kind: 'place', color: 'sage' },
  { id: 'centro-lages', title: 'Centro histórico de Lages', category: 'Cultura', location: 'Lages, SC', latitude: -27.815, longitude: -50.326, price: 'Gratuito', duration: '1–2 h', status: 'Passeio livre', photo: '/images/centro-lages.jpg', description: 'Caminhe pelo centro de Lages e descubra a arquitetura, praças e pequenos comércios.', access: 'Ruas centrais asfaltadas', amenities: ['Cafés próximos', 'Passeio a pé'], kind: 'place', color: 'clay' },
  { id: 'morro-cruz-lages', title: 'Vista do Morro da Cruz', category: 'Natureza', location: 'Lages, SC', latitude: -27.804, longitude: -50.328, price: 'Gratuito', duration: '30–60 min', status: 'Confira o acesso', photo: '/images/morro-cruz-lages.jpg', description: 'Um ponto alto para observar Lages e a paisagem ao redor. A fotografia mostra a vista da cidade a partir do morro.', access: 'Confira o acesso e as condições locais antes de sair.', amenities: ['Vista da cidade'], kind: 'place', color: 'sage' },
  { id: 'coxilha-rica', title: 'Coxilha Rica e Viaduto Rio Tatetos', category: 'Natureza', location: 'Região de Lages, SC', latitude: -28.01, longitude: -50.4, approximate: true, price: 'Gratuito', duration: 'Meio dia', status: 'Planeje o trajeto', photo: '/images/coxilha-rica.jpg', description: 'Paisagem rural de campos e caminhos históricos. A foto mostra o Viaduto Ferroviário Rio Tatetos.', access: 'Trechos rurais: confirme rota, autorização de acesso e condições da estrada.', amenities: ['Paisagem rural', 'Fotografia'], kind: 'place', color: 'sage' },
  { id: 'morro-igreja', title: 'Morro da Igreja e Pedra Furada', category: 'Natureza', location: 'Urubici, SC', latitude: -28.126, longitude: -49.493, price: 'Consulte acesso', duration: '1–2 h', status: 'Verifique agendamento', photo: '/images/morro-igreja.jpg', description: 'Mirante de altitude com vista para a Pedra Furada, sujeito a neblina e mudanças rápidas no tempo.', access: 'Consulte regras de visitação e agendamento antes de ir.', amenities: ['Mirante', 'Vista panorâmica'], kind: 'place', color: 'sage' },
  { id: 'corvo-branco', title: 'Serra do Corvo Branco', category: 'Natureza', location: 'Urubici / Grão-Pará, SC', latitude: -28.062, longitude: -49.343, price: 'Gratuito', duration: '1–2 h', status: 'Confira a estrada', photo: '/images/corvo-branco.jpg', description: 'Estrada de montanha marcada por paredões rochosos e mirantes naturais.', access: 'Verifique condições e eventuais restrições da rodovia antes de dirigir.', amenities: ['Mirantes', 'Paisagem de montanha'], kind: 'place', color: 'clay' },
  { id: 'igreja-sao-joaquim', title: 'Igreja Matriz de São Joaquim', category: 'Cultura', location: 'São Joaquim, SC', latitude: -28.294, longitude: -49.934, price: 'Gratuito', duration: '30–60 min', status: 'Centro da cidade', photo: '/images/igreja-sao-joaquim.jpg', description: 'Um marco urbano de São Joaquim e ponto de partida para caminhar pelo centro.', access: 'Acesso urbano; respeite os horários de celebrações.', amenities: ['Passeio a pé', 'Centro'], kind: 'place', color: 'clay' },
  { id: 'gruta-urubici', title: 'Gruta Nossa Senhora de Lourdes', category: 'Cultura', location: 'Urubici, SC', latitude: -28.08, longitude: -49.54, price: 'Consulte', duration: '30–60 min', status: 'Confira visitação', photo: '/images/gruta-urubici.jpg', description: 'Pequeno santuário em gruta natural, entre vegetação e paredões da serra.', access: 'Confirme localização, horários e condições de acesso antes de sair.', amenities: ['Paisagem natural', 'Visita cultural'], kind: 'place', color: 'clay' },
  { id: 'canion-espraiado', title: 'Cânion Espraiado', category: 'Natureza', location: 'Urubici, SC', latitude: -28.13, longitude: -49.35, price: 'Consulte', duration: 'Meio dia', status: 'Planeje com antecedência', photo: '/images/canion-espraiado.jpg', description: 'Campos de altitude e bordas de cânion em uma experiência de paisagem ampla.', access: 'Acesso rural e condições variáveis; confirme rota e regras de visitação.', amenities: ['Vista panorâmica', 'Trilha'], kind: 'place', color: 'sage' },
]
const businessesSeed = [
  { id: 'villa-francioni', title: 'Villa Francioni', category: 'Gastronomia', location: 'São Joaquim, SC', latitude: -28.265, longitude: -49.953, price: 'Consulte', duration: 'Agende a visita', status: 'Vinícola', photo: '/images/villa-francioni.jpg', description: 'Vinícola de altitude em São Joaquim. Consulte as experiências de visitação, degustação, horários e valores nos canais oficiais.', access: 'Confirme o trajeto e o agendamento diretamente com a vinícola.', amenities: ['Enoturismo', 'Vinhedos'], kind: 'business', color: 'sand', website: 'https://www.villafrancioni.com.br/' },
  { id: 'snow-valley', title: 'Snow Valley', category: 'Gastronomia', location: 'São Joaquim, SC', latitude: -28.30, longitude: -49.98, approximate: true, price: 'Consulte', duration: 'Consulte horários', status: 'Experiência rural', photo: '/images/snow-valley.jpg', description: 'Experiência em meio à natureza na região de São Joaquim. Verifique as atividades disponíveis, a estrutura e os horários antes da visita.', access: 'Acesso rural; confirme as condições da estrada e a disponibilidade.', amenities: ['Natureza', 'Experiências ao ar livre'], kind: 'business', color: 'sand' },
  { id: 'hotel-fazenda-pedras-brancas', title: 'Hotel Fazenda Pedras Brancas', category: 'Hospedagem', location: 'Lages, SC', latitude: -27.82, longitude: -50.4, approximate: true, price: 'Consulte', duration: 'Consulte disponibilidade', status: 'Hotel fazenda', photo: '/images/coxilha-rica.jpg', photoNote: 'Imagem da região de Lages, não do hotel', description: 'Opção de hospedagem rural em Lages. Consulte diretamente o estabelecimento para confirmar quartos, experiências, preços e localização exata.', access: 'Confirme o trajeto e as condições de acesso com o estabelecimento.', amenities: ['Hospedagem rural'], kind: 'business', color: 'sand' },
]
const verifiedDetails = {
  'demo-salto': { approximate: true, address: 'Parque Mundo Novo: SC-110, km 34, Urubici', hours: 'Parque Mundo Novo: todos os dias, 8h às 17h30.', hoursSource: 'https://www.parquemundonovooficial.com.br/ingressos', access: 'A Cascata do Avencal pode ser vista por acessos diferentes. O Parque Mundo Novo fica na SC-110, km 34; confirme qual entrada deseja visitar.' },
  'morro-igreja': { hours: 'Visita gratuita mediante agendamento obrigatório para data e turno específicos.', hoursSource: 'https://www.gov.br/icmbio/pt-br/assuntos/unidade-de-conservacao/unidades-de-biomas/mata-atlantica/lista-de-ucs/parna-de-sao-joaquim/agendamento' },
  'canion-espraiado': { approximate: true, hours: 'Recepção a partir das 8h; confirme o horário de encerramento antes da visita.', hoursSource: 'https://canionespraiado.tur.br/p/ingresso-de-acesso-ao-canion-somente-visitacao-sem-hospedagem', access: 'Saindo de Urubici, siga pela SC-370 em direção à Serra do Corvo Branco. Após o fim do asfalto, siga as orientações do empreendimento. O trecho final é íngreme, indicado para 4x4, e exige caminhada até a borda.' },
  'villa-francioni': { address: 'Rodovia SC-114, km 300, São Joaquim', hours: 'Aberta todos os dias; horários dos tours são flexíveis e exigem confirmação.', hoursSource: 'https://villafrancioni.com.br/', contactUrl: 'https://wa.me/5549999831018', contactLabel: 'WhatsApp de reservas' },
  'snow-valley': { hours: 'Bistrô e café: terça a domingo, 9h às 18h. Consulte as demais atividades.', hoursSource: 'https://linktr.ee/snowvalleysaojoaquim', contactUrl: 'https://wa.me/554932333447', contactLabel: 'WhatsApp do Snow Valley' },
  'hotel-fazenda-pedras-brancas': { address: 'Localidade Pedras Brancas, SC-114, km 10, Lages', hours: 'Horários de hospedagem e visitação sob consulta.', contactUrl: 'https://wa.me/5549998086000', contactLabel: 'Contato para reservas', contactNote: 'Canal de reservas divulgado em 2025; confirme se continua ativo.' },
}
const directContactUrl = item => {
  if (item.contactUrl) return item.contactUrl
  const value = String(item.contact || '').trim()
  if (/^https:\/\//i.test(value)) return value
  if (/^www\./i.test(value)) return `https://${value}`
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `mailto:${value}`
  const digits = value.replace(/\D/g, '')
  if (digits.length === 10 || digits.length === 11) return `https://wa.me/55${digits}`
  if (digits.length === 12 || digits.length === 13) return `https://wa.me/${digits}`
  return item.website && /^https:\/\//i.test(item.website) ? item.website : null
}
const copy = {
  pt: { home: 'Início', regional: 'Central da Serra', passport: 'Passaporte', places: 'Pontos turísticos', businesses: 'Estabelecimentos', planner: 'Criar roteiro', saved: 'Salvos', profile: 'Meu perfil', search: 'Busque uma cidade, lugar ou experiência', searchButton: 'Explorar', heroA: 'Sua próxima história', heroB: 'começa aqui.', heroP: 'Encontre lugares para viver a Serra Catarinense no seu ritmo. Informação prática, experiências locais e um roteiro que combina com você.', eyebrow: 'DESCUBRA A SERRA CATARINENSE', picks: 'Escolhas para sua próxima viagem', picksP: 'Paisagens, sabores e lugares com contexto para você decidir melhor.', all: 'Todos', map: 'Ver no mapa', details: 'Ver detalhes', add: 'Adicionar ao roteiro', none: 'Nenhum lugar encontrado. Tente outra busca.', conditions: 'CONDIÇÕES EM LAGES', discover: 'Descubra a região', destination: 'Destinos e experiências', businessTitle: 'Onde ficar, comer e aproveitar', businessP: 'Conheça opções locais e confira acesso, estrutura e valores antes de ir.', credit: 'Crie um roteiro para o seu fim de semana', creditP: 'Escolha seu estilo e deixe a plataforma organizar as primeiras paradas.', openPlanner: 'Planejar viagem', footer: 'Mais tempo vivendo. Menos tempo procurando.', rating: 'Avaliações', access: 'Como chegar', amenities: 'Estrutura', comments: 'Comentários de viajantes', commentPlaceholder: 'Como foi a sua experiência?', publish: 'Publicar comentário', close: 'Fechar' },
  en: { home: 'Home', regional: 'Regional hub', passport: 'Passport', places: 'Attractions', businesses: 'Businesses', planner: 'Plan a trip', saved: 'Saved', profile: 'Profile', search: 'Search for a city, place or experience', searchButton: 'Explore', heroA: 'Your next story', heroB: 'starts here.', heroP: 'Explore the Santa Catarina highlands at your own pace, with useful details and local experiences.', eyebrow: 'DISCOVER THE HIGHLANDS', picks: 'Ideas for your next trip', picksP: 'Landscapes, flavors and places with details to help you decide.', all: 'All', map: 'View map', details: 'View details', add: 'Add to route', none: 'No places found. Try another search.', conditions: 'WEATHER IN LAGES', discover: 'Explore the region', destination: 'Destinations and experiences', businessTitle: 'Stay, eat and explore', businessP: 'Discover local businesses and check access, amenities and prices.', credit: 'Plan your weekend route', creditP: 'Choose your style and organize your first stops.', openPlanner: 'Plan trip', footer: 'More time enjoying. Less time searching.', rating: 'Reviews', access: 'Access', amenities: 'Amenities', comments: 'Traveler comments', commentPlaceholder: 'How was your experience?', publish: 'Post comment', close: 'Close' },
  es: { home: 'Inicio', regional: 'Central regional', passport: 'Pasaporte', places: 'Atracciones', businesses: 'Establecimientos', planner: 'Crear ruta', saved: 'Guardados', profile: 'Mi perfil', search: 'Busca una ciudad, lugar o experiencia', searchButton: 'Explorar', heroA: 'Tu próxima historia', heroB: 'comienza aquí.', heroP: 'Explora la Sierra Catarinense a tu ritmo, con información útil y experiencias locales.', eyebrow: 'DESCUBRE LA SIERRA', picks: 'Ideas para tu próximo viaje', picksP: 'Paisajes, sabores y lugares con información para decidir mejor.', all: 'Todos', map: 'Ver mapa', details: 'Ver detalles', add: 'Añadir a la ruta', none: 'No encontramos lugares. Prueba otra búsqueda.', conditions: 'CLIMA EN LAGES', discover: 'Explora la región', destination: 'Destinos y experiencias', businessTitle: 'Dónde dormir, comer y disfrutar', businessP: 'Descubre negocios locales y consulta accesos, servicios y precios.', credit: 'Crea una ruta para el fin de semana', creditP: 'Elige tu estilo y organiza las primeras paradas.', openPlanner: 'Planear viaje', footer: 'Más tiempo viviendo. Menos tiempo buscando.', rating: 'Reseñas', access: 'Acceso', amenities: 'Servicios', comments: 'Comentarios de viajeros', commentPlaceholder: '¿Cómo fue tu experiencia?', publish: 'Publicar comentario', close: 'Cerrar' },
}
const markerIcon = item => {
  const tone = item.kind === 'business' ? 'gold' : item.category === 'Natureza' ? 'sage' : item.category === 'Cultura' ? 'clay' : 'teal'
  return L.divIcon({ className: 'tm-host', html: `<span class="tm-marker tone-${tone}"><span class="tm-halo"></span><span class="tm-drop"><span class="tm-dot"></span></span></span>`, iconSize: [50, 60], iconAnchor: [25, 51], popupAnchor: [0, -45] })
}
const hasRoutePoint = item => !item.approximate && Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude)) && item.latitude != null && item.longitude != null
const hasRouteDestination = item => Boolean(item.address) || hasRoutePoint(item)
const locationUrl = item => item.address
  ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(item.address)}`
  : hasRoutePoint(item)
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${item.latitude},${item.longitude}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.title}, ${item.location}`)}`

const readJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || '') } catch { return fallback } }

function App() {
  const [page, setPage] = useState(() => { const params = new URLSearchParams(window.location.search); const target = params.get('page'); return params.has('checkin') ? 'profile' : ['passport', 'saved'].includes(target) ? 'profile' : target === 'regional' ? 'home' : ['home', 'passport', 'places', 'businesses', 'planner', 'saved', 'profile', 'feedback', 'feedback-dashboard'].includes(target) ? target : 'home' })
  const [locale, setLocale] = useState('pt')
  const [places, setPlaces] = useState(() => placesSeed.map(item => ({ ...item, ...verifiedDetails[item.id] })))
  const [businesses, setBusinesses] = useState(() => [...businessesSeed.map(item => ({ ...item, ...verifiedDetails[item.id] })), ...readJSON('turistai-community-businesses', [])])
  const [extraEvents, setExtraEvents] = useState(() => readJSON('turistai-community-events', []))
  const [username, setUsername] = useState(null)
  const [userId, setUserId] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [checkins, setCheckins] = useState([])
  const [activity, setActivity] = useState({})
  const [initialCheckin] = useState(() => new URLSearchParams(window.location.search).get('checkin'))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todos')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [mapOpen, setMapOpen] = useState(() => new URLSearchParams(window.location.search).get('map') === '1')
  const [compareOpen, setCompareOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [saved, setSaved] = useState(() => readJSON('turistai-saved', []))
  const [route, setRoute] = useState(() => readJSON('turistai-route', []))
  const [routeFocus, setRouteFocus] = useState(0)
  const [routeFocusMessage, setRouteFocusMessage] = useState('')
  const [comments, setComments] = useState(() => readJSON('turistai-comments', {}))
  const [commentDraft, setCommentDraft] = useState('')
  const [weather, setWeather] = useState({ label: 'Clima da serra', icon: 'Sun', advice: 'Consulte a previsão antes de sair.' })
  const t = copy[locale]
  const feedbackLabel = locale === 'en' ? 'Rate the app' : locale === 'es' ? 'Evaluar la app' : 'Avaliar o app'
  const closeCompare = useCallback(() => setCompareOpen(false), [])

  useEffect(() => { localStorage.setItem('turistai-saved', JSON.stringify(saved)) }, [saved])
  useEffect(() => { localStorage.setItem('turistai-route', JSON.stringify(route)) }, [route])
  useEffect(() => { localStorage.setItem('turistai-comments', JSON.stringify(comments)) }, [comments])
  useEffect(() => { localStorage.setItem('turistai-community-businesses', JSON.stringify(businesses.filter(item => item.id?.startsWith('community-')))) }, [businesses])
  useEffect(() => { localStorage.setItem('turistai-community-events', JSON.stringify(extraEvents)) }, [extraEvents])
  useEffect(() => {
    if (!db) return
    db.from('experiences').select('*').then(({ data }) => {
      if (!data?.length) return
      setPlaces(current => current.map(place => { const row = data.find(value => value.title === place.title); return row ? { ...place, ...row, photo: place.photo, latitude: place.latitude, longitude: place.longitude, price: row.price_label || place.price, duration: row.duration_label || place.duration } : place }))
    })
    db.from('businesses').select('*').then(({ data }) => {
      if (!data?.length) return
      setBusinesses(current => current.map(business => { const row = data.find(value => value.name === business.name); return row ? { ...business, ...row, title: row.name, location: row.city, photo: business.photo, latitude: business.latitude, longitude: business.longitude, price: row.price_label || business.price, access: row.access_info?.road || business.access } : business }))
    })
  }, [])
  useEffect(() => { fetch('https://api.open-meteo.com/v1/forecast?latitude=-27.815&longitude=-50.326&current=weather_code,temperature_2m').then(response => response.json()).then(data => { const wet = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95].includes(data.current.weather_code); setWeather(wet ? { label: 'Chuva em Lages', icon: 'CloudRain', advice: 'Prefira passeios cobertos.' } : { label: `${Math.round(data.current.temperature_2m)}°C em Lages`, icon: 'Sun', advice: 'Boa hora para explorar.' }) }).catch(() => {}) }, [])
  const all = [...places, ...businesses]
  const visible = useMemo(() => all.filter(item => (page === 'businesses' ? item.kind === 'business' : page === 'places' ? item.kind === 'place' : true) && (category === 'Todos' || item.category === category) && `${item.title} ${item.location} ${item.category}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [places, businesses, page, category, query])
  const recordActivity = async (kind, id) => {
    if (!userId || !db) return
    const databaseKind = { places: 'place', events: 'event', cities: 'city', mapOpens: 'map', routes: 'route', saved: 'saved', feedback: 'feedback' }[kind]
    const targetId = id || (kind === 'routes' ? crypto.randomUUID() : kind === 'mapOpens' ? 'map' : 'survey')
    const { error } = await db.from('user_activity').insert({ user_id: userId, kind: databaseKind, target_id: targetId })
    if (error && error.code !== '23505') return
    setActivity(current => {
      if (kind === 'mapOpens' || kind === 'routes') return { ...current, [kind]: (current[kind] || 0) + (error ? 0 : 1) }
      if (kind === 'feedback') return { ...current, feedback: true }
      const items = current[kind] || []
      return items.includes(targetId) ? current : { ...current, [kind]: [...items, targetId] }
    })
  }
  const switchUser = async next => {
    if (!next) { setUsername(null); setUserId(null); setActivity({}); setCheckins([]); setAuthLoading(false); return }
    setAuthLoading(true)
    setUsername(next.username); setUserId(next.id)
    const [actionsResult, visitsResult] = await Promise.all([db.from('user_activity').select('kind,target_id').eq('user_id', next.id), db.from('visit_checkins').select('seal_id,created_at').eq('user_id', next.id)])
    const progress = { places: [], events: [], cities: [], saved: [], mapOpens: 0, routes: 0, feedback: false }
    for (const row of actionsResult.data || []) {
      if (row.kind === 'place') progress.places.push(row.target_id)
      if (row.kind === 'event') progress.events.push(row.target_id)
      if (row.kind === 'city') progress.cities.push(row.target_id)
      if (row.kind === 'saved') progress.saved.push(row.target_id)
      if (row.kind === 'map') progress.mapOpens++
      if (row.kind === 'route') progress.routes++
      if (row.kind === 'feedback') progress.feedback = true
    }
    setActivity(progress)
    setCheckins((visitsResult.data || []).map(row => ({ sealId: row.seal_id, at: row.created_at })))
    setAuthLoading(false)
  }
  useEffect(() => { if (!db) { setAuthLoading(false); return }; currentTraveler(db).then(switchUser).catch(() => setAuthLoading(false)) }, [])
  useEffect(() => { if (mapOpen) recordActivity('mapOpens') }, [mapOpen, username])
  const showPage = (next, scrollToTop = true) => { setPage(next); setMenuOpen(false); setCategory('Todos'); const url = new URL(window.location.href); url.searchParams.delete('checkin'); if (next === 'home') url.searchParams.delete('page'); else url.searchParams.set('page', next); window.history.replaceState({}, '', url); if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const showProfileSection = section => { showPage('profile'); window.setTimeout(() => document.getElementById(`profile-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80) }
  const toggleSaved = id => { if (!saved.includes(id)) recordActivity('saved', id); setSaved(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]) }
  const addToRoute = item => { const alreadyAdded = route.some(value => value.id === item.id); setRoute(current => current.some(value => value.id === item.id) ? current : [...current, item]); setRouteFocusMessage(alreadyAdded ? 'Esse local já está no roteiro.' : 'Local incluído no roteiro. Confira a parada abaixo.'); setRouteFocus(value => value + 1); setSelected(null); showPage('planner', false) }
  const openPlace = item => { setSelected(item); setCommentDraft(''); recordActivity('places', item.id) }
  const publishComment = () => { const value = commentDraft.trim(); if (!value || !selected) return; setComments(current => ({ ...current, [selected.id]: [...(current[selected.id] || []), { name: 'Viajante', text: value, date: new Date().toLocaleDateString(locale === 'pt' ? 'pt-BR' : locale) }] })); setCommentDraft('') }
  const filteredSaved = all.filter(item => saved.includes(item.id))
  const openPlaceById = id => { const item = all.find(value => value.id === id); if (item) openPlace(item) }
  const addCheckin = async seal => {
    if (!db || !userId) return false
    const { error } = await db.from('visit_checkins').insert({ user_id: userId, seal_id: seal.id })
    if (error && error.code !== '23505') return false
    setCheckins(current => current.some(item => item.sealId === seal.id) ? current : [...current, { sealId: seal.id, at: new Date().toISOString() }])
    return true
  }

  const Photo = ({ item, className = '' }) => <div className={`t-photo ${className} ${item.color || 'sage'}`}>{item.photo ? <img src={item.photo} alt={item.photoNote || item.title} loading="lazy" onError={event => { event.currentTarget.style.display = 'none' }} /> : <Compass size={42} />}{item.photoNote && <span className="t-photo-note">{item.photoNote}</span>}</div>
  const PlaceCard = ({ item, index }) => <article className="t-card" key={item.id}><button className="t-card-image" onClick={() => openPlace(item)} aria-label={`${t.details}: ${item.title}`}>{Photo({ item })}<span className="t-card-number">{String(index + 1).padStart(2, '0')}</span></button><div className="t-card-body"><div className="t-card-kicker"><span>{item.category}</span><button className={saved.includes(item.id) ? 'is-saved' : ''} onClick={() => toggleSaved(item.id)} aria-label={`${t.saved}: ${item.title}`}><Heart size={20} fill={saved.includes(item.id) ? 'currentColor' : 'none'} /></button></div><button className="t-card-title" onClick={() => openPlace(item)}>{item.title}</button><p><MapPin size={14} />{item.location}</p><div className="t-card-foot"><span>{item.price || 'Consultar'}</span><button onClick={() => openPlace(item)}>{t.details}<ArrowRight size={16} /></button></div></div></article>
  const Grid = ({ items }) => items.length ? <div className="t-grid">{items.map((item, index) => PlaceCard({ item, index }))}</div> : <div className="t-empty">{t.none}</div>
  const SearchBar = () => <form className="t-search" onSubmit={event => { event.preventDefault(); showPage('places') }}><Search size={23} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} /><button type="submit">{t.searchButton}<ArrowRight size={18} /></button></form>
  const CatalogTools = () => <div className="t-catalog-tools"><div className="t-catalog-count">{visible.length} {visible.length === 1 ? 'resultado' : 'resultados'}</div><button onClick={() => setFiltersOpen(value => !value)} aria-expanded={filtersOpen}><SlidersHorizontal size={18} />Filtros<ChevronDown size={15} /></button><button onClick={() => setMapOpen(true)}><MapIcon size={18} />{t.map}</button><button onClick={() => setCompareOpen(true)}><Compass size={18} />Comparar locais</button>{filtersOpen && <div className="t-filter-panel"><label>Tipo de experiência<select value={category} onChange={event => setCategory(event.target.value)}><option value="Todos">{t.all}</option>{['Natureza', 'Cultura', 'Gastronomia', 'Hospedagem'].map(value => <option key={value}>{value}</option>)}</select></label><button onClick={() => { setCategory('Todos'); setQuery('') }}>Limpar filtros</button></div>}</div>

  if (page === 'feedback-dashboard') return <div className="t-app"><FeedbackDashboard db={db} /></div>
  if (authLoading) return <div className="t-auth-loading" role="status">Carregando seu perfil...</div>
  if (!username) return <div className="t-app"><AccountPage db={db} username={null} onAuthenticated={switchUser} activity={{}} checkins={[]} /></div>

  return <div className="t-app"><header className="t-header"><div className="t-header-inner"><button className="t-brand" onClick={() => showPage('home')} aria-label="Turistaí, início"><span><Compass size={25} /></span><strong>TURISTAÍ</strong></button><nav className="t-desktop-nav" aria-label="Navegação principal">{[['home', t.home], ['places', t.places], ['businesses', t.businesses], ['profile', t.profile], ['feedback', feedbackLabel]].map(([id, label]) => <button key={id} className={page === id ? 'active' : ''} onClick={() => showPage(id)}>{label}</button>)}</nav><div className="t-header-actions"><button className="t-account-button" onClick={() => showPage('profile')} aria-label={username ? `Perfil de ${username}` : t.profile}>{username ? username[0].toUpperCase() : '◯'}</button><select aria-label="Idioma" value={locale} onChange={event => setLocale(event.target.value)}><option value="pt">PT</option><option value="en">EN</option><option value="es">ES</option></select><button className="t-header-plan" onClick={() => showPage('planner')}><Sparkles size={17} />{t.planner}</button><button className="t-menu-button" onClick={() => setMenuOpen(value => !value)} aria-label="Abrir menu">{menuOpen ? <X /> : <Menu />}</button></div></div>{menuOpen && <nav className="t-mobile-menu">{[['home', t.home], ['places', t.places], ['businesses', t.businesses], ['planner', t.planner], ['profile', t.profile], ['feedback', feedbackLabel]].map(([id, label]) => <button key={id} onClick={() => showPage(id)}>{label}</button>)}</nav>}</header>



  {(page === 'places' || page === 'businesses') && <><section className="t-page-hero"><div><span className="t-eyebrow">TURISTAÍ / SERRA CATARINENSE</span><h1>{page === 'places' ? t.destination : t.businessTitle}</h1><p>{page === 'places' ? t.picksP : t.businessP}</p></div><Compass size={110} strokeWidth={0.8} /></section><div className="t-catalog">{SearchBar()}{CatalogTools()}{Grid({ items: visible })}</div></>}

  {(page === 'home' || page === 'regional') && <RegionalHub places={places} businesses={businesses} extraEvents={extraEvents} onAddBusiness={item => setBusinesses(current => [...current, item])} onAddEvent={item => setExtraEvents(current => [...current, item])} onOpenPlace={openPlace} onOpenEvent={id => recordActivity('events', id)} onOpenCity={id => recordActivity('cities', id)} onGoPassport={() => showProfileSection('passport')} onGoSurvey={() => showPage('feedback')} />}

  {page === 'planner' && <div className="t-planner-wrap"><JourneyLab experiences={places} businesses={businesses} weather={weather} route={route} focusRoute={routeFocus} focusMessage={routeFocusMessage} onGenerated={() => recordActivity('routes')} onRouteChange={setRoute} onOpenPlace={openPlace} onOpenCompare={() => setCompareOpen(true)} /></div>}
  {page === 'profile' && <AccountPage db={db} userId={userId} username={username} onAuthenticated={switchUser} onLogout={async () => { await db.auth.signOut(); switchUser(null) }} activity={activity} checkins={checkins} savedCount={filteredSaved.length} savedContent={filteredSaved.length ? Grid({ items: filteredSaved }) : <div className="t-empty"><Bookmark size={34} /><p>Toque no coração de um lugar para salvá-lo.</p><button onClick={() => showPage('places')}>Explorar lugares <ArrowRight size={17} /></button></div>} passportContent={<Passport embedded checkins={checkins} activity={activity} username={username} onGoAccount={() => showPage('profile')} onCheckin={addCheckin} onOpenPlace={openPlaceById} onGoHub={() => showPage('home')} initialCode={initialCheckin} />} onGoSurvey={() => showPage('feedback')} />}
  {page === 'feedback' && <MvpSurvey db={db} userId={userId} locale={locale} onExplore={() => showPage('home')} onSubmitted={() => recordActivity('feedback')} />}

  <footer className="t-footer"><div><button className="t-brand" onClick={() => showPage('home')}><span><Compass size={22} /></span><strong>TURISTAÍ</strong></button><p>{t.footer}</p></div><div><b>Explore</b><button onClick={() => showPage('places')}>{t.places}</button><button onClick={() => showPage('businesses')}>{t.businesses}</button><button onClick={() => setMapOpen(true)}>{t.map}</button><button onClick={() => showPage('feedback')}>{feedbackLabel}</button></div><div><b>Planeje</b><button onClick={() => showPage('planner')}>{t.planner}</button><button onClick={() => showProfileSection('saved')}>{t.saved}</button></div><small>Protótipo para a Serra Catarinense · Informações de visita devem ser confirmadas com cada local.</small><details className="t-photo-credits"><summary>Créditos das fotografias</summary><a href="https://commons.wikimedia.org/wiki/File:Cascata_do_Avencal_-_Urubici_-_Brasil_(46134213575).jpg" target="_blank" rel="noreferrer">Cascata do Avencal · Rosanetur · CC BY 2.0</a><a href="https://commons.wikimedia.org/wiki/File:Serra_do_Rio_do_Rastro_01.JPG" target="_blank" rel="noreferrer">Serra do Rio do Rastro · DM Luís · CC BY-SA 3.0</a><a href="https://commons.wikimedia.org/wiki/File:Catedral_Diocesana_de_Lages.jpg" target="_blank" rel="noreferrer">Catedral Diocesana · Filipeschaves · CC BY-SA 4.0</a><a href="https://commons.wikimedia.org/wiki/File:Villa_Francioni.JPG" target="_blank" rel="noreferrer">Villa Francioni · Mariospassos · CC BY-SA 3.0</a><a href="https://commons.wikimedia.org/wiki/File:Lages_-_SC.jpg" target="_blank" rel="noreferrer">Centro de Lages · leonir angelo lunard · CC BY 3.0</a><span>Licenças: <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span><a href="/photo-credits.html" target="_blank" rel="noreferrer">Créditos das demais fotografias</a></details></footer>
  <nav className="t-bottom-nav" aria-label="Navegação móvel"><button className={page === 'home' ? 'active' : ''} onClick={() => showPage('home')}><Compass size={21} />{t.home}</button><button className={page === 'places' || page === 'businesses' ? 'active' : ''} onClick={() => showPage('places')}><Search size={21} />{t.searchButton}</button><button className="t-map-fab" onClick={() => setMapOpen(true)} aria-label={t.map}><MapIcon size={23} /></button><button className={page === 'feedback' ? 'active' : ''} onClick={() => showPage('feedback')} aria-label={feedbackLabel}><MessageCircle size={21} />Feedback</button><button className={page === 'profile' ? 'active' : ''} onClick={() => showPage('profile')}><UserRound size={21} />{t.profile}</button></nav>

  {selected && <div className="t-overlay" onClick={() => setSelected(null)}><section className="t-detail" role="dialog" aria-modal="true" aria-label={selected.title} onClick={event => event.stopPropagation()}><button className="t-close" onClick={() => setSelected(null)} aria-label={t.close}><X /></button>{Photo({ item: selected, className: 't-detail-photo' })}<div className="t-detail-content"><span className="t-eyebrow">{selected.category} · {selected.location}</span><h2>{selected.title}</h2><p>{selected.description}</p><div className="t-facts"><span><Clock3 size={17} />{selected.duration}</span><span><Wallet size={17} />{selected.price || 'Consultar'}</span><span><MapPin size={17} />{selected.location}</span></div><div className="t-info"><h3>Horários de funcionamento</h3><p>{selected.hours || 'Horário ainda não confirmado para este local. Consulte o responsável antes da visita.'}</p>{selected.hoursSource && <a className="t-info-source" href={selected.hoursSource} target="_blank" rel="noreferrer">Conferir horário na fonte oficial <ArrowRight size={14} /></a>}</div><div className="t-info"><h3>{t.access}</h3><p><strong>{selected.address || selected.location}</strong></p><p>{selected.access || 'Consulte as condições de acesso antes de viajar.'}</p><a className="t-directions-link" href={locationUrl(selected)} target="_blank" rel="noreferrer"><MapPin size={17} />{hasRouteDestination(selected) ? 'Traçar rota até o local' : 'Buscar localização no mapa'} <ArrowRight size={16} /></a><small className="t-directions-note">{selected.address ? 'A rota usa o endereço informado. Confirme a entrada e as condições de acesso antes de sair.' : hasRoutePoint(selected) ? 'A rota usa o ponto indicado no projeto. Confirme a entrada antes de sair.' : 'A posição exata não foi confirmada no projeto. Confira o endereço com o local antes de sair.'}</small>{hasRoutePoint(selected) && <small className="t-directions-note">Ponto indicado: {Number(selected.latitude).toFixed(5)}, {Number(selected.longitude).toFixed(5)}</small>}</div>{selected.kind === 'business' && <div className="t-info"><h3>Contato e reservas</h3>{directContactUrl(selected) ? <a className="t-directions-link" href={directContactUrl(selected)} target="_blank" rel="noreferrer"><MessageCircle size={17} />{selected.contactLabel || 'Falar com o estabelecimento'} <ArrowRight size={16} /></a> : <p>Contato direto ainda não informado pelo estabelecimento.</p>}{selected.contactNote && <small className="t-directions-note">{selected.contactNote}</small>}</div>}<div className="t-info"><h3>{t.amenities}</h3><div className="t-amenities">{selected.amenities?.length ? selected.amenities.map(value => <span key={value}><Check size={15} />{value}</span>) : <span>Consulte o estabelecimento.</span>}</div></div><div className="t-info"><h3>{t.comments}</h3>{comments[selected.id]?.length ? comments[selected.id].map((comment, index) => <article className="t-comment" key={index}><strong>{comment.name}</strong><small>{comment.date}</small><p>{comment.text}</p></article>) : <p>Seja a primeira pessoa a comentar sobre este local.</p>}<div className="t-comment-form"><textarea value={commentDraft} onChange={event => setCommentDraft(event.target.value)} placeholder={t.commentPlaceholder} aria-label={t.commentPlaceholder} /><button onClick={publishComment} disabled={!commentDraft.trim()}><MessageCircle size={16} />{t.publish}</button></div></div><div className="t-detail-actions"><button onClick={() => toggleSaved(selected.id)} className={saved.includes(selected.id) ? 'is-saved' : ''}><Heart size={18} fill={saved.includes(selected.id) ? 'currentColor' : 'none'} />{t.saved}</button><button onClick={() => addToRoute(selected)}><Plus size={18} />{route.some(item => item.id === selected.id) ? 'Ver no roteiro' : t.add}</button></div></div></section></div>}
  {mapOpen && <div className="t-map-overlay"><div className="t-map-heading"><div><span className="t-eyebrow">SERRA CATARINENSE</span><h2>{all.length} locais no mapa</h2><p>Abra um marcador para ver o perfil e planejar sua visita.</p></div><button onClick={() => setMapOpen(false)} aria-label={t.close}><X /></button></div><MapContainer center={[-28.08, -49.75]} zoom={9} zoomControl={false} scrollWheelZoom={true}><ZoomControl position="bottomright" /><TileLayer attribution="© OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{all.filter(item => item.latitude && item.longitude).map(item => <Marker key={item.kind + item.id} position={[Number(item.latitude), Number(item.longitude)]} icon={markerIcon(item)}><Popup><strong>{item.title}</strong><br />{item.location}{item.approximate && <><br />Posição aproximada; confirme o endereço.</>}<br /><button onClick={() => { setMapOpen(false); openPlace(item) }}>{t.details} →</button></Popup></Marker>)}</MapContainer></div>}
  <CompareDialog open={compareOpen} places={all} route={route} onClose={closeCompare} onOpenPlace={item => { setCompareOpen(false); openPlace(item) }} onAddToRoute={item => setRoute(current => current.some(value => value.id === item.id) ? current : [...current, item])} />
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
