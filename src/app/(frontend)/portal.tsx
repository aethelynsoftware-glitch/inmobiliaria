'use client'

import { useEffect, useLayoutEffect, useState, type FormEvent } from 'react'
import type { Property, Visit } from '@/demo/types'
import { useDemo } from '@/demo/store'
import { admiteVisita, esPublica, seleccionPublica, alternarComparacion } from '@/features/catalogo/visibilidad'
import { FloorPlan } from '@/components/demo/FloorPlan'
import { lifestyles, type Lifestyle } from '@/demo/lifestyles'
import { Dialog, Features, Icon, Logo, Picture, ViewSwitch, input, money, panel, photos, primary, secondary } from './ui'

const operations = ['Venta', 'Alquiler', 'Anticrético']
const kinds = ['Casa', 'Departamento', 'Oficina', 'Terreno', 'Local comercial']
const blank = { op: '', kind: '', zone: '', max: '', beds: '', baths: '', parking: '', area: '', amenity: '', project: false, lifestyle: [] as Lifestyle[] }
type Filters = typeof blank

function MapPanel({ items, active, highlight, open }: { items: Property[]; active: string; highlight: (slug: string) => void; open: (slug: string) => void }) {
  const [zoom, setZoom] = useState(1)
  return <div className="relative min-h-[350px] overflow-hidden rounded-xl border border-slate-200 bg-[#ecf0eb] lg:min-h-[485px]">
    <div className="absolute inset-0 transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
      <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 520 480" preserveAspectRatio="none">
        <defs><pattern id="blocks" width="27" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-17)"><rect width="27" height="22" fill="#edf0eb"/><path d="M0 5h27M5 0v22M16 5v17" stroke="#fff" strokeWidth="2"/></pattern></defs>
        <rect width="520" height="480" fill="url(#blocks)" />
        <path d="M0 0h95L80 74l7 82-29 85 15 61-33 106 22 72H0Z" fill="#dcebdd"/>
        <path d="M38 -10C12 46 75 87 56 153S15 244 48 284s-23 89-18 125 44 48 42 91" stroke="#afd7e8" strokeWidth="16" fill="none"/>
        <path d="M84 125l64-45 34 18-21 49-54 34ZM392 55l86-36 42 82-49 16-49-29ZM92 318l34-25 37 24-3 41-38 24Z" fill="#d5e7d2"/>
        <g fill="none" stroke="#d7ded7" strokeWidth="9"><ellipse cx="306" cy="259" rx="55" ry="48"/><ellipse cx="306" cy="259" rx="100" ry="91"/><ellipse cx="306" cy="259" rx="149" ry="135"/><ellipse cx="306" cy="259" rx="199" ry="181"/><path d="m109 0 376 480M86 321 520 170M317 0l-24 480M0 184l520 116"/></g>
        <g fill="none" stroke="#fff" strokeWidth="6"><ellipse cx="306" cy="259" rx="55" ry="48"/><ellipse cx="306" cy="259" rx="100" ry="91"/><ellipse cx="306" cy="259" rx="149" ry="135"/><ellipse cx="306" cy="259" rx="199" ry="181"/><path d="m109 0 376 480M86 321 520 170M317 0l-24 480M0 184l520 116"/></g>
        <g fill="#4f6359" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="600"><text x="125" y="178">Equipetrol</text><text x="274" y="253">Santa Cruz</text><text x="280" y="270">de la Sierra</text><text x="340" y="66">Zona Norte</text><text x="99" y="399">Urubó</text><text x="117" y="119" fontSize="11">Parque Ecológico</text><text x="385" y="365">Zona Este</text></g>
      </svg>
      {items.map(p => <button key={p.id} type="button" onFocus={() => highlight(p.slug)} onBlur={() => highlight('')} onMouseEnter={() => highlight(p.slug)} onMouseLeave={() => highlight('')} aria-label={`${p.title}, ${money(p.price)}`} onClick={() => open(p.slug)} style={{ left: `${Math.max(11, Math.min(89, p.mapX))}%`, top: `${Math.max(12, Math.min(88, p.mapY))}%` }} className={`absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center rounded-full border px-3 text-sm font-bold shadow-md transition ${active === p.slug ? 'z-20 scale-110 border-core bg-core text-white' : 'z-10 border-slate-200 bg-white text-ink hover:bg-emerald-50'}`}>{p.price >= 10000 ? `$${Math.round(p.price / 1000)}k` : money(p.price)}</button>)}
    </div>
    <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold shadow-sm"><Icon name="pin" size={16} className="text-core" /> Santa Cruz de la Sierra</div>
    <div className="absolute right-4 bottom-9 z-30 flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">{[['plus', 'Acercar', 0.2], ['minus', 'Alejar', -0.2]].map(([icon, label, delta]) => <button key={icon} aria-label={String(label)} onClick={() => setZoom(v => Math.max(1, Math.min(1.8, v + Number(delta))))} className="grid size-11 place-items-center border-b border-slate-100 hover:bg-emerald-50"><Icon name={String(icon)} /></button>)}</div>
    <div className="absolute right-0 bottom-0 rounded-tl bg-white px-2 py-1 text-xs font-medium text-slate-600">Mapa esquemático · Ubicaciones aproximadas</div>
  </div>
}

