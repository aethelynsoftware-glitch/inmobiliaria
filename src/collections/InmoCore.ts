import { revalidateTag } from 'next/cache'
import { APIError, type CollectionConfig, type Field, type PayloadRequest } from 'payload'

const staff = ({ req }: { req: PayloadRequest }) => req.user?.collection === 'admins'
const internal = { read: staff, update: staff, delete: staff, create: staff }

export const invalidateCatalog = () => {
  try {
    revalidateTag('inmocore-catalog', { expire: 0 })
  } catch (error) {
    // Content CLI operations are outside the Next request store.
    if (!(error instanceof Error) || !error.message.includes('static generation store')) throw error
  }
}

const text = (name: string, required = false): Field => ({ name, type: 'text', required, maxLength: 180 })
const amount = (name: string, defaultValue = 0, max = 100000000): Field => ({ name, type: 'number', min: 0, max, required: true, defaultValue })
const select = (name: string, options: string[], defaultValue = options[0]): Field => ({ name, type: 'select', options, required: true, defaultValue })
const property = (): Field => ({ name: 'property', type: 'relationship', relationTo: 'properties', required: true, maxDepth: 1 })

export const Properties: CollectionConfig = {
  slug: 'properties',
  labels: { singular: 'Propiedad', plural: 'Propiedades' },
  admin: { useAsTitle: 'title', group: 'InmoCore', defaultColumns: ['title', 'reference', 'zone', 'price', 'status'] },
  access: { ...internal, read: ({ req }) => staff({ req }) || { status: { in: ['Disponible', 'Reservada'] } } },
  hooks: { afterChange: [invalidateCatalog], afterDelete: [invalidateCatalog] },
  fields: [
    text('title', true), { name: 'slug', type: 'slug', useAsSlug: 'title' },
    { name: 'reference', type: 'text', required: true, unique: true },
    text('zone', true), text('address'),
    select('operation', ['Venta', 'Alquiler', 'Anticrético']),
    select('kind', ['Casa', 'Departamento', 'Oficina', 'Terreno', 'Local comercial']),
    select('status', ['Disponible', 'Reservada', 'Vendida', 'En Revisión']),
    text('badge'), amount('price'), amount('area'), amount('beds'), amount('baths'), amount('parking'),
    { name: 'amenities', type: 'select', hasMany: true, options: ['Piscina', 'Seguridad 24/7', 'Terraza', 'Jardín', 'Gimnasio', 'Ascensor'] },
    { name: 'description', type: 'textarea', maxLength: 3000 },
    { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true, maxDepth: 1 },
    text('agentName'), { name: 'agentPhoto', type: 'upload', relationTo: 'media', maxDepth: 1 }, text('whatsapp'),
    { name: 'tour', type: 'text', validate: (value: string | null | undefined) => !value || /^https:\/\/[^/\s]+/i.test(value) || 'Ingresa una URL HTTPS.' },
    { name: 'project', type: 'checkbox' },
    amount('mapX', 50, 100), amount('mapY', 50, 100),
    { name: 'owner', type: 'text', access: { read: staff } },
    { name: 'views', type: 'number', min: 0, defaultValue: 0, access: { read: staff } },
    { name: 'inquiries', type: 'number', min: 0, defaultValue: 0, access: { read: staff } },
    { name: 'exclusiveUntil', type: 'date', access: { read: staff } },
  ],
}

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Oportunidad', plural: 'Oportunidades' },
  admin: { group: 'InmoCore', useAsTitle: 'name' },
  access: internal,
  fields: [
    text('name', true), { name: 'email', type: 'email' }, property(), amount('budget'),
    select('stage', ['Nuevo lead', 'Contactado', 'Visita agendada', 'Negociación', 'Reserva / cierre']),
    select('temperature', ['Caliente', 'Tibio', 'Frío']), text('source', true), text('agent', true),
    { name: 'lastContact', type: 'date' },
  ],
}

export const Visits: CollectionConfig = {
  slug: 'visits',
  labels: { singular: 'Solicitud', plural: 'Solicitudes y visitas' },
  admin: { group: 'InmoCore', useAsTitle: 'name' },
  access: { ...internal, create: ({ req }) => staff({ req }) || req.context?.portalRequest === true },
  hooks: {
    beforeChange: [async ({ data, req, operation }) => {
      if (operation !== 'create') return data
      if (data.kind === 'Visita') {
        if (!data.property || !data.startsAt || !(Date.parse(data.startsAt) > Date.now())) throw new APIError('Selecciona una propiedad y una fecha futura.', 400)
        const listing = await req.payload.findByID({ collection: 'properties', id: data.property, req, overrideAccess: false, depth: 0 })
        if (listing.status !== 'Disponible') throw new APIError('Esta propiedad no recibe solicitudes de visita.', 400)
      }
      return data
    }],
  },
  fields: [
    text('name', true), { name: 'email', type: 'email', required: true },
    { name: 'property', type: 'relationship', relationTo: 'properties', maxDepth: 1 },
    select('kind', ['Visita', 'Tasación', 'Contacto']),
    select('mode', ['Presencial', 'Virtual']),
    { name: 'startsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'message', type: 'textarea', maxLength: 1000 },
    { name: 'status', type: 'select', options: ['Pendiente', 'Confirmada', 'Cancelada'], defaultValue: 'Pendiente', required: true, access: { create: staff, update: staff } },
  ],
}

export const Closings: CollectionConfig = {
  slug: 'closings',
  labels: { singular: 'Cierre', plural: 'Cierres y comisiones' },
  admin: { group: 'InmoCore' }, access: internal,
  fields: [
    property(), amount('value'), amount('rate', 3, 100), amount('listingShare', 25, 100), amount('sellingShare', 35, 100),
    { name: 'closedAt', type: 'date', required: true }, select('payment', ['Pendiente', 'Cobrado']),
  ],
  hooks: { beforeChange: [({ data, originalDoc }) => {
    if ((data.listingShare ?? originalDoc?.listingShare ?? 0) + (data.sellingShare ?? originalDoc?.sellingShare ?? 0) > 100) throw new APIError('El reparto a agentes no puede exceder 100%.', 400)
    return data
  }] },
}

export const Automations: CollectionConfig = {
  slug: 'automations',
  labels: { singular: 'Alerta interna', plural: 'Alertas internas' },
  admin: { group: 'InmoCore', useAsTitle: 'title' }, access: internal,
  fields: [text('title', true), text('description'), { name: 'enabled', type: 'checkbox', defaultValue: true }],
}
