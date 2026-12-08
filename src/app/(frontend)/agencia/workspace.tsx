'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { Automation, Closing, Lead, Property, Visit } from '@/payload-types'
import { updateAgency } from '../actions'
import { Dialog, Icon, Logo, Picture, ViewSwitch, input, money, panel, photos, primary, secondary } from '../ui'

const nav = [['grid', 'Dashboard'], ['building', 'Propiedades'], ['pipeline', 'Pipeline de ventas'], ['calendar', 'Agenda y visitas'], ['users', 'Clientes / Leads'], ['dollar', 'Comisiones y finanzas'], ['bolt', 'Automatizaciones']]
const stages: Lead['stage'][] = ['Nuevo lead', 'Contactado', 'Visita agendada', 'Negociación', 'Reserva / cierre']
const listingStates: Property['status'][] = ['Disponible', 'Reservada', 'Vendida', 'En Revisión']
const fmt = new Intl.DateTimeFormat('es-BO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/La_Paz' })
const date = (value?: string | null) => value ? fmt.format(new Date(value)) : 'Sin fecha asignada'
const title = (p: unknown) => (p && typeof p === 'object' && 'title' in p ? String(p.title) : 'Sin propiedad asignada')
const badge = 'inline-block whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900'
const total = (c: Closing) => c.value * c.rate / 100
type Data = { properties: Property[]; leads: Lead[]; visits: Visit[]; closings: Closing[]; automations: Automation[]; demo: boolean; now: string }

function buildDemo(properties: Property[], now: string) {
  const at = (days: number) => new Date(Date.parse(now) + days * 86400000).toISOString()
  const createdAt = at(-1), updatedAt = createdAt
  const leads: Lead[] = properties.length ? ['Sofía Arce', 'Nicolás Méndez', 'Valeria Paredes', 'Diego Salinas', 'Gabriela Rocha', 'Emilia Vargas', 'Lorenzo Rivas'].map((name, i) => {
    const property = properties[i % properties.length]
    return { id: `demo-lead-${i}`, name, property, budget: property.price, stage: stages[[0, 0, 1, 2, 3, 4, 3][i]], temperature: i % 3 === 0 ? 'Caliente' : i % 3 === 1 ? 'Tibio' : 'Frío', source: ['Portal Web', 'Instagram Ads', 'Referido', 'WhatsApp'][i % 4], agent: property.agentName || 'Equipo InmoCore', createdAt: at(-i * 3), updatedAt, lastContact: at(-i) }
  }) : []
  const visits: Visit[] = leads.slice(1, 4).map((l, i) => ({ id: `demo-visit-${i}`, name: l.name, email: `ejemplo${i + 1}@example.com`, property: l.property, kind: 'Visita', mode: i ? 'Virtual' : 'Presencial', startsAt: at(i + 1), status: i ? 'Pendiente' : 'Confirmada', createdAt, updatedAt }))
  const closings: Closing[] = properties.length ? [0, -12, -25, -44, -52, -81].map((d, i) => ({ id: `demo-cierre-${i}`, closedAt: at(d), property: properties[i % properties.length], value: [245000, 188000, 275000, 156000, 345000, 112000][i], rate: 3, listingShare: 25, sellingShare: 35, payment: i < 2 ? 'Pendiente' : 'Cobrado', createdAt, updatedAt })) : []
  const automations: Automation[] = ['Seguimiento de visitas', 'Vencimiento de exclusividad', 'Comisiones pendientes'].map((title, i) => ({ id: `demo-alerta-${i}`, title, description: ['Mostrar próximas visitas en el panel.', 'Mostrar contratos que vencen en los próximos 7 días.', 'Mostrar cobros pendientes en el panel.'][i], enabled: true, createdAt, updatedAt }))
  return { leads, visits, closings, automations }
}

function Table({ heads, children }: { heads: string[]; children: ReactNode }) {
  return <div className={`${panel} w-full overflow-x-auto`}><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50 text-slate-600"><tr>{heads.map(h => <th className="px-4 py-3.5 font-semibold" key={h}>{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 [&_td]:px-4 [&_td]:py-3">{children}</tbody></table></div>
}

