export const municipalities = [
  { id: 'lages', name: 'Lages', identity: 'Cultura serrana, história e gastronomia', photo: '/images/centro-lages.jpg', color: '#b86b4a', coordinates: [-27.815, -50.326] },
  { id: 'urubici', name: 'Urubici', identity: 'Cachoeiras, montanhas e trilhas', photo: '/images/avencal-wide.jpg', color: '#527b6b', coordinates: [-28.015, -49.592] },
  { id: 'sao-joaquim', name: 'São Joaquim', identity: 'Vinhedos de altitude e frio da serra', photo: '/images/villa-francioni.jpg', color: '#9c6a62', coordinates: [-28.294, -49.932] },
  { id: 'bom-jardim', name: 'Bom Jardim da Serra', identity: 'Cânions e Serra do Rio do Rastro', photo: '/images/serra-do-rio-do-rastro.jpg', color: '#9b794f', coordinates: [-28.336, -49.629] },
  { id: 'anita-garibaldi', name: 'Anita Garibaldi', identity: 'Município da Serra Catarinense' },
  { id: 'bocaina-do-sul', name: 'Bocaina do Sul', identity: 'Município da Serra Catarinense' },
  { id: 'bom-retiro', name: 'Bom Retiro', identity: 'Município da Serra Catarinense' },
  { id: 'campo-belo-do-sul', name: 'Campo Belo do Sul', identity: 'Município da Serra Catarinense' },
  { id: 'capao-alto', name: 'Capão Alto', identity: 'Município da Serra Catarinense' },
  { id: 'cerro-negro', name: 'Cerro Negro', identity: 'Município da Serra Catarinense' },
  { id: 'correia-pinto', name: 'Correia Pinto', identity: 'Município da Serra Catarinense' },
  { id: 'otacilio-costa', name: 'Otacílio Costa', identity: 'Município da Serra Catarinense' },
  { id: 'painel', name: 'Painel', identity: 'Município da Serra Catarinense' },
  { id: 'palmeira', name: 'Palmeira', identity: 'Município da Serra Catarinense' },
  { id: 'ponte-alta', name: 'Ponte Alta', identity: 'Município da Serra Catarinense' },
  { id: 'rio-rufino', name: 'Rio Rufino', identity: 'Município da Serra Catarinense' },
  { id: 'sao-jose-do-cerrito', name: 'São José do Cerrito', identity: 'Município da Serra Catarinense' },
  { id: 'urupema', name: 'Urupema', identity: 'Município da Serra Catarinense' },
]

export const regionalEvents = [
  { id: 'festa-pinhao', name: 'Festa do Pinhão', municipalityId: 'lages', kind: 'Cultura e gastronomia', description: 'Uma celebração da cultura serrana. Confira datas, programação e ingressos nos canais oficiais antes de viajar.', status: 'Programação a confirmar', sealId: 'event-pinhao', relatedCategory: 'Gastronomia' },
  { id: 'vindima-altitude', name: 'Vindima de Altitude', municipalityId: 'sao-joaquim', kind: 'Enoturismo', description: 'Experiências ligadas à colheita e aos vinhos de altitude. Consulte cada vinícola para confirmar visitas e valores.', status: 'Programação a confirmar', sealId: 'event-vindima', relatedCategory: 'Gastronomia' },
]

