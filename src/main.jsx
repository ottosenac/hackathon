import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as Icon from 'lucide-react'
import { createSupabase, demoExperiences, demoGuides, demoBusinesses } from './lib'
import './styles.css'
import './catalog.css'

const visitorKey = localStorage.getItem('trilha-visitor') || crypto.randomUUID()
localStorage.setItem('trilha-visitor', visitorKey)
const db = createSupabase(visitorKey)

const IconByName = ({ name, size = 20, ...props }) => {
  const Component = Icon[name] || Icon.MapPin
  return <Component size={size} {...props} />
}
const gradient = (colors) => ({ background: 'linear-gradient(140deg, var(--' + colors.split(', ')[0] + '), var(--' + colors.split(', ')[1] + '))' })

function App() {
  const [tab, setTab] = useState('explore')
  const [experiences, setExperiences] = useState(demoExperiences)
  const [guides, setGuides] = useState(demoGuides)
  const [businesses, setBusinesses] = useState(demoBusinesses)
  const [locale, setLocale] = useState('pt')
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('trilha-saved') || '[]'))
  const [route, setRoute] = useState(() => JSON.parse(localStorage.getItem('trilha-route') || '[]'))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todos')
  const [selected, setSelected] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    if (!db) return
    db.from('experiences').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      if (data?.length) setExperiences(data.map(row => ({ ...row, price: row.price_label, duration: row.duration_label, status: row.status_label, colors: 'cyan, teal', icon: 'MapPin', reviews: 0 })))
    })
    db.from('saved_experiences').select('experience_id').eq('visitor_key', visitorKey).then(({ data }) => {
      if (data) setSaved(data.map(row => row.experience_id))
    })
    db.from('guides').select('*').then(({ data }) => { if (data?.length) setGuides(data.map(row => ({ id: row.id, name: row.name, city: row.city, rating: row.rating, reviews: row.review_count, price: 'From R$ ' + row.price_from, verified: row.verified, niches: row.niches, languages: row.languages.map(x => x === 'Portugues' ? 'PT' : x === 'Espanol' ? 'ES' : 'EN'), specialties: row.specialties }))) })
    db.from('businesses').select('*').then(({ data }) => { if (data?.length) setBusinesses(data.map(row => ({ id: row.id, name: row.name, category: row.category, city: row.city, rating: row.rating, reviews: row.review_count, price: row.price_label, verified: row.verified, amenities: row.amenities, access: row.access_info?.road }))) })
  }, [])
  useEffect(() => localStorage.setItem('trilha-saved', JSON.stringify(saved)), [saved])
  useEffect(() => localStorage.setItem('trilha-route', JSON.stringify(route)), [route])
  const filtered = useMemo(() => experiences.filter(item => (category === 'Todos' || item.category === category) && (item.title + ' ' + item.location).toLowerCase().includes(query.toLowerCase())), [experiences, category, query])
  async function toggleSaved(id) {
    const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id]
    setSaved(next)
    if (!db) return
    if (next.includes(id)) await db.from('saved_experiences').upsert({ visitor_key: visitorKey, experience_id: id }, { onConflict: 'visitor_key,experience_id' })
    else await db.from('saved_experiences').delete().eq('visitor_key', visitorKey).eq('experience_id', id)
  }
  function addToRoute(item) { if (!route.some(value => value.id === item.id)) setRoute([...route, item]); setSelected(null); setTab('route') }

  const labels = { pt: { explore: 'Explorar', guides: 'Guias', route: 'Roteiro', saved: 'Salvos', profile: 'Perfil', catalog: 'Catálogo local', public: 'Pontos públicos', business: 'Empresas locais', guide: 'Guias credenciados' }, en: { explore: 'Explore', guides: 'Guides', route: 'Route', saved: 'Saved', profile: 'Profile', catalog: 'Local catalog', public: 'Public sights', business: 'Local businesses', guide: 'Certified guides' }, es: { explore: 'Explorar', guides: 'Guías', route: 'Ruta', saved: 'Guardados', profile: 'Perfil', catalog: 'Catálogo local', public: 'Sitios públicos', business: 'Empresas locales', guide: 'Guías acreditados' } }
  const t = labels[locale]
  const Header = () => <header className="header"><div className="brand-lockup"><div className="brand-mark"><Icon.MapPinned size={21} /></div><div><small>TRILHA LOCAL</small><strong>São Joaquim, SC</strong></div></div><div className="header-actions"><select value={locale} onChange={e => setLocale(e.target.value)} aria-label="Idioma"><option value="pt">PT</option><option value="en">EN</option><option value="es">ES</option></select><button className="icon-button" aria-label="Notificações"><Icon.Bell size={19} /></button></div></header>
  const ExperienceImage = ({ item, large = false }) => <div className={'experience-image ' + (large ? 'large' : '')} style={gradient(item.colors || 'cyan, teal')}><div className="sun"></div><span className="status-pill"><IconByName name={item.icon} size={14} />{item.status}</span></div>
  const Card = ({ item }) => <article className="experience-card" onClick={() => setSelected(item)}><ExperienceImage item={item} /><div className="card-content"><div className="card-heading"><div><small>{item.category} · {item.location}</small><h3>{item.title}</h3></div><button className={'save ' + (saved.includes(item.id) ? 'saved' : '')} onClick={(event) => { event.stopPropagation(); toggleSaved(item.id) }} aria-label="Salvar experiência"><Icon.Heart size={19} fill={saved.includes(item.id) ? 'currentColor' : 'none'} /></button></div><div className="metadata"><span><Icon.Star size={15} fill="currentColor" />{item.rating || 'Novo'} <em>· {item.duration}</em></span><b>{item.price}</b></div></div></article>
  const EmptyRoute = () => <div className="empty-route"><div><Icon.Route size={28} /></div><h2>Ainda sem paradas</h2><p>Salve um lugar ou descubra uma experiência para começar.</p><button className="primary" onClick={() => setTab('explore')}>Explorar lugares</button></div>

  function Explore() { return <><Header /><section className="hero"><p>Bom dia, Otto</p><h1>Qual descoberta combina com seu dia?</h1><label className="search"><Icon.Search size={20} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Busque por lugar, sabor ou vibe" /></label><div className="chips">{['Todos', 'Natureza', 'Gastronomia', 'Cultura'].map(name => <button onClick={() => setCategory(name)} className={category === name ? 'active' : ''} key={name}>{name}</button>)}</div></section><section className="list-section"><div className="section-heading"><div><small>PARA EXPLORAR HOJE</small><h2>Perto de você</h2></div><button>Ver mapa</button></div><div className="cards">{filtered.map(item => <Card key={item.id} item={item} />)}{!filtered.length && <div className="empty">Nada encontrado por aqui. Tente outra busca.</div>}</div></section></> }
  function Route() { return <><Header /><section className="route-screen"><p>Seu dia em movimento</p><h1>Meu roteiro</h1>{route.length === 0 ? <EmptyRoute /> : <><div className="route-map"><div className="route-pin"><Icon.Navigation size={19} /></div><span>{route.length} paradas · {route.length * 18} min</span></div><div className="stops">{route.map((item, index) => <div className="stop" key={item.id}><b>{index + 1}</b><div><strong>{item.title}</strong><small>{item.duration} · {item.price}</small></div><button onClick={() => setRoute(route.filter(value => value.id !== item.id))} aria-label="Remover"><Icon.X size={18} /></button></div>)}</div><button className="primary"><Icon.Navigation size={18} />Iniciar navegação</button></>}</section></> }
  function Saved() { const items = experiences.filter(item => saved.includes(item.id)); return <><Header /><section className="saved-screen"><p>Para lembrar depois</p><h1>Meus salvos</h1>{items.length ? <div className="saved-list">{items.map(item => <button key={item.id} onClick={() => setSelected(item)}><div style={gradient(item.colors || 'cyan, teal')} /><span><strong>{item.title}</strong><small>{item.category} · {item.location}</small></span><Icon.ChevronRight /></button>)}</div> : <div className="empty-route"><div><Icon.Heart size={28} /></div><h2>Seu mapa de desejos começa aqui.</h2><p>Toque no coração de uma experiência para guardar.</p></div>}</section></> }
  function Guides() { return <><Header /><section className="saved-screen"><p>{t.catalog}</p><h1>{t.guide}</h1><p className="catalog-intro">Encontre quem conhece o território, fala seu idioma e combina com o seu estilo de viagem.</p><div className="guide-list">{guides.map(guide => <article className="guide-card" key={guide.id}><div className="guide-avatar">{guide.name.split(' ').map(x => x[0]).join('')}</div><div className="guide-main"><div className="guide-name"><h2>{guide.name}</h2>{guide.verified && <Icon.BadgeCheck size={18} />}</div><small><Icon.MapPin size={13} />{guide.city} · <Icon.Star size={13} />{guide.rating} ({guide.reviews})</small><div className="tag-list">{guide.niches.map(tag => <span key={tag}>{tag}</span>)}</div><div className="guide-languages">{guide.languages.map(lang => <b key={lang}>{lang}</b>)}</div><p>{guide.specialties.join(' · ')}</p><button className="contact-guide"><Icon.MessageCircle size={16} />Ver perfil e contactar</button></div></article>)}</div><h2 className="catalog-heading">{t.business}</h2><div className="business-list">{businesses.map(item => <article className="business-card" key={item.id}><div className="business-symbol"><Icon.Building2 size={21} /></div><div><small>{item.category} · {item.city}</small><h3>{item.name} {item.verified && <Icon.BadgeCheck size={16} />}</h3><p><Icon.Star size={14} fill="currentColor" /> {item.rating} ({item.reviews}) · {item.price}</p><div className="amenities">{item.amenities?.map(x => <span key={x}>{x}</span>)}</div><em><Icon.CarFront size={14} />{item.access}</em></div></article>)}</div><h2 className="catalog-heading">{t.public}</h2><p className="catalog-intro">Informações práticas: acesso, estrada, estrutura, custo e o que você pode encontrar no local.</p></section></> }
  function Profile() { return <><Header /><section className="profile"><div className="profile-top"><div>OC</div><span><h1>Otto Campos</h1><p>Viajante explorador</p></span></div><button className="preference" onClick={() => setProfileOpen(true)}><span><b>Ajustar meu perfil de viagem</b><small>Interesses, ritmo e orçamento</small></span><Icon.SlidersHorizontal /></button></section></> }
  const pages = { explore: <Explore />, guides: <Guides />, route: <Route />, saved: <Saved />, profile: <Profile /> }
  return <main className="app">{pages[tab]}<nav className="bottom-nav">{[['explore', Icon.Compass, t.explore], ['guides', Icon.UsersRound, t.guides], ['route', Icon.Route, t.route], ['saved', Icon.Heart, t.saved], ['profile', Icon.UserRound, t.profile]].map(([name, Component, label]) => <button key={name} onClick={() => setTab(name)} className={tab === name ? 'nav-active' : ''}><Component size={20} />{label}</button>)}</nav>
  {selected && <div className="overlay" onClick={() => setSelected(null)}><section className="sheet" onClick={event => event.stopPropagation()}><ExperienceImage item={selected} large /><div className="sheet-content"><button className="close" onClick={() => setSelected(null)}><Icon.X /></button><small>{selected.category} · {selected.location}</small><h2>{selected.title}</h2><p>{selected.description}</p><div className="facts"><span><Icon.Clock size={17} />{selected.duration}</span><span><Icon.Star size={17} />{selected.rating || 'Novo'}</span><span><Icon.WalletCards size={17} />{selected.price}</span></div><div className="sheet-actions"><button className={'save ' + (saved.includes(selected.id) ? 'saved' : '')} onClick={() => toggleSaved(selected.id)}><Icon.Heart fill={saved.includes(selected.id) ? 'currentColor' : 'none'} /></button><button className="primary" onClick={() => addToRoute(selected)}><Icon.Plus size={19} />Adicionar ao roteiro</button></div></div></section></div>}
  {profileOpen && <div className="overlay"><section className="preferences"><div className="handle"></div><h2>Sua viagem, seu jeito</h2><p>Escolha o que importa hoje.</p><div>{['Natureza', 'Sabores locais', 'Cultura', 'Pouco gasto'].map(value => <button key={value}>{value}</button>)}</div><button className="primary" onClick={() => setProfileOpen(false)}>Salvar preferências</button></section></div>}</main>
}
createRoot(document.getElementById('root')).render(<App />)
