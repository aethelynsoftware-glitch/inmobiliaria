export interface Media {
  id: string;
  alt: string;
  url?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  reference: string;
  zone: string;
  address?: string | null;
  operation: 'Venta' | 'Alquiler' | 'Anticrético';
  kind: 'Casa' | 'Departamento' | 'Oficina' | 'Terreno' | 'Local comercial';
  status: 'Disponible' | 'Reservada' | 'Vendida' | 'En Revisión';
  badge?: string | null;
  price: number;
  area: number;
  beds: number;
  baths: number;
  parking: number;
  amenities?: ('Piscina' | 'Seguridad 24/7' | 'Terraza' | 'Jardín' | 'Gimnasio' | 'Ascensor')[] | null;
  description?: string | null;
  photos?: (string | Media)[] | null;
  agentName?: string | null;
  agentPhoto?: (string | null) | Media;
  whatsapp?: string | null;
  tour?: string | null;
  project?: boolean | null;
  mapX: number;
  mapY: number;
  owner?: string | null;
  views?: number | null;
  inquiries?: number | null;
  exclusiveUntil?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email?: string | null;
  property: string | Property;
  budget: number;
  stage: 'Nuevo lead' | 'Contactado' | 'Visita agendada' | 'Negociación' | 'Reserva / cierre';
  temperature: 'Caliente' | 'Tibio' | 'Frío';
  source: string;
  agent: string;
  lastContact?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface Visit {
  id: string;
  name: string;
  email: string;
  property?: (string | null) | Property;
  kind: 'Visita' | 'Tasación' | 'Contacto';
  mode: 'Presencial' | 'Virtual';
  startsAt?: string | null;
  message?: string | null;
  status: 'Pendiente' | 'Confirmada' | 'Cancelada';
  updatedAt: string;
  createdAt: string;
}

export interface Closing {
  id: string;
  property: string | Property;
  value: number;
  rate: number;
  listingShare: number;
  sellingShare: number;
  closedAt: string;
  payment: 'Pendiente' | 'Cobrado';
  updatedAt: string;
  createdAt: string;
}

export interface Automation {
  id: string;
  title: string;
  description?: string | null;
  enabled?: boolean | null;
  updatedAt: string;
  createdAt: string;
}
