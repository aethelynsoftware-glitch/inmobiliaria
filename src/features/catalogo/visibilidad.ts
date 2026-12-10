import type { Property } from '../../demo/types'

export function esPublica(property: Pick<Property, 'status'>) {
  return property.status === 'Disponible' || property.status === 'Reservada'
}

export function admiteVisita(property: Pick<Property, 'status'>) {
  return property.status === 'Disponible'
}

export function seleccionPublica(properties: Property[], slugs: string[]) {
  const visibles = new Set(properties.filter(esPublica).map(property => property.slug))
  return [...new Set(slugs)].filter(slug => visibles.has(slug))
}

export function alternarComparacion(properties: Property[], slugs: string[], slug: string) {
  const seleccion = seleccionPublica(properties, slugs)
  if (seleccion.includes(slug)) return seleccion.filter(item => item !== slug)
  if (seleccion.length >= 3) return seleccion
  return seleccionPublica(properties, [...seleccion, slug])
}