function Empty({ children }: { children: ReactNode }) {
  return <div className={`${panel} grid min-h-28 place-content-center gap-2 p-5 text-center text-sm text-slate-600`}>{children}</div>
}

function Chart({ periods }: { periods: { label: string; inlet: number; outlet: number }[] }) {
  const max = Math.max(4, ...periods.flatMap(p => [p.inlet, p.outlet])), cap = Math.ceil(max / 4) * 4
  const step = 550 / periods.length, x = (i: number) => 45 + step * (i + 0.5), y = (v: number) => 181 - (v / cap) * 144
  return <div className={`${panel} min-w-0 p-5 sm:p-6`}><h2 className="font-display text-xl font-extrabold">Captaciones vs. cierres</h2><p className="mt-1 text-sm text-slate-600">Evolución del inventario y operaciones concretadas</p><div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-emerald-400"/> Captaciones</span><span className="inline-flex items-center gap-2"><span className="h-0.5 w-4 bg-indigo-700"/> Cierres</span></div><div className="overflow-x-auto"><svg role="img" aria-label={periods.map(p => `${p.label}: ${p.inlet} captaciones, ${p.outlet} cierres`).join('. ')} viewBox="0 0 610 216" className="mt-3 min-w-[450px] max-w-full">
    {[0, 1, 2, 3, 4].map(i => <g key={i}><line x1="42" x2="600" y1={y(i * cap / 4)} y2={y(i * cap / 4)} stroke="#e2e8f0" strokeDasharray="4 4"/><text x="33" y={y(i * cap / 4) + 4} textAnchor="end" fontSize="12" fill="#475569">{i * cap / 4}</text></g>)}
    {periods.map((p, i) => <g key={p.label}><rect rx="5" fill="#34d399" x={x(i) - Math.min(17, step / 4)} width={Math.min(34, step / 2)} y={y(p.inlet)} height={Math.max(0, 181 - y(p.inlet))}/><text x={x(i)} y="207" textAnchor="middle" fontSize="13" fill="#475569">{p.label}</text></g>)}
    <polyline points={periods.map((p, i) => `${x(i)},${y(p.outlet)}`).join(' ')} fill="none" stroke="#4338ca" strokeWidth="3" strokeLinejoin="round"/>
    {periods.map((p, i) => <circle key={p.label} cx={x(i)} cy={y(p.outlet)} r="4.5" fill="#4338ca" stroke="white" strokeWidth="1.5"/>)}
  </svg></div></div>
}

