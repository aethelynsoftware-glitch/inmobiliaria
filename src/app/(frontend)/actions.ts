'use server'

import { updateTag } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import { agencySession } from './data'
import type { Automation, Closing, Lead, Property, Visit } from '@/payload-types'

const field = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const stages = ['Nuevo lead', 'Contactado', 'Visita agendada', 'Negociación', 'Reserva / cierre']
const statuses = ['Disponible', 'Reservada', 'Vendida', 'En Revisión']

export async function requestVisit(form: FormData) {
  const name = field(form, 'name'), email = field(form, 'email'), message = field(form, 'message')
  const kind = field(form, 'kind') as Visit['kind'], mode = field(form, 'mode') as Visit['mode']
  const id = field(form, 'property'), date = new Date(field(form, 'date'))
  if (name.length < 2 || name.length > 180 || email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length > 1000 || !['Visita', 'Tasación', 'Contacto'].includes(kind) || !['Presencial', 'Virtual'].includes(mode)) return { error: 'Revisa el nombre, el correo y los datos de la solicitud.' }
  if (kind === 'Visita' && (!id || !(date.getTime() > Date.now()) || date.getTime() > Date.now() + 1000 * 60 * 60 * 24 * 180)) return { error: 'Elige una propiedad y una fecha futura dentro de los próximos seis meses.' }
  try {
    const payload = await getPayloadClient()
    const property = id ? (await payload.find({ collection: 'properties', where: { slug: { equals: id } }, limit: 1, depth: 0, overrideAccess: false })).docs[0] : undefined
    if (kind === 'Visita' && property?.status !== 'Disponible') return { error: 'La propiedad ya no está disponible para visitas.' }
    await payload.create({ collection: 'visits', overrideAccess: false, context: { portalRequest: true }, data: { name, email, kind, mode, message, property: property?.id, startsAt: kind === 'Visita' ? date.toISOString() : undefined, status: 'Pendiente' } })
    return { ok: true }
  } catch {
    return { error: 'No se pudo registrar la solicitud. Inténtalo nuevamente.' }
  }
}

export async function updateAgency(type: string, id: Property['id'] | Lead['id'] | Visit['id'] | Closing['id'] | Automation['id'], form: FormData) {
  try {
    const { payload, user } = await agencySession()
    if (!user) return { error: 'Inicia sesión para guardar cambios.' }
    const access = { id, user, overrideAccess: false as const, depth: 0 }
    const value = field(form, 'value')
    if (type === 'property') {
      const title = field(form, 'title'), price = Number(field(form, 'price'))
      if (!title || title.length > 180 || !field(form, 'price') || !Number.isFinite(price) || price < 0 || price > 100000000 || !statuses.includes(value)) return { error: 'Revisa el título, precio y estado.' }
      await payload.update({ collection: 'properties', ...access, data: { title, price, status: value as Property['status'] } })
      updateTag('inmocore-catalog')
    } else if (type === 'lead' && stages.includes(value)) {
      await payload.update({ collection: 'leads', ...access, data: { stage: value as Lead['stage'] } })
    } else if (type === 'visit' && ['Pendiente', 'Confirmada', 'Cancelada'].includes(value)) {
      await payload.update({ collection: 'visits', ...access, data: { status: value as Visit['status'] } })
    } else if (type === 'closing' && ['Pendiente', 'Cobrado'].includes(value)) {
      await payload.update({ collection: 'closings', ...access, data: { payment: value as Closing['payment'] } })
    } else if (type === 'automation' && ['true', 'false'].includes(value)) {
      await payload.update({ collection: 'automations', ...access, data: { enabled: value === 'true' } })
    } else return { error: 'La operación no es válida.' }
    return { ok: true }
  } catch {
    return { error: 'No se pudo guardar el cambio. Inténtalo nuevamente.' }
  }
}
