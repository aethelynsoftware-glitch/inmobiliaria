'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { Media, Property } from '@/demo/types'

const icons: Record<string, string> = {
  building: 'M3 21h18M5 21V7l8-4v18m0-12h6v12M8 9v.01M8 13v.01M8 17v.01M16 13v.01M16 17v.01',
  home: 'm3 10 9-7 9 7v10H3zM9 20v-6h6v6',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  search: 'M21 21l-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  dollar: 'M12 2v20m5-16H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1 7.8 7.8 8.9-8.9a5.5 5.5 0 0 0-.1-7.8Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  filter: 'M4 7h4m4 0h8M4 17h8m4 0h4M8 4v6m8 4v6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  next: 'm9 18 6-6-6-6', prev: 'm15 18-6-6 6-6', down: 'm6 9 6 6 6-6',
  bed: 'M2 18v2m20-2v2M2 15V7m0 10h20v-4a2 2 0 0 0-2-2H9v6m-3-6h3M2 14h7',
  bath: 'M3 13h18m-17 0v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3M7 19v2m10-2v2M5 13V6a3 3 0 0 1 6 0',
  area: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m5 0 8-8',
  car: 'M5 17v3m14-3v3M3 17v-5l3-6h12l3 6v5ZM3 12h18m-14 3h.01m10 0h.01',
  chat: 'M21 11.5a9 9 0 0 1-9 9 9 9 0 0 1-4-.9L3 21l1.4-4.9a9 9 0 1 1 16.6-4.6Z',
  close: 'm6 6 12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  star: 'm12 3 2.8 5.7 6.3.9-4.5 4.4 1 6.3-5.6-3-5.6 3 1-6.3-4.5-4.4 6.3-.9Z',
  check: 'm5 12 4 4L19 6', trend: 'm3 17 6-6 4 4 7-8M14 7h6v6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-8a4 4 0 0 1 0 8',
  pipeline: 'M3 4h5v15H3zM10 4h5v10h-5zM17 4h4v7h-4z',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7z',
  copy: 'M8 8h13v13H8zM16 8V3H3v13h5', edit: 'm13 6 5 5M4 20l1-5L17 3l4 4L9 19z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13a2 2 0 0 0 4 0',
}

export function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name] ?? icons.home} /></svg>
}

export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-core px-4 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-500'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-ink transition hover:border-emerald-400 hover:bg-emerald-50'
export const input = 'min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink'
export const panel = 'rounded-xl border border-slate-200 bg-white shadow-[0_3px_15px_#0f172a06]'
export const money = (n: number) => '$' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n)

export function Logo({ dark = false }: { dark?: boolean }) {
  return <Link href="/" className={`inline-flex min-h-11 items-center gap-2.5 font-display text-[25px] font-extrabold tracking-[-.065em] ${dark ? 'text-white' : 'text-ink'}`}><span className="grid size-9 place-items-center rounded-[9px] bg-core text-white"><Icon name="building" size={22} /></span><span>Inmo<span className={dark ? 'text-emerald-300' : 'text-core'}>Core</span></span></Link>
}

export function ViewSwitch({ agency = false }: { agency?: boolean }) {
  return <nav aria-label="Cambiar vista" className="inline-flex shrink-0 rounded-full border border-slate-200 bg-slate-100 p-1 shadow-[0_2px_5px_#0f172a06]">
    <Link href="/" aria-current={!agency ? 'page' : undefined} className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${!agency ? 'bg-ink text-white' : 'text-slate-600 hover:bg-white'}`}><Icon name="globe" size={15} /> Cliente</Link>
    <Link href="/agencia" aria-current={agency ? 'page' : undefined} className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${agency ? 'bg-ink text-white' : 'text-slate-600 hover:bg-white'}`}><Icon name="building" size={15} /> Agencia</Link>
  </nav>
}

export function Picture({ src, alt, sizes, priority, className = '' }: { src?: string | null; alt: string; sizes: string; priority?: boolean; className?: string }) {
  const [failed, setFailed] = useState<string>()
  return src && failed !== src ? <Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized={!src.startsWith('/api/')} onError={() => setFailed(src)} className={`object-cover ${className}`} /> :
    <span className="absolute inset-0 overflow-hidden bg-gradient-to-br from-stone-100 via-emerald-50 to-slate-200" role="img" aria-label={`Imagen ilustrativa: ${alt}`}><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true"><circle cx="323" cy="48" r="24" fill="#e7d6b4"/><path d="M0 195 Q90 155 176 193 T400 183 V260 H0Z" fill="#c9dbce"/><path d="M73 175 L73 109 L210 51 L325 98 L325 190 L73 190Z" fill="#f7f4eb" stroke="#b9c9bf" strokeWidth="3"/><path d="M57 112 L210 42 L344 97" fill="none" stroke="#738b80" strokeWidth="8" strokeLinecap="round"/><path d="M95 135 H151 V190 H95Z M235 111 H299 V158 H235Z" fill="#a9c8c4"/><path d="M123 135 V190 M267 111 V158 M235 135 H299" stroke="#f7f4eb" strokeWidth="4"/><path d="M182 125 H217 V190 H182Z" fill="#809e91"/><path d="M43 200 H359" stroke="#f7f4eb" strokeWidth="8" strokeLinecap="round"/></svg><span className="absolute right-3 bottom-3 rounded-full bg-white/80 px-2 py-1 text-[10px] font-semibold text-slate-600">Imagen ilustrativa</span></span>
}

export function photos(property: Property): Media[] {
  return (property.photos ?? []).filter((img): img is Media => typeof img === 'object' && !!img?.url)
}

export function Dialog({ title, onClose, children, wide = false, printable = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; printable?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null), titleId = useId()
  useEffect(() => {
    const element = ref.current, previous = document.activeElement
    element?.showModal()
    return () => {
      element?.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={ref} data-printable={printable || undefined} onCancel={(event) => { event.preventDefault(); onClose() }} aria-labelledby={titleId} className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-auto rounded-2xl bg-white p-0 text-ink shadow-2xl ${wide ? 'max-w-6xl' : 'max-w-lg'}`}><div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-100 bg-white px-5 py-2.5 sm:px-7"><h2 id={titleId} className="font-display text-lg font-extrabold">{title}</h2><button aria-label="Cerrar" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-slate-100"><Icon name="close" /></button></div>{children}</dialog>
}

export function Features({ p }: { p: Property }) {
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">{[['area', `${p.area} m²`], ['bed', p.beds], ['bath', p.baths], ['car', p.parking]].map(([icon, value]) => <span title={{ area: 'Superficie', bed: 'Dormitorios', bath: 'Baños', car: 'Estacionamientos' }[icon]} className="inline-flex items-center gap-1.5 tabular-nums" key={icon}><Icon name={String(icon)} size={16} />{value}</span>)}</div>
}