export function Agency(data: Data) {
  const { demo, now } = data
  const router = useRouter()
  const [demoData, setDemo] = useState(() => ({ properties: data.properties, ...buildDemo(data.properties, now) }))
  const { properties, leads, visits, closings, automations } = demo ? demoData : data
  const [tab, setTab] = useState(0), [period, setPeriod] = useState(3), [search, setSearch] = useState(''), [status, setStatus] = useState('')
  const [note, notify] = useState(''), [busy, setBusy] = useState(false), [edit, setEdit] = useState<Property>(), [pdf, setPdf] = useState<Property>()
  const [drag, setDrag] = useState<Lead>(), [over, setOver] = useState(''), [finance, setFinance] = useState([245000, 3, 25, 35])
  const [sale, rate, listing, selling] = finance, gross = sale * rate / 100
  const openTab = (i: number) => { setTab(i); setSearch(''); setStatus(''); notify(''); window.scrollTo({ top: 0 }) }
  const current = new Date(now)
  const start = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - period + 1, 1))
  const matchingClosings = closings.filter(c => Date.parse(c.closedAt) >= +start && Date.parse(c.closedAt) <= +current)
  const matchingLeads = leads.filter(l => Date.parse(l.createdAt) >= +start && Date.parse(l.createdAt) <= +current)
  const periods = Array.from({ length: period }, (_, i) => {
    const lower = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1)), upper = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i + 1, 1))
    const inMonth = (v: string) => Date.parse(v) >= +lower && Date.parse(v) < +upper && Date.parse(v) <= +current
    const base = properties.filter(p => inMonth(p.createdAt)).length
    const simulated = demo && i < period - 1 && properties.length ? 2 + (i % 5) : 0
    return { label: new Intl.DateTimeFormat('es-BO', { month: 'short', timeZone: 'UTC' }).format(lower), inlet: base + simulated, outlet: matchingClosings.filter(c => inMonth(c.closedAt)).length }
  })
  const converted = matchingLeads.filter(l => l.stage === stages[4]).length
  const metrics = [
    ['dollar', 'Volumen total cerrado', money(matchingClosings.reduce((sum, c) => sum + c.value, 0)), `${matchingClosings.length} operaciones en el periodo`],
    ['building', 'Propiedades activas', properties.filter(p => p.status === 'Disponible').length, `${properties.length} inmuebles en cartera`],
    ['users', 'Nuevos leads', matchingLeads.length, `${matchingLeads.length ? Math.round(100 * converted / matchingLeads.length) : 0}% han llegado a reserva o cierre`],
    ['trend', 'Comisiones proyectadas', money(matchingClosings.filter(c => c.payment === 'Pendiente').reduce((sum, c) => sum + total(c), 0)), 'Comisiones pendientes de cobro'],
  ]
  const rule = (label: string) => automations.find(a => a.title === label)?.enabled !== false
  const activity = [
    ...leads.map(l => ({ id: l.id, icon: 'users', headline: `Lead interesado: ${l.name}`, text: title(l.property), time: l.lastContact || l.createdAt })),
    ...(rule('Seguimiento de visitas') ? visits.filter(v => v.kind === 'Visita' && v.status !== 'Cancelada' && Date.parse(v.startsAt || '') > +current).map(v => ({ id: v.id, icon: 'calendar', headline: `Visita ${v.status.toLowerCase()}: ${v.name}`, text: title(v.property), time: v.startsAt || v.createdAt })) : []),
    ...(rule('Vencimiento de exclusividad') ? properties.filter(p => { const time = Date.parse(p.exclusiveUntil || ''); return time > +current && time - +current < 7 * 86400000 }).map(p => ({ id: `exclusive-${p.id}`, icon: 'bell', headline: 'Exclusividad por vencer', text: p.title, time: p.exclusiveUntil! })) : []),
    ...(rule('Comisiones pendientes') ? closings.filter(c => c.payment === 'Pendiente').slice(0, 2).map(c => ({ id: c.id, icon: 'dollar', headline: 'Comisión pendiente', text: title(c.property), time: c.closedAt })) : []),
  ].sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
  const match = (value: string) => value.toLocaleLowerCase('es').includes(search.trim().toLocaleLowerCase('es'))
  const change = async (type: string, id: string, value: string, values?: FormData) => {
    notify(''); const form = values ?? new FormData(); form.set('value', value)
    if (demo) {
      setDemo(prev => {
        const patch = <T extends { id: string }>(list: T[], fields: Partial<T>) => list.map(item => item.id === id ? { ...item, ...fields } : item)
        if (type === 'lead') return { ...prev, leads: patch(prev.leads, { stage: value as Lead['stage'] }) }
        if (type === 'visit') return { ...prev, visits: patch(prev.visits, { status: value as Visit['status'] }) }
        if (type === 'closing') return { ...prev, closings: patch(prev.closings, { payment: value as Closing['payment'] }) }
        if (type === 'automation') return { ...prev, automations: patch(prev.automations, { enabled: value === 'true' }) }
        return { ...prev, properties: patch(prev.properties, { title: String(form.get('title')), price: Number(form.get('price')), status: value as Property['status'] }) }
      })
      notify('Cambio aplicado en la demostración.'); setEdit(undefined); return
    }
    setBusy(true)
    try { const result = await updateAgency(type, id, form); if (result.ok) { notify('Cambio guardado.'); setEdit(undefined); router.refresh() } else notify(result.error || 'No se pudo guardar.') }
    catch { notify('No se pudo guardar el cambio.') }
    finally { setBusy(false) }
  }
  const copy = async (p: Property) => {
    if (!['Disponible', 'Reservada'].includes(p.status)) { notify('Esta propiedad no está visible en el portal.'); return }
    try { await navigator.clipboard.writeText(`${location.origin}/#ficha=${p.slug}`); notify('Enlace de la ficha copiado.') }
    catch { notify('No se pudo copiar el enlace en este navegador.') }
  }
  const periodSelect = <select aria-label="Periodo del dashboard" className={input} value={period} onChange={e => setPeriod(Number(e.target.value))}><option value="1">Este mes</option><option value="3">Trimestre</option><option value="12">Año</option></select>
  const searchBox = (placeholder: string) => <label className="relative min-w-0 flex-1 sm:max-w-80"><Icon name="search" className="absolute top-3 left-3 text-slate-500" size={17} /><input aria-label={placeholder} className={`${input} pl-9`} placeholder={placeholder} value={search} onChange={e => setSearch(e.target.value)} /></label>
  const shownProperties = properties.filter(p => match(`${p.title} ${p.zone} ${p.reference} ${p.owner || ''}`) && (!status || p.status === status))
  const shownLeads = leads.filter(l => match(`${l.name} ${title(l.property)} ${l.agent} ${l.source}`))
  const shownVisits = visits.filter(v => match(`${v.name} ${title(v.property)}`) && (!status || v.status === status))
  const subtitle = ['Monitorea el rendimiento de tu agencia desde un solo lugar.', 'Administra tu inventario y las fichas del portal.', 'Organiza tus oportunidades de principio a fin.', 'Consulta y responde a las solicitudes del portal.', 'Consulta el historial de tus oportunidades comerciales.', 'Controla cierres, liquidaciones y cobros.', 'Configura las alertas que aparecen en el dashboard.'][tab]
  return <div className="min-h-screen bg-[#f8fafc] text-ink lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
    <aside className="bg-ink px-4 pt-5 pb-3 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-5 lg:py-6">
      <div className="flex flex-wrap items-center justify-between"><Logo dark /><span className="rounded-full bg-emerald-900 px-2 py-1 text-xs font-bold text-emerald-100 lg:hidden">CRM</span></div>
      <p className="mt-9 mb-3 hidden pl-2 text-xs font-bold tracking-[.15em] text-slate-400 uppercase lg:block">Espacio de trabajo</p>
      <nav aria-label="Módulos del CRM" className="mt-3 flex flex-wrap gap-1 lg:mt-0 lg:flex-col">{nav.map(([icon, label], i) => <button key={label} onClick={() => openTab(i)} aria-current={i === tab ? 'page' : undefined} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-semibold transition ${tab === i ? 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25' : 'text-slate-200 hover:bg-slate-800'}`}><Icon name={icon} size={17} />{label}</button>)}</nav>
      <div className="mt-auto hidden items-center gap-3 border-t border-slate-700 pt-5 lg:flex"><span className="grid size-10 place-items-center rounded-full bg-slate-700 text-sm font-bold">DC</span><div className="text-sm"><p className="font-bold">Dirección Comercial</p><p className="text-slate-300">{demo ? 'Vista de ejemplo' : 'Área interna'}</p></div></div>
    </aside>
    <div className="min-w-0">
      <header className="flex min-h-[76px] flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 sm:px-8"><div className="flex items-center gap-2 text-sm font-semibold"><span className="text-slate-600">Agencia</span><Icon name="next" size={14} className="text-slate-500" />{nav[tab][1]}</div><ViewSwitch agency /></header>
      <main className="mx-auto max-w-[1500px] px-4 pt-6 pb-12 sm:px-8">
        {demo && <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-950"><span><strong>Modo demostración.</strong> Los cambios no se guardan ni afectan al portal.</span><Link className="inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-4" href="/admin">Acceso del equipo <Icon name="arrow" size={15}/></Link></div>}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs font-extrabold tracking-[.15em] text-core uppercase"><span className="size-2 rounded-full bg-emerald-500" /> InmoCore · Área de agencia</div><h1 className="font-display text-[clamp(1.75rem,3.2vw,2.65rem)] leading-tight font-extrabold tracking-[-.045em]">{tab === 0 ? `${current.getUTCHours() >= 16 ? 'Buenas tardes' : 'Buenos días'}, Dirección Comercial` : nav[tab][1]}</h1><p className="mt-2 text-sm text-slate-600">{subtitle}</p></div>{tab === 0 && periodSelect}</div>
        {note && <p role="status" className="mb-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800">{note}</p>}
        {tab === 0 && <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([icon, label, value, hint]) => <article className={`${panel} p-5 transition hover:border-emerald-300`} key={label}><span className="mb-4 grid size-10 place-items-center rounded-lg bg-emerald-50 text-core"><Icon name={String(icon)} size={19}/></span><p className="text-sm font-semibold text-slate-600">{label}</p><p className="mt-1 font-display text-[30px] font-extrabold tracking-tight tabular-nums">{value}</p><p className="mt-2 text-sm text-slate-600">{hint}</p></article>)}</div>
          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(285px,1fr)]"><Chart periods={periods}/><section className={`${panel} p-5 sm:p-6`}><h2 className="font-display text-xl font-extrabold">Actividad y alertas</h2><div className="mt-3 divide-y divide-slate-100">{activity.slice(0, 5).map(a => <div className="flex gap-3 py-3" key={a.id}><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-core"><Icon name={a.icon} size={17}/></span><div><p className="text-sm font-bold">{a.headline}</p><p className="mt-1 text-sm text-slate-600">{a.text} · {date(a.time)}</p></div></div>)}{!activity.length && <p className="py-4 text-sm text-slate-600">Sin actividad por el momento.</p>}</div><button onClick={() => openTab(3)} className="mt-2 flex min-h-11 items-center gap-2 text-sm font-bold text-core">Ver agenda <Icon name="arrow" size={15}/></button></section></div>
        </>}
        {tab === 1 && <><div className="mb-4 flex flex-wrap gap-3">{searchBox('Buscar propiedad, código o zona')}<select aria-label="Estado de propiedad" className={`${input} w-auto`} value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos los estados</option>{listingStates.map(s => <option key={s}>{s}</option>)}</select></div>{shownProperties.length ? <Table heads={['Propiedad', 'Propietario', 'Precio', 'Estado', 'Vistas / consultas', 'Acciones']}>{shownProperties.map(p => <tr className="hover:bg-slate-50" key={p.id}><td><div className="flex min-w-52 items-center gap-3"><div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">{photos(p)[0] && <Picture src={photos(p)[0].url} alt={photos(p)[0].alt} sizes="64px"/>}</div><div><p className="font-bold">{p.title}</p><p className="mt-1 text-slate-600">{p.reference} · {p.zone}</p></div></div></td><td>{p.owner || '—'}</td><td className="font-bold tabular-nums">{money(p.price)}</td><td><span className={badge}>{p.status}</span></td><td className="tabular-nums">{p.views ?? '—'} / {p.inquiries ?? '—'}</td><td><div className="flex gap-1">{[['edit', 'Editar', () => setEdit(p)], ['list', 'Ficha PDF', () => setPdf(p)], ['copy', 'Copiar enlace', () => void copy(p)]].map(([icon, label, fn]) => <button key={String(label)} title={String(label)} aria-label={String(label)} onClick={fn as () => void} className="grid size-11 place-items-center rounded-lg hover:bg-emerald-50 hover:text-core"><Icon name={String(icon)} size={17}/></button>)}</div></td></tr>)}</Table> : <Empty>No hay propiedades que coincidan con la búsqueda.</Empty>}</>}
        {tab === 2 && <><div className="mb-4 flex gap-3">{searchBox('Buscar oportunidades')}</div><div className="grid items-start gap-3 sm:grid-cols-2 2xl:grid-cols-5">{stages.map((stage, i) => { const filtered = shownLeads.filter(l => l.stage === stage); return <section key={stage} onDragOver={e => { e.preventDefault(); setOver(stage) }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver('') }} onDrop={e => { e.preventDefault(); setOver(''); if (drag && drag.stage !== stage) void change('lead', drag.id, stage); setDrag(undefined) }} className={`min-h-48 rounded-xl border p-3 ${over === stage ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-slate-100'}`}><h2 className="mb-3 flex items-center justify-between gap-2 text-sm font-bold"><span>{i + 1}. {stage}</span><span className="rounded-full bg-white px-2 py-1 text-xs">{filtered.length}</span></h2><div className="grid gap-3">{filtered.map(l => <article key={l.id} draggable={!busy} onDragStart={e => { setDrag(l); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', l.id) }} onDragEnd={() => { setDrag(undefined); setOver('') }} className={`${panel} cursor-grab p-3 active:cursor-grabbing`}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{l.name}</h3><span className={`rounded px-2 py-1 text-xs font-bold ${l.temperature === 'Caliente' ? 'bg-amber-100 text-amber-950' : 'bg-slate-100 text-slate-700'}`}>{l.temperature}</span></div><p className="mt-2 text-sm text-slate-600">{title(l.property)}</p><p className="my-2 text-lg font-bold tabular-nums">{money(l.budget)}</p><p className="text-sm text-slate-600">{l.source} · {l.agent}</p><p className="my-2 text-sm text-slate-600">{l.lastContact ? `Último contacto: hace ${Math.max(0, Math.floor((+current - Date.parse(l.lastContact)) / 86400000))} días` : 'Aún sin contacto'}</p><select aria-label={`Mover a ${l.name} a otra etapa`} className={input} disabled={busy} value={l.stage} onChange={e => void change('lead', l.id, e.target.value)}>{stages.map(s => <option key={s}>{s}</option>)}</select></article>)}{!filtered.length && <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600">No hay oportunidades.</p>}</div></section> })}</div></>}
        {tab === 3 && <><div className="mb-4 flex flex-wrap gap-3">{searchBox('Buscar visitas o solicitudes')}<select aria-label="Estado de la solicitud" className={`${input} w-auto`} value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos los estados</option>{['Pendiente', 'Confirmada', 'Cancelada'].map(s => <option key={s}>{s}</option>)}</select></div>{shownVisits.length ? <Table heads={['Cliente', 'Solicitud', 'Propiedad / mensaje', 'Fecha (Bolivia)', 'Estado']}>{shownVisits.map(v => <tr key={v.id}><td><strong>{v.name}</strong><p className="text-slate-600">{v.email}</p></td><td>{v.kind}{v.kind === 'Visita' && ` · ${v.mode}`}</td><td>{title(v.property)}{v.message && <p className="max-w-[250px] text-slate-600">{v.message}</p>}</td><td>{date(v.startsAt)}</td><td><select aria-label={`Estado de ${v.name}`} disabled={busy} className={input} value={v.status} onChange={e => void change('visit', v.id, e.target.value)}>{['Pendiente', 'Confirmada', 'Cancelada'].map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</Table> : <Empty>No hay solicitudes que coincidan.</Empty>}</>}
        {tab === 4 && <><div className="mb-4 flex">{searchBox('Buscar clientes o leads')}</div>{shownLeads.length ? <Table heads={['Cliente', 'Propiedad', 'Origen', 'Agente', 'Etapa']}>{shownLeads.map(l => <tr key={l.id}><td><strong>{l.name}</strong><p className="text-slate-600">{l.email}</p></td><td>{title(l.property)}</td><td>{l.source}</td><td>{l.agent}</td><td><span className={badge}>{l.stage}</span></td></tr>)}</Table> : <Empty>No hay leads que coincidan.</Empty>}</>}
        {tab === 5 && <><section className={`${panel} mb-5 p-5`}><h2 className="font-display text-xl font-extrabold">Simulador de comisiones</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{['Valor de venta (USD)', 'Comisión de agencia (%)', 'Agente captador (%)', 'Agente vendedor (%)'].map((label, i) => <label key={label} className="grid gap-1 text-sm font-semibold">{label}<input type="number" min="0" max={i === 0 ? 100000000 : i === 2 ? 100 - selling : i === 3 ? 100 - listing : 100} value={finance[i]} step={i === 0 ? 1 : .1} className={input} onChange={e => setFinance(finance.map((n, index) => index === i ? Math.max(0, Math.min(Number(e.target.max), Number(e.target.value))) : n))} /></label>)}</div><div className="mt-4 grid gap-3 rounded-lg bg-emerald-50 p-4 text-sm sm:grid-cols-2 xl:grid-cols-4">{[['Comisión bruta', gross], ['Captación', gross * listing / 100], ['Venta', gross * selling / 100], ['Retención de agencia', gross * (100 - listing - selling) / 100]].map(([label, value]) => <div key={label}><p>{label}</p><p className="mt-1 text-xl font-bold text-emerald-950 tabular-nums">{money(Number(value))}</p></div>)}</div></section>
        {closings.length ? <Table heads={['Cierre', 'Valor de venta', 'Comisión', 'Captación', 'Venta', 'Agencia', 'Pago']}>{closings.map(c => <tr className="tabular-nums" key={c.id}><td><strong>{title(c.property)}</strong><p className="text-slate-600">{date(c.closedAt)}</p></td><td>{money(c.value)}</td><td>{money(total(c))} · {c.rate}%</td><td>{money(total(c) * c.listingShare / 100)}</td><td>{money(total(c) * c.sellingShare / 100)}</td><td>{money(total(c) * (100 - c.listingShare - c.sellingShare) / 100)}</td><td><select aria-label={`Pago de ${title(c.property)}`} disabled={busy} className={input} value={c.payment} onChange={e => void change('closing', c.id, e.target.value)}><option>Pendiente</option><option>Cobrado</option></select></td></tr>)}</Table> : <Empty>No hay cierres registrados.</Empty>}</>}
        {tab === 6 && <div className="grid gap-3">{automations.map(a => <article className={`${panel} flex flex-wrap items-center justify-between gap-3 p-4`} key={a.id}><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-lg bg-emerald-50 text-core"><Icon name="bolt" /></div><div><h2 className="font-bold">{a.title}</h2><p className="mt-1 text-sm text-slate-600">{a.description}</p></div></div><button disabled={busy} role="switch" aria-label={a.title} aria-checked={!!a.enabled} className={a.enabled ? primary : secondary} onClick={() => void change('automation', a.id, String(!a.enabled))}>{a.enabled ? 'Activada' : 'Desactivada'}</button></article>)}{!automations.length && <Empty>No hay alertas configuradas.</Empty>}</div>}
      </main>
    </div>
    {edit && <Dialog title={`Editar ${edit.reference}`} onClose={() => { setEdit(undefined); notify('') }}><form className="grid gap-4 p-6" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const values = new FormData(e.currentTarget); void change('property', edit.id, String(values.get('status')), values) }}><label className="grid gap-1 text-sm font-semibold">Título<input name="title" required maxLength={180} className={input} defaultValue={edit.title} /></label><label className="grid gap-1 text-sm font-semibold">Precio USD<input name="price" type="number" required min="0" max="100000000" className={input} defaultValue={edit.price} /></label><label className="grid gap-1 text-sm font-semibold">Estado<select name="status" className={input} defaultValue={edit.status}>{listingStates.map(s => <option key={s}>{s}</option>)}</select></label>{note && <p role="alert" className="text-sm text-red-800">{note}</p>}<button disabled={busy} className={primary}>{busy ? 'Guardando…' : 'Guardar cambios'}</button></form></Dialog>}
    {pdf && <Dialog title="Ficha para imprimir o guardar en PDF" onClose={() => setPdf(undefined)}><div className="grid gap-3 p-6"><h2 className="font-display text-2xl font-extrabold">{pdf.title}</h2><p className="font-bold">{money(pdf.price)} USD · {pdf.operation}</p><p>{pdf.reference} · {pdf.zone} · {pdf.area} m²</p>{photos(pdf)[0] && <div className="relative h-48 overflow-hidden rounded-lg"><Picture src={photos(pdf)[0].url} alt={photos(pdf)[0].alt} sizes="460px" /></div>}<p className="text-sm text-slate-600">{pdf.description}</p><button className={primary} onClick={() => window.print()}>Imprimir / Guardar PDF</button></div></Dialog>}
  </div>
}
