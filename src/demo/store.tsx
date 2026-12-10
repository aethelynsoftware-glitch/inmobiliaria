'use client'

import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { admiteVisita, esPublica } from '@/features/catalogo/visibilidad'
import { demoLifestyles, type Lifestyle } from './lifestyles'
import type { Automation, Closing, Lead, Media, Property, Visit } from '@/demo/types'

export type DemoActivity = { id: string; text: string; at: string }
export type DemoData = {
  properties: Property[]; leads: Lead[]; visits: Visit[]; closings: Closing[]; automations: Automation[]
  lifestylesByProperty: Record<string, Lifestyle[]>; favorites: string[]; comparison: string[]; priceAlerts: string[]; activity: DemoActivity[]; notes: Record<string, string[]>
}
export type VisitInput = { name: string; email: string; propertyId?: string; startsAt?: string; kind?: Visit['kind']; mode: 'Presencial' | 'Virtual'; message?: string }
type DemoContextValue = { data: DemoData; ready: boolean; setData: Dispatch<SetStateAction<DemoData>>; reset: () => void; addVisit: (input: VisitInput) => Promise<{ ok: true } | { ok: false; error: string }> }

const key = 'inmocore-demo-v1'
const context = createContext<DemoContextValue | null>(null)
export const demoId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
const images = [
  'photo-1600607687939-ce8a6c25118c', 'photo-1600566753086-00f18fb6b3ea', 'photo-1600607687920-4e2a09cf159d',
  'photo-1600047509807-ba8f99d2cdde', 'photo-1600607688969-a5bfcd646154', 'photo-1600566753190-17f0baa2a6c3',
  'photo-1600573472591-ee6b68d14c68', 'photo-1600585154340-be6161a56a0c', 'photo-1600566752355-35792bedcfea', 'photo-1600585154526-990dced4db0d',
]
const agents = ['Valentina Roca', 'Andrés Montero', 'Camila Suárez', 'Diego Paz']
const agentImages = ['photo-1580489944761-15a19d654956', 'photo-1500648767791-00dcc994a43e', 'photo-1534528741775-53994a69daeb', 'photo-1506794778202-cad84cf45f1d']
const listings: Array<[string, string, Property['kind'], Property['operation'], number, number, number, number, Property['amenities']]> = [
  ['Casa Jardines del Urubó', 'Urubó', 'Casa', 'Venta', 385000, 320, 4, 4, ['Piscina', 'Jardín', 'Seguridad 24/7']],
  ['Skyline Equipetrol', 'Equipetrol', 'Departamento', 'Venta', 218000, 145, 3, 2, ['Piscina', 'Gimnasio', 'Seguridad 24/7']],
  ['Residencia Los Tajibos', 'Zona Norte', 'Casa', 'Venta', 298000, 260, 4, 3, ['Jardín', 'Terraza']],
  ['Terrazas del Parque', 'Equipetrol', 'Departamento', 'Alquiler', 1250, 118, 2, 2, ['Terraza', 'Piscina', 'Ascensor']],
  ['Casa Patio Norte', 'Zona Norte', 'Casa', 'Anticrético', 95000, 210, 3, 3, ['Jardín', 'Seguridad 24/7']],
  ['Altavista Design', 'Sirari', 'Departamento', 'Venta', 164000, 103, 2, 2, ['Gimnasio', 'Piscina', 'Ascensor']],
  ['Oficina Business Plaza', 'Equipetrol', 'Oficina', 'Alquiler', 1800, 150, 0, 2, ['Seguridad 24/7', 'Ascensor']],
  ['Villa Los Cedros', 'Urubó', 'Casa', 'Venta', 465000, 410, 5, 4, ['Piscina', 'Jardín', 'Terraza']],
  ['Loft Verde', 'Centro', 'Departamento', 'Alquiler', 850, 76, 1, 1, ['Terraza', 'Ascensor']],
  ['Mirador del Parque', 'Zona Norte', 'Departamento', 'Venta', 189000, 132, 3, 2, ['Piscina', 'Gimnasio', 'Seguridad 24/7']],
]
// A stable initial snapshot keeps server and client markup identical. The
// browser replaces it with the saved or current demo immediately on mount.
export function initialDemo(base = '2026-01-01T12:00:00.000Z'): DemoData {
  const stamp = (days: number) => { const d = new Date(base); d.setUTCHours(12, 0, 0, 0); d.setUTCDate(d.getUTCDate() + days); return d.toISOString() }
  const properties: Property[] = listings.map(([title, zone, kind, operation, price, area, beds, baths, amenities], i) => {
    const media: Media = { id: `demo-photo-${i}`, alt: title, url: `https://images.unsplash.com/${images[i]}?auto=format&fit=crop&w=1400&q=85`, createdAt: stamp(-90), updatedAt: stamp(-1) }
    const agentPhoto: Media = { id: `demo-agent-${i % 4}`, alt: agents[i % 4], url: `https://images.unsplash.com/${agentImages[i % 4]}?auto=format&fit=crop&w=160&h=160&q=80`, createdAt: stamp(-90), updatedAt: stamp(-1) }
    return { id: `demo-property-${i}`, slug: `propiedad-${i + 1}`, title, reference: `IC-${String(1001 + i)}`, zone, address: `${zone}, Santa Cruz de la Sierra`, kind, operation, price, area, beds, baths, amenities, status: 'Disponible', parking: i % 3 + 1, photos: [media], badge: i < 3 ? 'Destacada' : undefined, agentName: agents[i % agents.length], agentPhoto, whatsapp: '59170000000', description: `Un espacio diseñado para vivir mejor en ${zone}. Luz natural, distribución inteligente y una ubicación privilegiada para cada etapa de tu vida.`, mapX: 20 + i * 6, mapY: 30 + i * 4, createdAt: stamp(-i * 8 - 3), updatedAt: stamp(-1) }
  })
  const names = ['Sofía Arce', 'Nicolás Méndez', 'Valeria Paredes', 'Diego Salinas', 'Gabriela Rocha', 'Emilia Vargas', 'Lorenzo Rivas', 'Daniela Paz', 'Martín Suárez', 'Paola Rojas', 'Alejandro Vaca', 'Mariana Mendoza']
  const stages: Lead['stage'][] = ['Nuevo lead', 'Contactado', 'Visita agendada', 'Negociación', 'Reserva / cierre']
  const leads: Lead[] = names.map((name, i) => ({ id: `demo-lead-${i}`, name, email: `cliente${i + 1}@ejemplo.com`, property: properties[i % properties.length], budget: properties[i % properties.length].price, stage: stages[i % stages.length], temperature: (['Caliente', 'Tibio', 'Frío'] as const)[i % 3], source: ['Portal Web', 'Instagram', 'Referido', 'WhatsApp'][i % 4], agent: agents[i % agents.length], lastContact: stamp(-i), createdAt: stamp(-i * 3 - 1), updatedAt: stamp(-i) }))
  const visits: Visit[] = leads.slice(0, 5).map((lead, i) => ({ id: `demo-visit-${i}`, name: lead.name, email: lead.email || '', property: lead.property, kind: 'Visita', mode: i % 2 ? 'Virtual' : 'Presencial', startsAt: stamp(i + 1), status: i % 2 ? 'Pendiente' : 'Confirmada', createdAt: stamp(-i - 1), updatedAt: stamp(-1) }))
  const closings: Closing[] = [0, 1, 2, 3, 4, 5].map(i => ({ id: `demo-closing-${i}`, property: properties[(i + 2) % properties.length], value: [245000, 188000, 275000, 156000, 345000, 112000][i], rate: 3, listingShare: 25, sellingShare: 25, closedAt: stamp(-i * 16 - 1), payment: i < 2 ? 'Pendiente' : 'Cobrado', createdAt: stamp(-i * 16 - 1), updatedAt: stamp(-1) }))
  const automations: Automation[] = ['Seguimiento de visitas', 'Vencimiento de exclusividad', 'Comisiones pendientes'].map((title, i) => ({ id: `demo-automation-${i}`, title, enabled: true, createdAt: stamp(-90), updatedAt: stamp(-1) }))
  return { properties, leads, visits, closings, automations, lifestylesByProperty: { ...demoLifestyles }, favorites: [], comparison: [], priceAlerts: [], activity: [{ id: 'welcome', text: 'Tu espacio de demostración está listo', at: stamp(0) }], notes: {} }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, render] = useState<DemoData>(initialDemo)
  const [ready, setReady] = useState(false)
  const latest = useRef(data)

  function read() {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const saved = JSON.parse(raw)
        if (Array.isArray(saved?.properties) && Array.isArray(saved?.leads)) {
          return { ...latest.current, ...saved } as DemoData
        }
      }
    } catch { /* Storage can be unavailable in private browsing. */ }
    return undefined
  }

  function publish(next: DemoData) {
    latest.current = next
    render(next)
  }

  // All demo writers share the lock. A storage event only refreshes the view.
  async function mutate(update: (previous: DemoData) => DemoData) {
    const commit = () => {
      const previous = read() ?? latest.current
      const next = update(previous)
      if (next !== previous) {
        try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Keep the in-memory demo usable. */ }
      }
      publish(next)
    }
    if (navigator.locks) await navigator.locks.request(key, commit)
    else commit()
  }

  useEffect(() => {
    let mounted = true
    void mutate(previous => read() ? previous : initialDemo(new Date().toISOString()))
      .then(() => { if (mounted) setReady(true) })
    const sync = (event: StorageEvent) => { if (event.key === key) { const saved = read(); if (saved) publish(saved) } }
    window.addEventListener('storage', sync)
    return () => { mounted = false; window.removeEventListener('storage', sync) }
  }, [])

  const setData: DemoContextValue['setData'] = update => {
    void mutate(previous => typeof update === 'function' ? update(previous) : update)
  }
  const reset = () => setData(initialDemo(new Date().toISOString()))
  const addVisit: DemoContextValue['addVisit'] = async input => {
    let error = ''
    await mutate(previous => {
      const property = previous.properties.find(item => item.id === input.propertyId)
      const kind = input.kind || 'Visita'
      if ((kind === 'Visita' && (!property || !admiteVisita(property))) ||
          (input.propertyId && (!property || !esPublica(property)))) {
        error = 'La propiedad ya no está disponible para esta solicitud.'
        return previous
      }
      const at = new Date().toISOString()
      const visit: Visit = { id: demoId(), name: input.name, email: input.email, property, kind, mode: input.mode, startsAt: input.startsAt, message: input.message, status: 'Pendiente', createdAt: at, updatedAt: at }
      const lead: Lead | undefined = property ? { id: demoId(), name: input.name, email: input.email, property, budget: property.price, stage: kind === 'Visita' ? 'Visita agendada' : 'Nuevo lead', temperature: 'Caliente', source: 'Portal Web', agent: property.agentName || 'Equipo InmoCore', createdAt: at, updatedAt: at } : undefined
      return { ...previous, visits: [visit, ...previous.visits], leads: lead ? [lead, ...previous.leads] : previous.leads, activity: [{ id: demoId(), text: `${input.name}: ${kind.toLowerCase()}${property ? ` · ${property.title}` : ''}`, at }, ...previous.activity] }
    })
    return error ? { ok: false, error } : { ok: true }
  }
  return <context.Provider value={{ data, ready, setData, reset, addVisit }}>{children}</context.Provider>
}
export function useDemo() { const value = useContext(context); if (!value) throw new Error('useDemo requiere DemoProvider'); return value }