export const seals = [
  { id: 'city-lages', category: 'municipality', title: 'Lages', subtitle: 'Campos e cultura serrana', municipalityId: 'lages', symbol: 'L', color: '#b86b4a' },
  { id: 'city-urubici', category: 'municipality', title: 'Urubici', subtitle: 'Entre montanhas e cachoeiras', municipalityId: 'urubici', symbol: 'U', color: '#527b6b' },
  { id: 'city-sao-joaquim', category: 'municipality', title: 'São Joaquim', subtitle: 'Terra dos vinhos de altitude', municipalityId: 'sao-joaquim', symbol: 'SJ', color: '#9c6a62' },
  { id: 'city-bom-jardim', category: 'municipality', title: 'Bom Jardim da Serra', subtitle: 'Porta dos cânions', municipalityId: 'bom-jardim', symbol: 'BJ', color: '#9b794f' },
  { id: 'event-pinhao', category: 'event', title: 'Festa do Pinhão', subtitle: 'Edição de demonstração', municipalityId: 'lages', symbol: '✦', color: '#bb6849' },
  { id: 'event-vindima', category: 'event', title: 'Vindima de Altitude', subtitle: 'Edição de demonstração', municipalityId: 'sao-joaquim', symbol: '✧', color: '#956376' },
  { id: 'exp-avencal', category: 'experience', title: 'Cascata do Avencal', subtitle: 'Natureza em Urubici', municipalityId: 'urubici', placeId: 'demo-salto', symbol: 'A', color: '#5b867c' },
  { id: 'exp-vinho', category: 'experience', title: 'Vinhos de altitude', subtitle: 'Sabores de São Joaquim', municipalityId: 'sao-joaquim', placeId: 'villa-francioni', symbol: 'V', color: '#916572' },
  { id: 'exp-rastro', category: 'experience', title: 'Serra do Rio do Rastro', subtitle: 'Paisagem de Bom Jardim', municipalityId: 'bom-jardim', placeId: 'demo-mirante', symbol: 'R', color: '#9b794f' },
  { id: 'achievement-first', category: 'achievement', title: 'Primeiro carimbo', subtitle: 'Registre sua primeira visita', symbol: '01', color: '#d66b46', threshold: 1 },
  { id: 'achievement-three-cities', category: 'achievement', title: 'Pela Serra', subtitle: 'Conheça três municípios', symbol: '03', color: '#537d75', threshold: 3 },
  { id: 'achievement-five-stops', category: 'achievement', title: 'Explorador regional', subtitle: 'Registre cinco visitas', symbol: '05', color: '#a4744b', threshold: 5 },
  { id: 'action-first-login', category: 'achievement', title: 'Primeiros passos', subtitle: 'Crie seu perfil de viajante', symbol: 'EU', color: '#567d73' },
  { id: 'action-curious', category: 'achievement', title: 'Olhar curioso', subtitle: 'Abra três perfis de locais', symbol: '03', color: '#ba7650' },
  { id: 'action-agenda', category: 'achievement', title: 'Na agenda', subtitle: 'Conheça um evento regional', symbol: 'EV', color: '#9e6d78' },
  { id: 'action-map', category: 'achievement', title: 'Pelo mapa', subtitle: 'Explore os pontos no mapa', symbol: 'MP', color: '#578181' },
  { id: 'action-saved', category: 'achievement', title: 'Meu caderno', subtitle: 'Salve dois locais para depois', symbol: '02', color: '#aa7954' },
  { id: 'action-route', category: 'achievement', title: 'Roteirista', subtitle: 'Monte um roteiro no app', symbol: 'RT', color: '#647d58' },
  { id: 'action-feedback', category: 'achievement', title: 'Voz da Serra', subtitle: 'Envie sua avaliação do MVP', symbol: '★', color: '#b96b4e' },
]

export const sealCategories = [
  { id: 'municipality', label: 'Municípios', description: 'Um símbolo de cada cidade visitada.' },
  { id: 'event', label: 'Eventos', description: 'Memórias de festas e programações regionais.' },
  { id: 'experience', label: 'Experiências', description: 'Paisagens, sabores e passeios vividos.' },
  { id: 'achievement', label: 'Conquistas', description: 'Marcos da sua jornada pela Serra.' },
]

const timeWindow = 10 * 60 * 1000
const checksum = value => {
  let hash = 2166136261
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(36).toUpperCase().slice(0, 5)
}

export function makeCheckinCode(sealId, now = Date.now()) {
  const windowId = Math.floor(now / timeWindow).toString(36).toUpperCase()
  return `TR-${sealId.toUpperCase()}-${windowId}-${checksum(`${sealId}:${windowId}:turistai-demo`)}`
}

export function checkinFromInput(input, now = Date.now()) {
  let code = String(input || '').trim()
  try { code = new URL(code).searchParams.get('checkin') || code } catch { /* manual code */ }
  const match = /^TR-([A-Z0-9-]+)-([A-Z0-9]+)-([A-Z0-9]+)$/i.exec(code)
  if (!match) return { error: 'Código inválido. Confira o QR do parceiro.' }
  const sealId = match[1].toLowerCase()
  const seal = seals.find(item => item.id === sealId && item.category !== 'achievement')
  if (!seal) return { error: 'Este selo não está cadastrado no passaporte.' }
  const windowId = match[2].toUpperCase()
  const current = Math.floor(now / timeWindow)
  const issued = Number.parseInt(windowId, 36)
  if (!Number.isFinite(issued) || issued > current || issued < current - 1) return { error: 'Este QR expirou. Peça um novo código ao parceiro.' }
  if (match[3].toUpperCase() !== checksum(`${sealId}:${windowId}:turistai-demo`)) return { error: 'Código não reconhecido. Confira o QR do parceiro.' }
  return { seal }
}

export function achievedSeals(checkins, activity = {}, isLoggedIn = false) {
  const earned = new Set(checkins.map(item => item.sealId))
  const cities = seals.filter(item => item.category === 'municipality' && earned.has(item.id)).length
  return {
    'achievement-first': checkins.length >= 1,
    'achievement-three-cities': cities >= 3,
    'achievement-five-stops': checkins.length >= 5,
    'action-first-login': isLoggedIn,
    'action-curious': (activity.places || []).length >= 3,
    'action-agenda': (activity.events || []).length >= 1,
    'action-map': (activity.mapOpens || 0) >= 1,
    'action-saved': (activity.saved || []).length >= 2,
    'action-route': (activity.routes || 0) >= 1,
    'action-feedback': !!activity.feedback,
  }
}
