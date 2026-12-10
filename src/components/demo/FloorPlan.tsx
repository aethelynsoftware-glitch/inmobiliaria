'use client'

import { useState } from 'react'

const rooms = [
  { name: 'Sala y comedor', share: .27, points: '200,30 350,105 260,150 110,75', fill: '#d1e8df' },
  { name: 'Cocina', share: .15, points: '350,105 440,150 350,195 260,150', fill: '#e8eee8' },
  { name: 'Dormitorio principal', share: .22, points: '110,75 260,150 170,195 20,120', fill: '#e9dfd0' },
  { name: 'Dormitorio secundario', share: .16, points: '260,150 350,195 260,240 170,195', fill: '#d9e7ed' },
  { name: 'Baño', share: .08, points: '350,195 395,217.5 305,262.5 260,240', fill: '#ece9e2' },
  { name: 'Terraza', share: .12, points: '395,217.5 440,240 350,285 305,262.5', fill: '#d7e8d0' },
] as const

/** Conceptual illustration: room sizes are estimates, not architectural measurements. */
export function FloorPlan({ area }: { area: number }) {
  const [selected, setSelected] = useState(0)
  const [angle, setAngle] = useState(0)
  const room = rooms[selected]
  return <section aria-label="Plano isométrico interactivo" className="overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-stone-50 via-emerald-50/50 to-white p-4 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Explora los espacios</p><h3 className="mt-1 font-display text-xl font-extrabold">Plano isométrico interactivo</h3></div><div className="flex gap-2"><button type="button" aria-label="Girar plano a la izquierda" onClick={() => setAngle(a => a - 90)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold hover:bg-emerald-50">↶ Girar</button><button type="button" aria-label="Girar plano a la derecha" onClick={() => setAngle(a => a + 90)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold hover:bg-emerald-50">Girar ↷</button></div></div>
    <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_220px]"><div className="grid min-h-72 place-items-center overflow-hidden" style={{ perspective: '900px' }}><svg viewBox="0 0 460 310" role="group" aria-label="Selecciona un ambiente del plano" className="w-full max-w-[460px] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `rotate(${angle}deg)` }}>
      <path d="M20 120 200 30 440 150 440 172 350 217 440 262 350 307 20 142Z" fill="#a3b7ae" opacity=".5" />
      {rooms.map((item, index) => <g key={item.name} role="button" tabIndex={0} aria-label={`${item.name}, ${Math.round(area * item.share)} metros cuadrados aproximados`} aria-pressed={selected === index} onClick={() => setSelected(index)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(index) } }} className="group cursor-pointer focus:outline-none"><polygon points={item.points} fill={selected === index ? '#059669' : item.fill} stroke={selected === index ? '#047857' : '#fff'} strokeWidth="4" className="transition-colors hover:fill-emerald-300 group-focus-visible:stroke-slate-950 group-focus-visible:[stroke-width:8]" /><title>{item.name}</title></g>)}
    </svg></div><div className="rounded-xl border border-white bg-white/85 p-4 shadow-sm" aria-live="polite"><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Ambiente seleccionado</p><p className="mt-2 font-display text-lg font-extrabold">{room.name}</p><p className="mt-1 text-2xl font-bold tabular-nums">≈ {Math.round(area * room.share)} m²</p><div className="mt-4 flex flex-wrap gap-1.5">{rooms.map((r, i) => <button key={r.name} type="button" onClick={() => setSelected(i)} aria-pressed={selected === i} className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ${selected === i ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'}`}>{r.name}</button>)}</div></div></div>
    <p className="text-xs text-slate-500">Ilustración conceptual. La distribución y los metrajes son estimados y no representan un plano arquitectónico real.</p>
  </section>
}
