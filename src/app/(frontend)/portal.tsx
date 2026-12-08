'use client'

import { useEffect, useState, type FormEvent } from 'react'
import type { Property, Visit } from '@/payload-types'
import { requestVisit } from './actions'
import { Dialog, Features, Icon, Logo, Picture, ViewSwitch, input, money, panel, photos, primary, secondary } from './ui'

const operations = ['Venta', 'Alquiler', 'Anticrético']
const kinds = ['Casa', 'Departamento', 'Oficina', 'Terreno', 'Local comercial']
const blank = { op: '', kind: '', zone: '', max: '', beds: '', baths: '', parking: '', area: '', amenity: '', project: false }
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

function Card({ p, saved, active, onSave, onHover, onOpen, onContact, list }: { p: Property; saved: boolean; active: boolean; onSave: () => void; onHover: (value: string) => void; onOpen: () => void; onContact: () => void; list: boolean }) {
  const [slide, setSlide] = useState(0), gallery = photos(p), photo = gallery[slide % (gallery.length || 1)]
  return <article onMouseEnter={() => onHover(p.slug)} onMouseLeave={() => onHover('')} className={`group overflow-hidden rounded-xl border bg-white shadow-[0_4px_15px_#0f172a0b] transition hover:-translate-y-0.5 hover:shadow-lg ${active ? 'border-emerald-600' : 'border-slate-200'} ${list ? 'sm:grid sm:grid-cols-[minmax(180px,40%)_1fr]' : ''}`}>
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
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5"><button onClick={onOpen} className="flex min-h-11 items-center gap-2 text-sm font-bold text-core hover:underline">Ver propiedad <Icon name="arrow" size={15} /></button><Contact p={p} fallback={onContact} compact /></div>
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
  return <section className={`${panel} mt-6 p-5`}><h3 className="font-display text-xl font-extrabold">Calculadora hipotecaria</h3><p className="mt-1 text-sm text-slate-600">Simula tu financiamiento en USD.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">{settings.map((item, i) => <label className="block text-sm font-semibold" key={item.name}><span className="flex justify-between gap-2"><span>{item.name}</span><span className="text-core tabular-nums">{item.label}</span></span><input className="h-11 w-full accent-emerald-700" type="range" min={item.min} max={item.max} step={item.step} value={values[i]} onChange={e => setValues(values.map((v, at) => at === i ? Number(e.target.value) : v))} /></label>)}</div><div className="mt-2 rounded-lg bg-emerald-50 p-4 text-emerald-950"><span className="text-sm font-semibold">Cuota mensual estimada</span><p className="mt-1 text-2xl font-extrabold tabular-nums">{money(monthly)} <span className="text-sm">USD/mes</span></p><p className="mt-2 text-sm">No incluye seguros, impuestos ni gastos bancarios.</p></div></section>
}