function Card({ p, saved, active, onSave, onHover, onOpen, onContact, list, compared, onCompare, index }: { p: Property; index: number; saved: boolean; active: boolean; onSave: () => void; onHover: (value: string) => void; onOpen: () => void; onContact: () => void; list: boolean; compared: boolean; onCompare: () => void }) {
  const [slide, setSlide] = useState(0), gallery = photos(p), photo = gallery[slide % (gallery.length || 1)]
  return <article onMouseEnter={() => onHover(p.slug)} onMouseLeave={() => onHover('')} style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }} className={`group animate-[demo-rise_.45s_ease-out_both] overflow-hidden rounded-xl border bg-white shadow-[0_4px_15px_#0f172a0b] transition hover:-translate-y-0.5 hover:shadow-lg ${active ? 'border-emerald-600' : 'border-slate-200'} ${list ? 'sm:grid sm:grid-cols-[minmax(180px,40%)_1fr]' : ''}`}>
    <div className={`relative isolate overflow-hidden bg-slate-100 ${list ? 'min-h-44' : 'h-[200px] xl:h-[224px]'}`}>
      <button onClick={onOpen} aria-label={`Ver ${p.title}`} className="absolute inset-0 z-0"><Picture src={photo?.url} alt={photo?.alt || p.title} sizes="(max-width: 640px) 94vw, 32vw" className="transition duration-500 group-hover:scale-105" /></button>
      {p.badge && <span className={`pointer-events-none absolute top-3 left-3 rounded-full px-2.5 py-1.5 text-xs font-bold ${p.badge === 'Exclusiva' ? 'bg-amber-100 text-amber-950' : 'bg-white text-emerald-900'}`}>{p.badge}</span>}
      <button aria-label={saved ? 'Quitar de favoritos' : 'Guardar en favoritos'} aria-pressed={saved} onClick={onSave} className={`absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-full bg-white shadow-sm hover:bg-rose-50 ${saved ? 'text-rose-700 [&_svg]:fill-rose-500' : 'text-ink'}`}><Icon name="heart" /></button>
      {gallery.length > 1 && <><button aria-label="Foto anterior" onClick={() => setSlide((slide + gallery.length - 1) % gallery.length)} className="absolute top-1/2 left-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow hover:bg-white"><Icon name="prev" size={17} /></button><button aria-label="Foto siguiente" onClick={() => setSlide((slide + 1) % gallery.length)} className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow hover:bg-white"><Icon name="next" size={17} /></button><span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink/80 px-2 py-1 text-xs text-white">{slide + 1} / {gallery.length}</span></>}
    </div>
    <div className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-[25px] leading-none font-extrabold tracking-tight tabular-nums">{money(p.price)} <span className="text-sm font-semibold tracking-normal text-slate-600">USD{p.operation === 'Alquiler' ? '/mes' : ''}</span></p><span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-900">{p.status === 'Reservada' ? p.status : p.operation}</span></div>
      <button onClick={onOpen} onFocus={() => onHover(p.slug)} onBlur={() => onHover('')} className="mt-1 flex min-h-11 items-center text-left font-display text-[16px] leading-snug font-extrabold hover:text-core">{p.title}</button>
      <p className="mb-3 flex items-center gap-1.5 text-sm text-slate-600"><Icon name="pin" size={15} /> {p.zone}, Santa Cruz</p>
      <Features p={p} />
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5"><button onClick={onOpen} className="flex min-h-11 items-center gap-2 text-sm font-bold text-core hover:underline">Ver propiedad <Icon name="arrow" size={15} /></button><button onClick={onCompare} aria-pressed={compared} className={`rounded-lg px-2 py-2 text-xs font-bold ${compared ? 'bg-emerald-100 text-core' : 'text-slate-600 hover:bg-slate-100'}`}>{compared ? '✓ Comparando' : '+ Comparar'}</button><Contact p={p} fallback={onContact} compact /></div>
    </div>
  </article>
}

function Contact({ p, fallback, compact }: { p: Property; fallback: () => void; compact?: boolean }) {
  const number = p.whatsapp?.replace(/\D/g, '')
  const label = compact ? 'Contactar por WhatsApp' : 'Hablar por WhatsApp'
  const style = compact ? 'grid size-11 place-items-center rounded-lg bg-emerald-50 text-core hover:bg-emerald-100' : `${secondary} w-full`
  if (!number || number.length < 8) return <button aria-label="Enviar una consulta" title="Enviar una consulta" className={style} onClick={fallback}><Icon name="chat" />{!compact && 'Enviar una consulta'}</button>
  return <a aria-label={label} className={style} href={`https://wa.me/${number}?text=${encodeURIComponent(`Hola, me interesa ${p.title} (${p.reference}).`)}`} target="_blank" rel="noreferrer"><Icon name="chat" />{!compact && label}</a>
}

