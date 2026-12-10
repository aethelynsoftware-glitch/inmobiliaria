export const lifestyles = [
  { label: 'Pet Friendly', icon: '🐾' }, { label: 'Vista Panorámica', icon: '◉' },
  { label: 'Home Office', icon: '⌂' }, { label: 'Seguridad 24/7', icon: '◇' },
  { label: 'Entrega Inmediata', icon: '✓' }, { label: 'Apto Crédito', icon: '▤' },
] as const
export type Lifestyle = typeof lifestyles[number]['label']
// Etiquetas del inventario ficticio; las propiedades creadas en la demo no heredan afirmaciones no verificadas.
export const demoLifestyles: Record<string, Lifestyle[]> = {
  'demo-property-0': ['Pet Friendly', 'Home Office', 'Entrega Inmediata', 'Apto Crédito'],
  'demo-property-1': ['Vista Panorámica', 'Home Office', 'Entrega Inmediata', 'Apto Crédito'],
  'demo-property-2': ['Pet Friendly', 'Home Office', 'Apto Crédito'],
  'demo-property-3': ['Vista Panorámica', 'Entrega Inmediata'],
  'demo-property-4': ['Pet Friendly', 'Entrega Inmediata'],
  'demo-property-5': ['Vista Panorámica', 'Home Office', 'Apto Crédito'],
  'demo-property-6': ['Home Office', 'Entrega Inmediata'],
  'demo-property-7': ['Pet Friendly', 'Vista Panorámica', 'Apto Crédito'],
  'demo-property-8': ['Pet Friendly', 'Entrega Inmediata'],
  'demo-property-9': ['Vista Panorámica', 'Home Office', 'Apto Crédito'],
}