function Detail({ p, onClose, contact }: { p: Property; onClose: () => void; contact: (kind: Visit['kind'], p: Property) => void }) {
  const gallery = photos(p), [selected, select] = useState(0)
  const agent = p.agentName || 'Equipo InmoCore', portrait = typeof p.agentPhoto === 'object' ? p.agentPhoto : null
  return <Dialog title="Ficha de propiedad" wide onClose={onClose}><div className="p-5 sm:p-7">
    <div className={`grid gap-2 overflow-hidden rounded-xl ${gallery.length > 1 ? 'grid-cols-4 md:grid-cols-4 md:grid-rows-2' : ''}`}>
      <div className={`relative h-60 sm:h-80 ${gallery.length > 1 ? 'col-span-4 md:col-span-2 md:row-span-2' : ''}`}><Picture src={gallery[selected]?.url} alt={gallery[selected]?.alt || p.title} sizes="(max-width: 768px) 90vw, 60vw" />{p.tour && /^https:\/\//i.test(p.tour) && <a className={`${secondary} absolute bottom-3 left-3`} target="_blank" rel="noreferrer" href={p.tour}><Icon name="globe" /> Ver tour virtual 360°</a>}</div>
      {gallery.slice(1, 5).map((img, i) => <button aria-label={img.alt} aria-pressed={selected === i + 1} onClick={() => select(selected === i + 1 ? 0 : i + 1)} key={img.id} className="relative min-h-20 overflow-hidden hover:brightness-90 aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-core"><Picture src={img.url} alt={img.alt} sizes="24vw" /></button>)}
    </div>
    <div className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_280px]"><div><p className="text-sm font-bold text-core">{p.operation} · {p.reference}</p><h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">{p.title}</h2><p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Icon name="pin" />{p.address || p.zone}, Santa Cruz</p><p className="my-4 text-3xl font-extrabold tabular-nums">{money(p.price)} <span className="text-base text-slate-600">USD</span></p><Features p={p} /><p className="mt-5 leading-relaxed text-slate-700">{p.description || 'Consulta con el asesor para conocer más sobre esta propiedad.'}</p><h3 className="mt-6 font-display text-xl font-extrabold">Amenidades</h3><div className="my-3 flex flex-wrap gap-2">{p.amenities?.length ? p.amenities.map(a => <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-2 text-sm" key={a}><Icon name="check" size={16} className="text-core" />{a}</span>) : <p className="text-sm text-slate-600">No especificadas.</p>}</div>{p.operation === 'Venta' && p.price >= 1000 && <Mortgage price={p.price} />}<h3 className="mt-6 mb-3 font-display text-xl font-extrabold">Ubicación aproximada</h3><MapPanel items={[p]} active={p.slug} highlight={() => {}} open={() => {}} /></div>
    <aside className={`${panel} p-4 md:sticky md:top-20`}><p className="text-sm font-bold text-core">Tu asesor inmobiliario</p><div className="my-4 flex items-center gap-3"><div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 font-bold text-core">{portrait ? <Picture src={portrait.url} alt={portrait.alt} sizes="48px" /> : agent.split(' ').slice(0, 2).map(n => n[0]).join('')}</div><div><p className="font-bold">{agent}</p><p className="flex items-center gap-1 text-sm text-slate-600"><Icon name="star" size={15} className="text-amber-700" /> Asesor de la propiedad</p></div></div>{p.status === 'Disponible' && <button className={`${primary} mb-2 w-full`} onClick={() => contact('Visita', p)}><Icon name="calendar" /> Agendar visita</button>}<Contact p={p} fallback={() => contact('Contacto', p)} /></aside></div>
  </div></Dialog>
}

function RequestDialog({ kind, property, properties, close }: { kind: Visit['kind']; property?: Property; properties: Property[]; close: () => void }) {
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [done, setDone] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage('')
    const data = new FormData(e.currentTarget)
    if (kind === 'Visita') {
      const date = new Date(`${data.get('day')}T${data.get('time')}:00-04:00`)
      if (Number.isFinite(date.getTime())) data.set('date', date.toISOString())
    }
    try { const result = await requestVisit(data); if (result.ok) setDone(true); else setMessage(result.error || 'No se pudo enviar la solicitud.') }
    catch { setMessage('No se pudo conectar con InmoCore. Vuelve a intentarlo.') }
    finally { setBusy(false) }
  }
  return <Dialog title={{ Visita: 'Agenda una visita', Tasación: 'Solicita una tasación', Contacto: 'Contacta con InmoCore' }[kind]} onClose={close}>
    {done ? <div className="p-7"><div className="mb-4 grid size-12 place-items-center rounded-full bg-emerald-100 text-core"><Icon name="check" size={24} /></div><h3 className="text-xl font-bold">Solicitud recibida</h3><p className="my-3 text-slate-600">Un asesor revisará tu solicitud y te contactará por correo. Si pediste una visita, el horario está pendiente de confirmación.</p><button className={primary} onClick={close}>Entendido</button></div> :
    <form className="grid gap-4 p-5 sm:p-7" onSubmit={submit}>
      <p className="text-sm text-slate-600">{property ? property.title : 'Déjanos tus datos y un asesor se pondrá en contacto contigo.'}</p><input type="hidden" name="kind" value={kind} />
      {kind === 'Visita' ? <><label className="grid gap-1 text-sm font-semibold">Propiedad<select name="property" className={input} defaultValue={property?.slug || ''} required><option value="" disabled>Selecciona una propiedad</option>{properties.filter(p => p.status === 'Disponible').map(p => <option key={p.id} value={p.slug}>{p.title}</option>)}</select></label><div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm font-semibold">Fecha<input className={input} type="date" name="day" required min={new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10)} /></label><label className="grid gap-1 text-sm font-semibold">Hora de Bolivia<select className={input} name="time" required><option value="">Elige un horario</option>{['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'].map(t => <option key={t}>{t}</option>)}</select></label></div><label className="grid gap-1 text-sm font-semibold">Modalidad<select className={input} name="mode"><option>Presencial</option><option>Virtual</option></select></label></> : <><input type="hidden" name="mode" value="Presencial" /><input type="hidden" name="property" value={property?.slug ?? ''} /></>}
      <label className="grid gap-1 text-sm font-semibold">Nombre completo<input className={input} required minLength={2} maxLength={180} name="name" autoComplete="name" /></label><label className="grid gap-1 text-sm font-semibold">Correo electrónico<input className={input} type="email" required maxLength={180} name="email" autoComplete="email" /></label>
      {kind !== 'Visita' && <label className="grid gap-1 text-sm font-semibold">Mensaje<textarea className={`${input} py-2`} name="message" rows={3} maxLength={1000} required /></label>}
      {message && <p role="alert" className="text-sm font-semibold text-red-800">{message}</p>}<button type="submit" className={primary} disabled={busy}>{busy ? 'Enviando…' : 'Enviar solicitud'}<Icon name="arrow" size={16} /></button>
    </form>}
  </Dialog>
}

export function Portal({ properties }: { properties: Property[] }) {
  const [draft, setDraft] = useState<Filters>(blank), [filters, setFilters] = useState<Filters>(blank), [adv, setAdv] = useState(false)
  const [view, setView] = useState('grid'), [active, setActive] = useState(''), [selected, setSelected] = useState(''), [request, setRequest] = useState<{ kind: Visit['kind']; property?: Property }>()
  const [saved, setSaved] = useState<string[]>([]), [onlySaved, setOnlySaved] = useState(false), [sort, setSort] = useState('featured')
  const allZones = Array.from(new Set(properties.map(p => p.zone))).sort()
  useEffect(() => {
    try { const value: unknown = JSON.parse(localStorage.getItem('inmocore-favorites') ?? '[]'); if (Array.isArray(value)) setSaved(value.filter(x => typeof x === 'string')); } catch {}
    const sync = () => setSelected(location.hash.startsWith('#ficha=') ? location.hash.slice(7) : '')
    sync(); window.addEventListener('hashchange', sync); return () => window.removeEventListener('hashchange', sync)
  }, [])
  function open(slug: string) { history.replaceState(null, '', slug ? `#ficha=${slug}` : location.pathname); setSelected(slug) }
  function toggle(slug: string) {
    const next = saved.includes(slug) ? saved.filter(s => s !== slug) : [...saved, slug]
    setSaved(next); try { localStorage.setItem('inmocore-favorites', JSON.stringify(next)) } catch {}
  }
  const detail = properties.find(p => p.slug === selected)
  const moveToCatalog = () => document.getElementById('propiedades')?.scrollIntoView()
  const apply = (next: Filters) => { setFilters(next); setDraft(next); setOnlySaved(false); moveToCatalog() }
  const contact = (kind: Visit['kind'], property?: Property) => { setRequest({ kind, property }) }
  const update = (key: keyof Filters, value: string) => setDraft(f => ({ ...f, [key]: value }))
  const items = properties.filter(p => (!onlySaved || saved.includes(p.slug)) && (!filters.op || p.operation === filters.op) && (!filters.kind || p.kind === filters.kind) && (!filters.zone || p.zone === filters.zone) && (!filters.max || p.price <= Number(filters.max)) && p.beds >= Number(filters.beds) && p.baths >= Number(filters.baths) && p.parking >= Number(filters.parking) && p.area >= Number(filters.area) && (!filters.amenity || p.amenities?.some(a => a === filters.amenity)) && (!filters.project || p.project))
  if (sort === 'asc' || sort === 'desc') items.sort((a, b) => (a.price - b.price) * (sort === 'asc' ? 1 : -1))
  const controls = [
    { label: 'Operación', icon: 'building', field: 'op', placeholder: 'Todas', choices: operations },
    { label: 'Tipo de propiedad', icon: 'home', field: 'kind', placeholder: 'Todos los tipos', choices: kinds },
    { label: 'Ubicación', icon: 'pin', field: 'zone', placeholder: 'Todas las zonas', choices: allZones },
    { label: 'Rango de precio', icon: 'dollar', field: 'max', placeholder: 'Cualquier precio', choices: ['100000', '200000', '300000', '500000'] },
  ] as const
  return <div className="min-h-screen bg-white text-ink">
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
          <Picture src="/inmocore-hero.webp" alt="Residencia contemporánea entre jardines en Santa Cruz" sizes="100vw" priority className="object-[61%_55%]" />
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
        <div className="flex flex-wrap items-center gap-2"><button className={secondary} aria-pressed={onlySaved} onClick={() => { setOnlySaved(!onlySaved); setFilters(blank); setDraft(blank) }}><Icon name="heart" size={16} /> Favoritos{saved.length > 0 && ` (${saved.length})`}</button><label><span className="sr-only">Ordenar propiedades</span><select className={input} value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Relevancia</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></label></div></div>
        <div className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-3">
          <div className="flex flex-wrap items-center gap-2"><button aria-expanded={adv} aria-controls="filtros" className={secondary} onClick={() => setAdv(!adv)}><Icon name="filter" size={16} /> Filtros <Icon name="down" size={14} /></button>{operations.map(op => <button key={op} aria-pressed={filters.op === op} onClick={() => apply({ ...filters, op: filters.op === op ? '' : op })} className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${filters.op === op ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 hover:bg-slate-50'}`}>{op}</button>)}{JSON.stringify(filters) !== JSON.stringify(blank) && <button className="min-h-11 px-2 text-sm font-semibold text-core hover:underline" onClick={() => apply(blank)}>Limpiar</button>}</div>
          <div aria-label="Vista de resultados" className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">{[['grid', 'Cuadrícula'], ['list', 'Lista'], ['map', 'Mapa']].map(([key, text]) => <button key={key} aria-label={text} aria-pressed={view === key} title={text} className={`grid size-11 place-items-center rounded-md ${view === key ? 'bg-white text-core shadow-sm' : 'text-slate-600 hover:text-core'}`} onClick={() => setView(key)}><Icon name={key} size={17} /></button>)}</div>
        </div>
        {adv && <form className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-6" id="filtros" onSubmit={e => { e.preventDefault(); apply(draft); setAdv(false) }}>{[['beds', 'Dormitorios'], ['baths', 'Baños'], ['parking', 'Estacionamientos'], ['area', 'Superficie m² mínima']].map(([key, label]) => <label className="grid gap-1 text-sm font-semibold" key={key}>{label}<input className={input} type="number" min="0" placeholder="Cualquiera" value={String(draft[key as keyof Filters])} onChange={e => update(key as keyof Filters, e.target.value)} /></label>)}<label className="grid gap-1 text-sm font-semibold">Amenidad<select className={input} value={draft.amenity} onChange={e => update('amenity', e.target.value)}><option value="">Todas</option>{['Piscina', 'Seguridad 24/7', 'Terraza', 'Jardín', 'Gimnasio', 'Ascensor'].map(a => <option key={a}>{a}</option>)}</select></label><button className={`${primary} self-end`}>Aplicar filtros</button></form>}
        <div className={`grid items-start gap-6 ${view === 'map' ? '' : 'lg:grid-cols-[minmax(0,1.48fr)_minmax(0,1fr)]'}`}>
          {view !== 'map' && <div className={`grid min-w-0 gap-4 ${view === 'grid' ? 'sm:grid-cols-2' : ''}`}>{items.length ? items.map(p => <Card key={p.id} p={p} saved={saved.includes(p.slug)} active={active === p.slug} list={view === 'list'} onSave={() => toggle(p.slug)} onHover={setActive} onOpen={() => open(p.slug)} onContact={() => contact('Contacto', p)} />) : <div className={`${panel} col-span-full grid min-h-[220px] place-content-center gap-3 p-5 text-center`}><h3 className="font-display text-xl font-extrabold">{onlySaved ? 'Todavía no guardaste propiedades' : 'No encontramos propiedades'}</h3><p className="text-sm text-slate-600">Explora el catálogo o cambia tus filtros de búsqueda.</p><button className={`${secondary} mx-auto`} onClick={() => apply(blank)}>Explorar catálogo</button></div>}</div>}
          <aside className="lg:sticky lg:top-4"><MapPanel items={items} active={active} highlight={setActive} open={open} /></aside>
        </div>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-slate-50"><div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-9 xl:px-14"><Logo /><p className="text-sm text-slate-600">Santa Cruz de la Sierra, Bolivia · Propiedades y gestión inmobiliaria</p><button className={secondary} onClick={() => contact('Visita')}><Icon name="calendar" /> Agendar visita</button></div></footer>
    {detail && !request && <Detail p={detail} onClose={() => open('')} contact={contact} />}
    {request && <RequestDialog {...request} properties={properties} close={() => setRequest(undefined)} />}
  </div>
}