function Mortgage({ price }: { price: number }) {
  const [values, setValues] = useState([price, 20, 25, 6.5])
  const [cost, deposit, years, rate] = values, principal = cost * (1 - deposit / 100), r = rate / 1200
  const monthly = r ? (principal * r) / (1 - Math.pow(1 + r, -years * 12)) : principal / (years * 12)
  const settings = [{ name: 'Precio de la propiedad', min: 1000, max: Math.max(500000, price * 2), step: 1000, label: money(cost) }, { name: 'Cuota inicial', min: 0, max: 90, step: 1, label: `${deposit}%` }, { name: 'Plazo', min: 5, max: 35, step: 1, label: `${years} años` }, { name: 'Tasa anual', min: 0, max: 18, step: 0.1, label: `${rate}%` }]
  return <section className={`${panel} mt-6 p-5`}><h3 className="font-display text-xl font-extrabold">Calculadora hipotecaria</h3><p className="mt-1 text-sm text-slate-600">Simula tu financiamiento en USD.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">{settings.map((item, i) => <label className="block text-sm font-semibold" key={item.name}><span className="flex justify-between gap-2"><span>{item.name}</span><span className="text-core tabular-nums">{item.label}</span></span><input className="h-11 w-full accent-emerald-700" type="range" min={item.min} max={item.max} step={item.step} value={values[i]} onChange={e => setValues(values.map((v, at) => at === i ? Number(e.target.value) : v))} /></label>)}</div><div className="mt-2 rounded-lg bg-emerald-50 p-4 text-emerald-950"><span className="text-sm font-semibold">Cuota mensual estimada</span><p className="mt-1 text-2xl font-extrabold tabular-nums">{money(monthly)} <span className="text-sm">USD/mes</span></p><p className="mt-2 text-sm">Capital financiado: {money(principal)} · Intereses estimados: {money(Math.max(0, monthly * years * 12 - principal))}. No incluye seguros, impuestos ni gastos bancarios.</p></div></section>
}

function Investment({ price }: { price: number }) {
  const [rent, setRent] = useState(Math.round(price * .005)), [growth, setGrowth] = useState(4)
  const roi = price > 0 ? rent * 12 / price * 100 : 0
  return <section className={`${panel} mt-6 p-5`}><h3 className="font-display text-xl font-extrabold">Análisis de inversión</h3><p className="mt-1 text-sm text-slate-500">Una proyección orientativa para explorar escenarios.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Alquiler mensual estimado (USD)<input type="number" min="0" className={`${input} mt-1`} value={rent} onChange={e => setRent(Math.max(0, Number(e.target.value)))} /></label><label className="text-sm font-semibold">Plusvalía anual (%)<input type="number" min="0" max="100" className={`${input} mt-1`} value={growth} onChange={e => setGrowth(Math.max(0, Number(e.target.value)))} /></label></div><div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-950"><div><p className="text-xs">Rentabilidad bruta anual</p><p className="text-2xl font-bold tabular-nums">{roi.toFixed(1)}%</p></div><div><p className="text-xs">Valor proyectado a 5 años</p><p className="text-2xl font-bold tabular-nums">{money(price * Math.pow(1 + growth / 100, 5))}</p></div></div><p className="mt-2 text-xs text-slate-500">No incluye vacancia, gastos ni impuestos. No constituye asesoría financiera.</p></section>
}

function Compare({ items, onClose }: { items: Property[]; onClose: () => void }) {
  const bestPrice = Math.min(...items.map(p => p.area > 0 ? p.price / p.area : Infinity))
  const bestBeds = Math.max(...items.map(p => p.beds))
  const bestAmenities = Math.max(...items.map(p => p.amenities?.length ?? 0))
  return <Dialog title="Compara tus opciones" wide onClose={onClose}><div className="overflow-x-auto p-5"><table className="w-full min-w-[600px] text-left text-sm"><thead><tr><th className="w-32 p-3 text-slate-500">Propiedad</th>{items.map(p => <th key={p.id} className="p-3"><div className="relative mb-3 h-32 overflow-hidden rounded-xl"><Picture src={photos(p)[0]?.url} alt={p.title} sizes="250px" /></div><span className="text-base">{p.title}</span><p className="mt-1 font-normal text-slate-500">{p.zone}</p></th>)}</tr></thead><tbody>{[
    ['Precio', (p: Property) => money(p.price), () => false],
    ['Precio / m²', (p: Property) => p.area ? money(p.price / p.area) : '—', (p: Property) => p.area > 0 && p.price / p.area === bestPrice],
    ['Dormitorios', (p: Property) => String(p.beds), (p: Property) => p.beds === bestBeds],
    ['Superficie', (p: Property) => `${p.area} m²`, () => false],
    ['Amenidades', (p: Property) => p.amenities?.join(', ') || '—', (p: Property) => (p.amenities?.length ?? 0) === bestAmenities && bestAmenities > 0],
  ].map(([label, value, best]) => <tr key={label as string} className="border-t border-slate-100"><th className="p-3 text-slate-500">{label as string}</th>{items.map(p => <td key={p.id} className={`p-3 ${(best as (p: Property) => boolean)(p) ? 'font-bold text-emerald-700' : ''}`}>{(value as (p: Property) => string)(p)} {(best as (p: Property) => boolean)(p) && '✦'}</td>)}</tr>)}</tbody></table></div></Dialog>
}

