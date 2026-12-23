const NUMERO_WHATSAPP = '573163799455'
export const whatsapp = (mensaje: string) => `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`

export const ZONAS = [
  { id: 'centro', tel: '316 379 9455', deptos: ['Tolima', 'Meta', 'Valle del Cauca', 'Antioquia', 'Santander'] },
  { id: 'cundinamarca', tel: '323 858 7844', deptos: ['Cundinamarca', 'Bogotá D. C.'] },
  { id: 'eje', tel: '323 794 9665', deptos: ['Caldas', 'Quindío', 'Risaralda'] },
  { id: 'sur', tel: '323 717 4848', deptos: ['Huila', 'Putumayo', 'Caquetá', 'Cauca', 'Amazonas', 'Nariño'] },
] as const
/** El resto del país lo atiende la zona centro. */
export const zonaDe = (depto: string) => ZONAS.find((z) => (z.deptos as readonly string[]).includes(depto)) ?? ZONAS[0]
export const telefono = (t: string) => `tel:+57${t.replace(/\s/g, '')}`

export const DEPARTAMENTOS = ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D. C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada']
