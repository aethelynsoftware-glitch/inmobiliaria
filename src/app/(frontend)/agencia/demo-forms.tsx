'use client'

import { admiteVisita } from '@/features/catalogo/visibilidad'
import { useState, type FormEvent } from 'react'
import type { Lead, Property } from '@/demo/types'
import { demoId, useDemo } from '@/demo/store'
import { lifestyles, type Lifestyle } from '@/demo/lifestyles'
import { Dialog, input, money, primary, secondary } from '../ui'

const field = (fd: FormData, key: string) => String(fd.get(key) || '').trim()
const now = () => new Date().toISOString()
const makeId = () => demoId()
const label = 'grid gap-1 text-sm font-semibold text-slate-700'

export function NewProperty({ properties, onClose, onSave }: { properties: Property[]; onClose: () => void; onSave: (property: Property, lifestyle: Lifestyle[]) => void }) {
  const [description, setDescription] = useState('')
  const [values, setValues] = useState({ title: '', zone: '', area: '', beds: '', amenities: '' })
  const set = (name: keyof typeof values, value: string) => setValues(v => ({ ...v, [name]: value }))
  return <Dialog title="Publicar nueva propiedad" onClose={onClose} wide><form className="grid gap-4 p-6 md:grid-cols-2" onSubmit={(e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget), timestamp = now(), id = makeId()
    const title = field(fd, 'title'), slug = `${title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${id.slice(0, 6)}`
    onSave({ id, slug, title, reference: `IC-${id.slice(0, 5).toUpperCase()}`, zone: field(fd, 'zone'), operation: field(fd, 'operation') as Property['operation'], kind: field(fd, 'kind') as Property['kind'], status: 'Disponible', price: Number(field(fd, 'price')), area: Number(field(fd, 'area')), beds: Number(field(fd, 'beds')), baths: Number(field(fd, 'baths')), parking: Number(field(fd, 'parking')), description, amenities: (fd.getAll('amenities') as NonNullable<Property['amenities']>), photos: properties[0]?.photos || [], agentName: field(fd, 'agent'), mapX: 50, mapY: 50, createdAt: timestamp, updatedAt: timestamp }, fd.getAll('lifestyle') as Lifestyle[])
  }}>
    <label className={`${label} md:col-span-2`}>Título de la propiedad<input required maxLength={180} name="title" className={input} value={values.title} onChange={e => set('title', e.target.value)} placeholder="Casa contemporánea con jardín" /></label>
    <label className={label}>Zona<input required name="zone" className={input} value={values.zone} onChange={e => set('zone', e.target.value)} placeholder="Equipetrol" /></label>
    <label className={label}>Precio USD<input required name="price" type="number" min="0" className={input} /></label>
    <label className={label}>Operación<select name="operation" className={input}><option>Venta</option><option>Alquiler</option><option>Anticrético</option></select></label>
    <label className={label}>Tipo<select name="kind" className={input}><option>Casa</option><option>Departamento</option><option>Oficina</option><option>Terreno</option><option>Local comercial</option></select></label>
    <label className={label}>Superficie m²<input required name="area" type="number" min="0" className={input} value={values.area} onChange={e => set('area', e.target.value)} /></label>
    <label className={label}>Dormitorios<input required name="beds" type="number" min="0" className={input} value={values.beds} onChange={e => set('beds', e.target.value)} /></label>
    <label className={label}>Baños<input required defaultValue="2" name="baths" type="number" min="0" className={input} /></label>
    <label className={label}>Estacionamientos<input required defaultValue="1" name="parking" type="number" min="0" className={input} /></label>
    <label className={label}>Asesor<input name="agent" defaultValue="Equipo InmoCore" className={input} /></label>
    <fieldset className="md:col-span-2"><legend className="mb-2 text-sm font-semibold">Amenidades</legend><div className="flex flex-wrap gap-3">{['Piscina', 'Seguridad 24/7', 'Terraza', 'Jardín', 'Gimnasio', 'Ascensor'].map(a => <label key={a} className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" name="amenities" value={a} onChange={e => set('amenities', e.currentTarget.form ? Array.from(e.currentTarget.form.querySelectorAll<HTMLInputElement>('input[name=amenities]:checked')).map(x => x.value).join(', ') : '')} />{a}</label>)}</div></fieldset>
    <fieldset className="md:col-span-2"><legend className="mb-2 text-sm font-semibold">Estilo de vida</legend><div className="flex flex-wrap gap-3">{lifestyles.map(({ label, icon }) => <label key={label} className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" name="lifestyle" value={label} /> <span aria-hidden="true">{icon}</span>{label}</label>)}</div></fieldset>
    <label className={`${label} md:col-span-2`}>Descripción<textarea rows={4} className={`${input} py-3`} value={description} onChange={e => setDescription(e.target.value)} /></label>
    <button type="button" className={secondary} onClick={() => setDescription(`Descubre ${values.title || 'esta propiedad excepcional'} en ${values.zone || 'una ubicación privilegiada'}. Con ${values.area || 'amplios'} m² y ${values.beds || 'cómodos'} dormitorios, cada espacio ha sido pensado para disfrutar de una vida extraordinaria.${values.amenities ? ` Disfruta de ${values.amenities.toLowerCase()}.` : ''} Agenda una visita y encuentra tu próximo lugar favorito.`)}>✨ Generar descripción persuasiva</button>
    <button className={primary}>Publicar propiedad</button>
  </form></Dialog>
}

export function NewLead({ properties, onClose, onSave }: { properties: Property[]; onClose: () => void; onSave: (lead: Lead) => void }) {
  return <Dialog title="Nuevo lead" onClose={onClose}><form className="grid gap-4 p-6" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget), p = properties.find(x => x.id === field(f, 'property')), timestamp = now(); if (!p) return; onSave({ id: makeId(), name: field(f, 'name'), email: field(f, 'email'), property: p, budget: Number(field(f, 'budget')) || p.price, stage: 'Nuevo lead', temperature: 'Tibio', source: 'Carga manual', agent: field(f, 'agent') || 'Equipo InmoCore', createdAt: timestamp, updatedAt: timestamp }) }}>
    <label className={label}>Nombre<input name="name" required className={input} /></label><label className={label}>Correo<input name="email" type="email" className={input} /></label><label className={label}>Propiedad de interés<select required name="property" className={input}>{properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label className={label}>Presupuesto USD<input name="budget" type="number" min="0" className={input} /></label><label className={label}>Asesor<input name="agent" className={input} defaultValue="Equipo InmoCore" /></label><button disabled={!properties.length} className={primary}>Crear oportunidad</button>
  </form></Dialog>
}

export function NewVisit({ properties, onClose }: { properties: Property[]; onClose: () => void }) {
  const { addVisit } = useDemo()
  const [error, setError] = useState('')
  const [propertyId, setPropertyId] = useState(() => properties.find(admiteVisita)?.id || '')
  const unavailable = propertyId && !properties.some(p => p.id === propertyId && admiteVisita(p))
  return <Dialog title="Agendar visita" onClose={onClose}><form className="grid gap-4 p-6" onSubmit={async e => { e.preventDefault(); const f = new FormData(e.currentTarget); const result = await addVisit({ name: field(f, 'name'), email: field(f, 'email'), propertyId: field(f, 'property'), startsAt: new Date(field(f, 'date')).toISOString(), mode: field(f, 'mode') as 'Presencial' | 'Virtual' }); if (!result.ok) setError(result.error); else onClose() }}>
    <label className={label}>Nombre<input name="name" required className={input}/></label><label className={label}>Correo<input name="email" type="email" required className={input}/></label><label className={label}>Propiedad<select name="property" required className={input} value={unavailable ? '' : propertyId} onChange={event => { setPropertyId(event.target.value); setError('') }}><option disabled value="">Elige una propiedad</option>{properties.filter(admiteVisita).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label className={label}>Fecha y hora<input name="date" type="datetime-local" required className={input}/></label><label className={label}>Modalidad<select name="mode" className={input}><option>Presencial</option><option>Virtual</option></select></label>{(unavailable || error) && <p role="alert">{unavailable ? 'La propiedad ya no admite visitas.' : error}</p>}<button className={primary}>Confirmar visita</button>
  </form></Dialog>
}

export function LeadDetails({ lead, properties, onClose }: { lead: Lead; properties: Property[]; onClose: () => void }) {
  const { data, setData } = useDemo(), [text, setText] = useState('')
  const notes = data.notes[lead.id] || []
  const suggestions = [...properties].filter(p => p.status === 'Disponible').sort((a, b) => Math.abs(a.price - lead.budget) - Math.abs(b.price - lead.budget)).slice(0, 3)
  const log = (note: string) => setData(prev => ({ ...prev, notes: { ...prev.notes, [lead.id]: [note, ...(prev.notes[lead.id] || [])] }, activity: [{ id: makeId(), text: `${lead.name}: ${note}`, at: now() }, ...prev.activity] }))
  return <Dialog title={`Cliente 360° · ${lead.name}`} onClose={onClose}><div className="grid gap-5 p-6"><div><p className="font-semibold">{lead.email || 'Sin correo'} · {lead.agent}</p><p className="mt-1 text-sm text-slate-500">{lead.stage} · Presupuesto {money(lead.budget)}</p></div><div className="flex flex-wrap gap-2"><button className={secondary} onClick={() => log('Llamada registrada')}>Registrar llamada</button><a className={secondary} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Hola ${lead.name}, tengo propiedades que podrían interesarte. ¿Te gustaría conocerlas?`)}`}>Abrir WhatsApp</a></div><section><h3 className="font-bold">Propiedades sugeridas</h3><div className="mt-2 grid gap-2">{suggestions.map(p => <div key={p.id} className="flex justify-between gap-2 rounded-lg bg-slate-50 p-3 text-sm"><span>{p.title}</span><strong className="text-core">{Math.max(50, Math.round(100 - Math.abs(p.price - lead.budget) / Math.max(lead.budget, 1) * 30))}% match</strong></div>)}</div></section><section><h3 className="font-bold">Actividad y notas internas</h3><form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); if (text.trim()) { log(text.trim()); setText('') } }}><input aria-label="Nueva nota" className={input} value={text} onChange={e => setText(e.target.value)} placeholder="Añadir una nota..."/><button className={primary}>Guardar</button></form><ul className="mt-3 grid gap-2 text-sm text-slate-600">{notes.map((n, i) => <li key={i} className="rounded-lg bg-slate-50 p-3">{n}</li>)}{!notes.length && <li>Sin actividad registrada todavía.</li>}</ul></section></div></Dialog>
}