function Detail({ p, onClose, contact }: { p: Property; onClose: () => void; contact: (kind: Visit['kind'], p: Property) => void }) {
  const gallery = photos(p), [selected, select] = useState(0)
  const [tab, setTab] = useState<'Fotos' | 'Planos' | 'Tour 360°'>('Fotos'), [lightbox, setLightbox] = useState(false), [pan, setPan] = useState(50), [finance, setFinance] = useState<'crédito' | 'inversión'>('crédito')
  const agent = p.agentName || 'Equipo InmoCore', portrait = typeof p.agentPhoto === 'object' ? p.agentPhoto : null
  return <Dialog title="Ficha de propiedad" wide onClose={onClose}><div className="p-5 sm:p-7">
    <div className="mb-4 flex flex-wrap gap-2">{(['Fotos', 'Planos', 'Tour 360°'] as const).map(t => <button key={t} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === 'Fotos' ? <div className={`grid gap-2 overflow-hidden rounded-xl ${gallery.length > 1 ? 'grid-cols-4 md:grid-cols-4 md:grid-rows-2' : ''}`}>
      <button onClick={() => setLightbox(true)} aria-label="Ampliar fotografía" className={`relative h-60 sm:h-80 ${gallery.length > 1 ? 'col-span-4 md:col-span-2 md:row-span-2' : ''}`}><Picture src={gallery[selected]?.url} alt={gallery[selected]?.alt || p.title} sizes="(max-width: 768px) 90vw, 60vw" /><span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-2 text-xs text-white">Ampliar foto ↗</span></button>
      {gallery.slice(1, 5).map((img, i) => <button aria-label={img.alt} aria-pressed={selected === i + 1} onClick={() => select(selected === i + 1 ? 0 : i + 1)} key={img.id} className="relative min-h-20 overflow-hidden hover:brightness-90 aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-core"><Picture src={img.url} alt={img.alt} sizes="24vw" /></button>)}
    </div> : tab === 'Planos' ? <FloorPlan area={p.area} /> : <div className="rounded-xl bg-slate-900 p-4 text-white"><div className="relative h-72 overflow-hidden rounded-lg"><div className="absolute inset-0 transition-transform" style={{ transform: `scale(1.5) translateX(${(50 - pan / 3.6) / 4}%)` }}><Picture src={gallery[0]?.url} alt={`Vista panorámica simulada de ${p.title}`} sizes="80vw" /></div><div className="absolute inset-0 bg-black/15" /><span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs">Vista panorámica simulada · {pan}°</span></div><label className="mt-3 block text-xs">Explora la vista<input aria-label="Girar vista panorámica" type="range" min="0" max="360" value={pan} onChange={e => setPan(Number(e.target.value))} className="mt-2 w-full accent-emerald-400" /></label></div>}
    {lightbox && <div className="fixed inset-0 z-50 grid place-items-center bg-black/95 p-8" role="dialog" aria-label="Fotografía ampliada"><button className="absolute top-5 right-5 rounded-full bg-white/20 px-4 py-2 text-white" onClick={() => setLightbox(false)}>Cerrar ✕</button><div className="relative h-[75vh] w-full max-w-5xl"><Picture src={gallery[selected]?.url} alt={p.title} sizes="95vw" className="!object-contain" /></div>{gallery.length > 1 && <div className="absolute bottom-5 flex gap-3"><button className="rounded-full bg-white/20 px-4 py-2 text-white" onClick={() => select((selected + gallery.length - 1) % gallery.length)}>← Anterior</button><button className="rounded-full bg-white/20 px-4 py-2 text-white" onClick={() => select((selected + 1) % gallery.length)}>Siguiente →</button></div>}</div>}
    <div className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_280px]"><div><p className="text-sm font-bold text-core">{p.operation} · {p.reference}</p><h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">{p.title}</h2><p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Icon name="pin" />{p.address || p.zone}, Santa Cruz</p><p className="my-4 text-3xl font-extrabold tabular-nums">{money(p.price)} <span className="text-base text-slate-600">USD</span></p><Features p={p} /><p className="mt-5 leading-relaxed text-slate-700">{p.description || 'Consulta con el asesor para conocer más sobre esta propiedad.'}</p><h3 className="mt-6 font-display text-xl font-extrabold">Amenidades</h3><div className="my-3 flex flex-wrap gap-2">{p.amenities?.length ? p.amenities.map(a => <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-2 text-sm" key={a}><Icon name="check" size={16} className="text-core" />{a}</span>) : <p className="text-sm text-slate-600">No especificadas.</p>}</div>{p.operation === 'Venta' && p.price >= 1000 && <><div className="mt-6 flex gap-2"><button className={finance === 'crédito' ? primary : secondary} onClick={() => setFinance('crédito')}>Crédito hipotecario</button><button className={finance === 'inversión' ? primary : secondary} onClick={() => setFinance('inversión')}>Rentabilidad</button></div>{finance === 'crédito' ? <Mortgage price={p.price} /> : <Investment price={p.price} />}</>}<h3 className="mt-6 mb-3 font-display text-xl font-extrabold">Ubicación aproximada</h3><MapPanel items={[p]} active={p.slug} highlight={() => {}} open={() => {}} /></div>
    <aside className={`${panel} p-4 md:sticky md:top-20`}><p className="text-sm font-bold text-core">Tu asesor inmobiliario</p><div className="my-4 flex items-center gap-3"><div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 font-bold text-core">{portrait ? <Picture src={portrait.url} alt={portrait.alt} sizes="48px" /> : agent.split(' ').slice(0, 2).map(n => n[0]).join('')}</div><div><p className="font-bold">{agent}</p><p className="flex items-center gap-1 text-sm text-slate-600"><Icon name="star" size={15} className="text-amber-700" /> Asesor de la propiedad</p></div></div>{admiteVisita(p) && <button className={`${primary} mb-2 w-full`} onClick={() => contact('Visita', p)}><Icon name="calendar" /> Agendar visita</button>}<Contact p={p} fallback={() => contact('Contacto', p)} /></aside></div>
  </div></Dialog>
}

function RequestDialog({ kind, property, properties, close }: { kind: Visit['kind']; property?: Property; properties: Property[]; close: () => void }) {
  const { addVisit } = useDemo()
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [done, setDone] = useState(false)
  const [visitSlug, setVisitSlug] = useState(property?.slug || '')
  const unavailable = kind === 'Visita' && visitSlug && !properties.some(p => p.slug === visitSlug && admiteVisita(p))
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage('')
    const data = new FormData(e.currentTarget)
    if (kind === 'Visita') {
      const date = new Date(`${data.get('day')}T${data.get('time')}:00-04:00`)
      if (Number.isFinite(date.getTime())) data.set('date', date.toISOString())
    }
    try {
      const listing = properties.find(p => p.slug === (kind === 'Visita' ? visitSlug : property?.slug))
      if (kind === 'Visita' && !listing) { setMessage('Selecciona una propiedad disponible.'); return }
      const startsAt = String(data.get('date') || new Date().toISOString())
      if (kind === 'Visita' && new Date(startsAt).getTime() <= Date.now()) { setMessage('Selecciona una fecha y hora futuras.'); return }
      const result = await addVisit({ name: String(data.get('name')), email: String(data.get('email')), propertyId: listing?.id, kind, startsAt: kind === 'Visita' ? startsAt : undefined, mode: data.get('mode') === 'Virtual' ? 'Virtual' : 'Presencial', message: String(data.get('message') || '') })
      if (!result.ok) { setMessage(result.error); return }
      setDone(true)
    }
    catch { setMessage('No se pudo guardar la solicitud en esta demostración.') }
    finally { setBusy(false) }
  }
  return <Dialog title={{ Visita: 'Agenda una visita', Tasación: 'Solicita una tasación', Contacto: 'Contacta con InmoCore' }[kind]} onClose={close}>
    {done ? <div className="p-7"><div className="mb-4 grid size-12 place-items-center rounded-full bg-emerald-100 text-core"><Icon name="check" size={24} /></div><h3 className="text-xl font-bold">¡Solicitud registrada!</h3><p className="my-3 text-slate-600">{kind === 'Visita' ? 'Tu pase de demostración está listo. La visita y el contacto aparecen en el CRM de este navegador.' : 'La solicitud está guardada en el CRM de este navegador. No se envía ningún mensaje real.'}</p><button className={primary} onClick={close}>Entendido</button></div> :
    <form className="grid gap-4 p-5 sm:p-7" onSubmit={submit}>
      <p className="text-sm text-slate-600">{property ? property.title : 'Déjanos tus datos y un asesor se pondrá en contacto contigo.'}</p><input type="hidden" name="kind" value={kind} />
      {kind === 'Visita' ? <><label className="grid gap-1 text-sm font-semibold">Propiedad<select name="property" className={input} value={unavailable ? '' : visitSlug} onChange={event => { setVisitSlug(event.target.value); setMessage('') }} required><option value="" disabled>Selecciona una propiedad</option>{properties.filter(admiteVisita).map(p => <option key={p.id} value={p.slug}>{p.title}</option>)}</select></label><div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm font-semibold">Fecha<input className={input} type="date" name="day" required min={new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10)} /></label><label className="grid gap-1 text-sm font-semibold">Hora de Bolivia<select className={input} name="time" required><option value="">Elige un horario</option>{['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'].map(t => <option key={t}>{t}</option>)}</select></label></div><label className="grid gap-1 text-sm font-semibold">Modalidad<select className={input} name="mode"><option>Presencial</option><option>Virtual</option></select></label></> : <><input type="hidden" name="mode" value="Presencial" /><input type="hidden" name="property" value={property?.slug ?? ''} /></>}
      <label className="grid gap-1 text-sm font-semibold">Nombre completo<input className={input} required minLength={2} maxLength={180} name="name" autoComplete="name" /></label><label className="grid gap-1 text-sm font-semibold">Correo electrónico<input className={input} type="email" required maxLength={180} name="email" autoComplete="email" /></label>
      {kind !== 'Visita' && <label className="grid gap-1 text-sm font-semibold">Mensaje<textarea className={`${input} py-2`} name="message" rows={3} maxLength={1000} required /></label>}
      {(unavailable || message) && <p role="alert" className="text-sm font-semibold text-red-800">{unavailable ? 'La propiedad ya no admite visitas. Elige otra propiedad.' : message}</p>}<button type="submit" className={primary} disabled={busy}>{busy ? 'Enviando…' : 'Enviar solicitud'}<Icon name="arrow" size={16} /></button>
    </form>}
  </Dialog>
}

export function Portal() {
  const { data, ready, setData } = useDemo()
  const { priceAlerts, lifestylesByProperty } = data
  const properties = ready ? data.properties.filter(esPublica) : []
  const saved = seleccionPublica(properties, data.favorites)
  const comparison = seleccionPublica(properties, data.comparison)
  const lifestyleFor = (p: Property): Lifestyle[] => [...(lifestylesByProperty[p.id] ?? []), ...(p.amenities?.includes('Seguridad 24/7') ? ['Seguridad 24/7' as const] : [])]
  const [draft, setDraft] = useState<Filters>(blank), [filters, setFilters] = useState<Filters>(blank), [adv, setAdv] = useState(false)
  const [view, setView] = useState('grid'), [active, setActive] = useState(''), [selected, setSelected] = useState(''), [request, setRequest] = useState<{ kind: Visit['kind']; property?: Property }>()
  const [onlySaved, setOnlySaved] = useState(false), [sort, setSort] = useState('featured')
  const [query, setQuery] = useState(''), [compareOpen, setCompareOpen] = useState(false), [favoritesOpen, setFavoritesOpen] = useState(false)
  const [contextReady, setContextReady] = useState(false)
  useLayoutEffect(() => {
    try {
      const raw = sessionStorage.getItem('inmocore-portal-context')
      if (raw) {
        const state = JSON.parse(raw)
        if (state.filters && typeof state.filters === 'object' && Array.isArray(state.filters.lifestyle)) { const restored = { ...blank, ...state.filters }; setFilters(restored); setDraft(restored) }
        if (typeof state.query === 'string') setQuery(state.query)
        if (['grid', 'list', 'map'].includes(state.view)) setView(state.view)
        if (['featured', 'asc', 'desc'].includes(state.sort)) setSort(state.sort)
        if (typeof state.onlySaved === 'boolean') setOnlySaved(state.onlySaved)
      }
    } catch { /* The demo remains usable when browser storage is unavailable. */ }
    setContextReady(true)
  }, [])
  useEffect(() => {
    if (!contextReady) return
    try { sessionStorage.setItem('inmocore-portal-context', JSON.stringify({ filters, query, view, sort, onlySaved })) } catch { /* Storage may be disabled. */ }
  }, [contextReady, filters, query, view, sort, onlySaved])
  const allZones = Array.from(new Set(properties.map(p => p.zone))).sort()
  useEffect(() => {
    const sync = () => setSelected(location.hash.startsWith('#ficha=') ? location.hash.slice(7) : '')
    sync(); window.addEventListener('hashchange', sync); return () => window.removeEventListener('hashchange', sync)
  }, [])
  function open(slug: string) { history.replaceState(null, '', slug ? `#ficha=${slug}` : location.pathname); setSelected(slug) }
  function toggle(slug: string) {
    setData(d => ({ ...d, favorites: d.favorites.includes(slug) ? d.favorites.filter(s => s !== slug) : [...d.favorites, slug] }))
  }
  function toggleCompare(slug: string) { setData(d => ({ ...d, comparison: alternarComparacion(d.properties, d.comparison, slug) })) }
  const requestedProperty = properties.find(p => p.id === request?.property?.id)
  useEffect(() => {
    if (request?.property && request.kind !== 'Visita' && !requestedProperty) setRequest(undefined)
  }, [request, requestedProperty])
  const detail = properties.find(p => p.slug === selected)
  const moveToCatalog = () => document.getElementById('propiedades')?.scrollIntoView()
  const apply = (next: Filters) => { setFilters(next); setDraft(next); setOnlySaved(false); moveToCatalog() }
  const contact = (kind: Visit['kind'], property?: Property) => { setRequest({ kind, property }) }
  const update = (key: keyof Filters, value: string) => setDraft(f => ({ ...f, [key]: value }))
  const items = properties.filter(p => (!query.trim() || `${p.title} ${p.zone} ${p.description ?? ''} ${p.kind} ${p.amenities?.join(' ')}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es'))) && (!onlySaved || saved.includes(p.slug)) && (!filters.op || p.operation === filters.op) && (!filters.kind || p.kind === filters.kind) && (!filters.zone || p.zone === filters.zone) && (!filters.max || p.price <= Number(filters.max)) && p.beds >= Number(filters.beds) && p.baths >= Number(filters.baths) && p.parking >= Number(filters.parking) && p.area >= Number(filters.area) && (!filters.amenity || p.amenities?.some(a => a === filters.amenity)) && (!filters.project || p.project) && filters.lifestyle.every(feature => lifestyleFor(p).includes(feature)))
  if (sort === 'asc' || sort === 'desc') items.sort((a, b) => (a.price - b.price) * (sort === 'asc' ? 1 : -1))
  const controls = [
    { label: 'Operación', icon: 'building', field: 'op', placeholder: 'Todas', choices: operations },
    { label: 'Tipo de propiedad', icon: 'home', field: 'kind', placeholder: 'Todos los tipos', choices: kinds },
    { label: 'Ubicación', icon: 'pin', field: 'zone', placeholder: 'Todas las zonas', choices: allZones },
    { label: 'Rango de precio', icon: 'dollar', field: 'max', placeholder: 'Cualquier precio', choices: ['100000', '200000', '300000', '500000'] },
  ] as const
  return <div className="min-h-screen animate-[view-enter_.28s_ease-out_both] bg-white text-ink">
    <header className="mx-auto flex min-h-[76px] max-w-[1520px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-9 xl:px-14">
      <Logo />
      <nav aria-label="Navegación principal" className="order-3 flex w-full flex-wrap items-center justify-center gap-x-4 xl:order-none xl:w-auto xl:gap-x-6">
        {[['Comprar', { ...blank, op: 'Venta' }], ['Alquilar', { ...blank, op: 'Alquiler' }], ['Proyectos en pozo', { ...blank, project: true }]].map(([label, value]) => <button key={String(label)} onClick={() => apply(value as Filters)} className="min-h-11 text-sm font-semibold text-slate-700 hover:text-core">{String(label)}</button>)}
        <button onClick={() => contact('Tasación')} className="min-h-11 text-sm font-semibold text-slate-700 hover:text-core">Tasaciones</button><button onClick={() => contact('Contacto')} className="min-h-11 text-sm font-semibold text-slate-700 hover:text-core">Contacto</button>
      </nav>
      <div className="flex items-center gap-3"><button className={`${primary} hidden md:inline-flex`} onClick={() => contact('Visita')}><Icon name="calendar" size={16} /> Agendar visita</button><ViewSwitch /></div>
    </header>
    <main>
      <section className="relative mx-3 sm:mx-6">
        <div className="relative isolate min-h-[445px] overflow-hidden rounded-2xl bg-ink sm:min-h-[460px] lg:min-h-[480px]">
          <Picture src="/demo-hero.jpg" alt="Residencia contemporánea entre jardines en Santa Cruz" sizes="100vw" priority className="object-[61%_55%]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,19,24,.88)_0%,rgba(8,19,24,.76)_24%,rgba(8,19,24,.32)_65%,rgba(8,19,24,.05)_100%)]" />
          <div className="relative mx-auto flex max-w-[1352px] flex-col items-start px-5 pt-12 pb-14 text-white sm:px-12 sm:pt-16 lg:px-14 lg:pt-[72px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-slate-950/55 px-3 py-1.5 text-xs font-bold tracking-[.16em] uppercase"><span className="size-2 rounded-full bg-emerald-400" /> Inmobiliaria en Santa Cruz</span>
            <h1 className="mt-5 max-w-[660px] font-display text-[clamp(2.4rem,5.05vw,4.65rem)] leading-[1.04] font-extrabold tracking-[-.062em]">Encuentra el espacio donde comienza tu <span className="text-emerald-300">próxima etapa.</span></h1>
            <p className="mt-5 max-w-[480px] text-base leading-relaxed font-medium text-white sm:text-lg">Descubre propiedades seleccionadas y encuentra el lugar ideal para vivir, invertir o empezar de nuevo.</p>
          </div>
        </div>
        <form onSubmit={e => { e.preventDefault(); apply(draft) }} className="relative z-10 mx-3 -mt-5 grid gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_12px_36px_#0f172a1c] sm:mx-auto sm:max-w-[calc(100%-3rem)] sm:grid-cols-2 lg:-mt-[42px] lg:max-w-[1240px] lg:grid-cols-[1fr_1fr_1.12fr_1fr_auto]">
          {controls.map(({ label, icon, field, placeholder, choices }) => <label key={field} className="flex min-w-0 items-center gap-2.5 rounded-lg px-2.5 hover:bg-slate-50 lg:not-last:border-r lg:not-last:border-slate-100"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-core"><Icon name={icon} size={17} /></span><span className="min-w-0 flex-1 pt-1"><span className="block text-sm font-bold">{label}</span><select value={draft[field]} onChange={e => update(field, e.target.value)} className="h-11 w-full bg-transparent text-sm text-slate-600"><option value="">{placeholder}</option>{choices.map(c => <option key={c} value={c}>{field === 'max' ? `Hasta ${money(Number(c))}` : c}</option>)}</select></span></label>)}
          <button type="submit" className={`${primary} my-1 px-5 sm:col-span-2 lg:col-span-1`}><Icon name="search" /> Buscar propiedades</button>
        </form>
      </section>
      <section id="propiedades" className="mx-auto max-w-[1520px] scroll-mt-5 px-4 pt-10 pb-16 sm:px-9 lg:pt-12 xl:px-14">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="flex items-center gap-2 text-xs font-extrabold tracking-[.18em] text-core uppercase"><span className="h-0.5 w-6 bg-emerald-600" /> Explora el catálogo</p><h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-tight font-extrabold tracking-[-.045em]">{onlySaved ? 'Tus favoritos' : filters.project ? 'Proyectos en pozo' : 'Propiedades disponibles'}</h2><p className="mt-2 text-sm text-slate-600">{items.length} {items.length === 1 ? 'propiedad encontrada' : 'propiedades encontradas'} <span className="mx-1 text-slate-400">·</span> Santa Cruz de la Sierra</p></div>
        <div className="flex flex-wrap items-center gap-2"><button className={secondary} onClick={() => setFavoritesOpen(true)}><Icon name="heart" size={16} /> Favoritos{saved.length > 0 && ` (${saved.length})`}</button><label><span className="sr-only">Ordenar propiedades</span><select className={input} value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Relevancia</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></label></div></div>
        <label className="mt-6 block"><span className="sr-only">Buscar por texto</span><input className={`${input} max-w-xl`} value={query} onChange={e => setQuery(e.target.value)} placeholder="Busca por zona, estilo de vida o propiedad…" /></label>
        <div className="mt-3 flex flex-wrap gap-2"><span className="self-center text-xs font-semibold text-slate-500">Explora:</span>{['Piscina', 'Seguridad 24/7', 'Terraza', 'Jardín', 'Gimnasio'].map(a => <button key={a} className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${filters.amenity === a ? 'border-emerald-600 bg-emerald-50 text-core' : 'border-slate-200 hover:border-emerald-400'}`} onClick={() => apply({ ...filters, amenity: filters.amenity === a ? '' : a })}>✦ {a}</button>)}</div>
        <div className="mt-4"><p className="mb-2 text-xs font-semibold text-slate-500">Tu estilo de vida <span className="font-normal">· combina las opciones que te importan</span></p><div className="flex flex-wrap gap-2">{lifestyles.map(({ label, icon }) => <button key={label} type="button" aria-pressed={filters.lifestyle.includes(label)} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition ${filters.lifestyle.includes(label) ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-700 hover:border-emerald-400'}`} onClick={() => apply({ ...filters, lifestyle: filters.lifestyle.includes(label) ? filters.lifestyle.filter(item => item !== label) : [...filters.lifestyle, label] })}><span aria-hidden="true">{icon}</span>{label}</button>)}</div><p className="mt-2 text-xs text-slate-400">Características ilustrativas del inventario de demostración.</p></div>
        <div className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3">
          <div className="flex flex-wrap items-center gap-2"><button aria-expanded={adv} aria-controls="filtros" className={secondary} onClick={() => setAdv(!adv)}><Icon name="filter" size={16} /> Filtros <Icon name="down" size={14} /></button>{operations.map(op => <button key={op} aria-pressed={filters.op === op} onClick={() => apply({ ...filters, op: filters.op === op ? '' : op })} className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${filters.op === op ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 hover:bg-slate-50'}`}>{op}</button>)}{JSON.stringify(filters) !== JSON.stringify(blank) && <button className="min-h-11 px-2 text-sm font-semibold text-core hover:underline" onClick={() => apply(blank)}>Limpiar</button>}</div>
          <div aria-label="Vista de resultados" className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">{[['grid', 'Cuadrícula'], ['list', 'Lista'], ['map', 'Mapa']].map(([key, text]) => <button key={key} aria-label={text} aria-pressed={view === key} title={text} className={`grid size-11 place-items-center rounded-md ${view === key ? 'bg-white text-core shadow-sm' : 'text-slate-600 hover:text-core'}`} onClick={() => setView(key)}><Icon name={key} size={17} /></button>)}</div>
        </div>
        {adv && <form className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-6" id="filtros" onSubmit={e => { e.preventDefault(); apply(draft); setAdv(false) }}>{[['beds', 'Dormitorios'], ['baths', 'Baños'], ['parking', 'Estacionamientos'], ['area', 'Superficie m² mínima']].map(([key, label]) => <label className="grid gap-1 text-sm font-semibold" key={key}>{label}<input className={input} type="number" min="0" placeholder="Cualquiera" value={String(draft[key as keyof Filters])} onChange={e => update(key as keyof Filters, e.target.value)} /></label>)}<label className="grid gap-1 text-sm font-semibold">Amenidad<select className={input} value={draft.amenity} onChange={e => update('amenity', e.target.value)}><option value="">Todas</option>{['Piscina', 'Seguridad 24/7', 'Terraza', 'Jardín', 'Gimnasio', 'Ascensor'].map(a => <option key={a}>{a}</option>)}</select></label><button className={`${primary} self-end`}>Aplicar filtros</button></form>}
        <div className={`grid items-start gap-6 ${view === 'map' ? '' : 'lg:grid-cols-[minmax(0,1.48fr)_minmax(0,1fr)]'}`}>
          {view !== 'map' && <div className={`grid min-w-0 gap-4 ${view === 'grid' ? 'sm:grid-cols-2' : ''}`}>{items.length ? items.map((p, index) => <Card key={p.id} p={p} index={index} saved={saved.includes(p.slug)} active={active === p.slug} list={view === 'list'} compared={comparison.includes(p.slug)} onCompare={() => toggleCompare(p.slug)} onSave={() => toggle(p.slug)} onHover={setActive} onOpen={() => open(p.slug)} onContact={() => contact('Contacto', p)} />) : <div className={`${panel} col-span-full grid min-h-[220px] place-content-center gap-3 p-5 text-center`}><h3 className="font-display text-xl font-extrabold">{onlySaved ? 'Todavía no guardaste propiedades' : 'No encontramos propiedades'}</h3><p className="text-sm text-slate-600">Explora el catálogo o cambia tus filtros de búsqueda.</p><button className={`${secondary} mx-auto`} onClick={() => {setQuery(''); apply(blank)}}>Explorar catálogo</button></div>}</div>}
          <aside className="lg:sticky lg:top-4"><MapPanel items={items} active={active} highlight={setActive} open={open} /></aside>
        </div>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-slate-50"><div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-9 xl:px-14"><Logo /><p className="text-sm text-slate-600">Santa Cruz de la Sierra, Bolivia · Propiedades y gestión inmobiliaria</p><button className={secondary} onClick={() => contact('Visita')}><Icon name="calendar" /> Agendar visita</button></div></footer>
    {detail && !request && <Detail p={detail} onClose={() => open('')} contact={contact} />}
    {request && (request.kind === 'Visita' || !request.property || requestedProperty) && <RequestDialog kind={request.kind} property={requestedProperty} properties={properties} close={() => setRequest(undefined)} />}
    {comparison.length > 0 && <div className="fixed inset-x-3 bottom-4 z-30 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/30 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur"><div><strong>Comparador</strong><p className="text-xs text-slate-300">{comparison.length} de 3 propiedades seleccionadas</p></div><div className="flex gap-2"><button className="px-3 text-sm" onClick={() => setData(d => ({ ...d, comparison: [] }))}>Limpiar</button><button className={primary} disabled={comparison.length < 2} onClick={() => setCompareOpen(true)}>Comparar ahora →</button></div></div>}
    {compareOpen && <Compare items={properties.filter(p => comparison.includes(p.slug))} onClose={() => setCompareOpen(false)} />}
    {favoritesOpen && <Dialog title="Tus favoritos" onClose={() => setFavoritesOpen(false)}><div className="space-y-3 p-5"><p className="text-sm text-slate-500">Tu selección se guarda en este navegador.</p>{properties.filter(p => saved.includes(p.slug)).map(p => <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"><div><button className="text-left font-bold hover:text-core" onClick={() => { setFavoritesOpen(false); open(p.slug) }}>{p.title}</button><p className="text-sm text-slate-500">{p.zone} · {money(p.price)}</p></div><button className="text-xs font-bold text-core" onClick={() => setData(d => ({ ...d, priceAlerts: d.priceAlerts.includes(p.slug) ? d.priceAlerts.filter(s => s !== p.slug) : [...d.priceAlerts, p.slug] }))}>{priceAlerts.includes(p.slug) ? '✓ Alerta activa' : 'Activar alerta'}</button></div>)}{!saved.length && <p className="py-8 text-center text-slate-500">Guarda propiedades con el corazón para encontrarlas aquí.</p>}<p className="text-xs text-slate-400">Las alertas son simuladas para esta demostración.</p></div></Dialog>}
  </div>
}
