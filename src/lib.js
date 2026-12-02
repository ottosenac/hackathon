import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const createSupabase = (visitorKey) =>
  url && key ? createClient(url, key, { global: { headers: { 'x-visitor-key': visitorKey } } }) : null

export const demoExperiences = [
  { id: 'demo-salto', title: 'Cascata do Avencal', category: 'Natureza', location: 'Urubici, SC', distance: '8,4 km', duration: '2–3 h', price: 'R$ 15', rating: 4.9, reviews: 126, status: 'Aberto agora', icon: 'Waves', colors: 'cyan, teal', latitude: -28.010, longitude: -49.578, photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Cascata_do_Avencal-_Urubici-_SC_02.jpg/2048px-Cascata_do_Avencal-_Urubici-_SC_02.jpg', description: 'Uma queda d’água emblemática da Serra Catarinense, entre pedras e mata nativa.', access: '4 km de estrada de chão; trilha leve de cerca de 20 min', amenities: ['Estacionamento', 'Banheiro', 'Mirante', 'Vista para a cachoeira'] },
  { id: 'demo-cafe', title: 'Café das Araucárias', category: 'Gastronomia', location: 'São Joaquim, SC', distance: '2,1 km', duration: '1 h', price: 'R$ 22–45', rating: 4.8, reviews: 59, status: 'Queridinho local', icon: 'Coffee', colors: 'amber, orange', latitude: -28.294, longitude: -49.932, description: 'Café especial, pinhão e receitas que contam histórias da serra.', access: 'Centro, acesso asfaltado', amenities: ['Wi‑Fi', 'Opções vegetarianas', 'Pet friendly'] },
  { id: 'demo-raizes', title: 'Vinícola de Altitude', category: 'Gastronomia', location: 'São Joaquim, SC', distance: '4,7 km', duration: '1–2 h', price: 'Consultar', rating: 4.7, reviews: 41, status: 'Hoje, 10h–17h', icon: 'Wine', colors: 'violet, rose', latitude: -28.295, longitude: -49.935, photo: 'https://cdn.api.wine-locals.com/guide/images/Bassetti_10_8d015fcb04.jpg', description: 'Vinhedos de altitude, degustações e paisagem da serra.', access: 'Acesso rural; confirme condições após chuva', amenities: ['Degustação', 'Estacionamento', 'Vista para os vinhedos'] },
  { id: 'demo-mirante', title: 'Serra do Rio do Rastro', category: 'Natureza', location: 'Bom Jardim da Serra, SC', distance: '10,2 km', duration: '1 h', price: 'Gratuito', rating: 4.9, reviews: 84, status: 'Confira neblina antes de sair', icon: 'Mountain', colors: 'sky, amber', latitude: -28.394, longitude: -49.545, photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Serra_do_Rio_do_Rastro_01.JPG/1280px-Serra_do_Rio_do_Rastro_01.JPG', description: 'Mirantes e curvas que pedem direção cuidadosa e clima favorável.', access: 'Rodovia asfaltada; risco de neblina e chuva', amenities: ['Mirante', 'Estacionamento', 'Vista panorâmica'] }
]

export const demoGuides = [
  { id: 'guide-marina', name: 'Marina Varela', city: 'São Joaquim, SC', latitude: -28.294, longitude: -49.932, rating: 4.9, reviews: 48, price: 'A partir de R$ 180', verified: true, niches: ['Ecoturismo', 'Turismo cultural'], languages: ['PT', 'EN', 'ES'], specialties: ['Trilhas leves', 'Fotografia', 'Famílias'] },
  { id: 'guide-carlos', name: 'Carlos Vieira', city: 'Urubici, SC', latitude: -28.015, longitude: -49.592, rating: 4.8, reviews: 31, price: 'A partir de R$ 220', verified: true, niches: ['Aventura', 'Ecoturismo'], languages: ['PT', 'ES'], specialties: ['Cachoeiras', '4x4', 'Aves'] }
]

export const demoBusinesses = [
  { id: 'business-pousada', name: 'Pousada Araucária', category: 'Hospedagem', city: 'São Joaquim, SC', latitude: -28.289, longitude: -49.935, rating: 4.8, reviews: 76, price: 'A partir de R$ 260', verified: true, amenities: ['Wi‑Fi', 'Café da manhã', 'Vista para a serra', 'Estacionamento'], access: 'Asfalto até a entrada' },
  { id: 'business-cafe', name: 'Café das Araucárias', category: 'Gastronomia', city: 'Lages, SC', latitude: -27.815, longitude: -50.326, rating: 4.8, reviews: 59, price: 'R$ 22–45', verified: true, amenities: ['Wi‑Fi', 'Vegetariano', 'Pet friendly'], access: 'Centro, acesso asfaltado' }
]
