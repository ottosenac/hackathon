import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const createSupabase = (visitorKey) =>
  url && key ? createClient(url, key, { global: { headers: { 'x-visitor-key': visitorKey } } }) : null

export const demoExperiences = [
  { id: 'demo-salto', title: 'Cachoeira do Salto', category: 'Natureza', location: 'Urubici, SC', distance: '8,4 km', duration: '2–3 h', price: 'R$ 15', rating: 4.9, reviews: 126, status: 'Aberto agora', icon: 'Waves', colors: 'cyan, teal', description: 'Uma pausa entre pedras, água cristalina e mata nativa.' },
  { id: 'demo-cafe', title: 'Café das Araucárias', category: 'Gastronomia', location: 'São Joaquim, SC', distance: '2,1 km', duration: '1 h', price: 'R$ 22–45', rating: 4.8, reviews: 59, status: 'Queridinho local', icon: 'Coffee', colors: 'amber, orange', description: 'Café especial, pinhão e receitas que contam histórias da serra.' },
  { id: 'demo-raizes', title: 'Ateliê Raízes', category: 'Cultura', location: 'São Joaquim, SC', distance: '4,7 km', duration: '1–2 h', price: 'Gratuito', rating: 4.7, reviews: 41, status: 'Hoje, 14h–18h', icon: 'Palette', colors: 'violet, rose', description: 'Cerâmica, arte e encontros com quem preserva saberes locais.' },
  { id: 'demo-mirante', title: 'Mirante da Serra', category: 'Natureza', location: 'Bom Jardim da Serra, SC', distance: '10,2 km', duration: '1 h', price: 'Gratuito', rating: 4.9, reviews: 84, status: 'Pôr do sol às 18h', icon: 'Mountain', colors: 'sky, amber', description: 'Um ângulo aberto para ver a serra mudar de cor.' }
]

export const demoGuides = [
  { id: 'guide-marina', name: 'Marina Varela', city: 'São Joaquim, SC', rating: 4.9, reviews: 48, price: 'A partir de R$ 180', verified: true, niches: ['Ecoturismo', 'Turismo cultural'], languages: ['PT', 'EN', 'ES'], specialties: ['Trilhas leves', 'Fotografia', 'Famílias'] },
  { id: 'guide-carlos', name: 'Carlos Vieira', city: 'Urubici, SC', rating: 4.8, reviews: 31, price: 'A partir de R$ 220', verified: true, niches: ['Aventura', 'Ecoturismo'], languages: ['PT', 'ES'], specialties: ['Cachoeiras', '4x4', 'Aves'] }
]

export const demoBusinesses = [
  { id: 'business-pousada', name: 'Pousada Araucária', category: 'Hospedagem', city: 'São Joaquim, SC', rating: 4.8, reviews: 76, price: 'A partir de R$ 260', verified: true, amenities: ['Wi‑Fi', 'Café da manhã', 'Vista para a serra', 'Estacionamento'], access: 'Asfalto até a entrada' },
  { id: 'business-cafe', name: 'Café das Araucárias', category: 'Gastronomia', city: 'São Joaquim, SC', rating: 4.8, reviews: 59, price: 'R$ 22–45', verified: true, amenities: ['Wi‑Fi', 'Vegetariano', 'Pet friendly'], access: 'Centro, acesso asfaltado' }
]
