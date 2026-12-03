import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, Check, Compass, MapPin, Plus, X } from 'lucide-react'
import './compare-dialog.css'

const title = item => item.title || item.name
const city = item => item.location || item.city || 'Serra Catarinense'

export default function CompareDialog({ open, places, route, onClose, onOpenPlace, onAddToRoute }) {
  const [firstId, setFirstId] = useState('')
  const [secondId, setSecondId] = useState('')
  const [notice, setNotice] = useState('')
  const closeRef = useRef(null)
  const first = places.find(item => String(item.id) === firstId)
  const second = places.find(item => String(item.id) === secondId)

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  const selection = (label, value, onChange, otherId) => <label className="compare-select"><span>{label}</span><select value={value} onChange={event => { onChange(event.target.value); setNotice('') }}><option value="">Escolha um local</option>{places.map(item => <option key={item.id} value={item.id} disabled={String(item.id) === otherId}>{title(item)} · {city(item)}</option>)}</select></label>
  const card = item => <article className="compare-place" key={item.id}><div className="compare-photo">{item.photo ? <img src={item.photo} alt={item.photoNote || title(item)} /> : <Compass size={38} />}</div><div className="compare-place-body"><span className="compare-category">{item.category}</span><h3>{title(item)}</h3><p className="compare-city"><MapPin size={15} />{city(item)}</p><dl><div><dt>Valor</dt><dd>{item.price || 'Consulte o local'}</dd></div><div><dt>Acesso</dt><dd>{item.access || 'Informação não cadastrada'}</dd></div><div><dt>Estrutura</dt><dd>{item.amenities?.length ? item.amenities.slice(0, 4).join(' · ') : 'Informação não cadastrada'}</dd></div></dl><div className="compare-actions"><button onClick={() => onOpenPlace(item)}>Ver perfil <ArrowRight size={15} /></button><button onClick={() => { onAddToRoute(item); setNotice(`${title(item)} adicionado ao roteiro.`) }} disabled={route.some(value => value.id === item.id)}>{route.some(value => value.id === item.id) ? <><Check size={15} /> No roteiro</> : <><Plus size={15} /> Adicionar</>}</button></div></div></article>

  return createPortal(<div className="compare-overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="compare-dialog" role="dialog" aria-modal="true" aria-labelledby="compare-title"><header className="compare-header"><div><span>ESCOLHA COM MAIS CONTEXTO</span><h2 id="compare-title">Compare dois lugares</h2><p>Veja diferenças práticas antes de decidir o que entra no seu roteiro.</p></div><button ref={closeRef} className="compare-close" onClick={onClose} aria-label="Fechar comparação"><X size={22} /></button></header><div className="compare-content"><div className="compare-selects">{selection('Primeiro local', firstId, setFirstId, secondId)}{selection('Segundo local', secondId, setSecondId, firstId)}</div>{notice && <p className="compare-notice" role="status">{notice}</p>}{first && second ? <div className="compare-grid">{[first, second].map(card)}</div> : <div className="compare-wait"><Compass size={31} /><p>Escolha dois lugares acima para comparar preço, acesso e estrutura.</p></div>}<p className="compare-source">Comparação baseada nos dados do catálogo. Confirme horários, valores e acesso com cada local antes de viajar.</p></div></section></div>, document.body)
}
