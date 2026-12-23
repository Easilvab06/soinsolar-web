// Categorías de proyecto y sus direcciones actuales en cada idioma.
export const CATEGORIAS = [
  { id: 'inyeccion-a-la-red', es: '/sistemas-solares-tecnologia-inyeccion-a-la-red', en: '/en/solar-systems-technology-grid-injection' },
  { id: 'autonomos', es: '/sistemas-solares-autonomos', en: '/en/autonomous-solar-systems' },
  { id: 'hibridos', es: '/sistemas-solares-hibridos', en: '/en/hybrid-solar-systems' },
  { id: 'bombeo', es: '/sistemas-de-bombeo-solar', en: '/en/solar-pumping-systems' },
  { id: 'iluminacion', es: '/sistemas-de-iluminacion-solar', en: '/en/solar-lighting-systems' },
  { id: 'electricos', es: '/sistemas-electricos', en: '/en/electric-systems' },
  { id: 'estaciones-de-carga', es: '/estaciones-de-carga', en: '/en/charging-stations' },
] as const
export const TAMANOS = [
  { id: 'casa', min: 0, max: 10 },
  { id: 'negocio', min: 10, max: 50 },
  { id: 'empresa', min: 50, max: 200 },
  { id: 'industria', min: 200, max: Infinity },
] as const
/** Potencia de la ficha; si solo trae paneles y vatios, se multiplica. */
export const kwpDe = (p: { kwp?: number; paneles?: number; panel_w?: number }) => p.kwp ?? (p.paneles && p.panel_w ? Math.round(p.paneles * p.panel_w / 10) / 100 : undefined)
export const cifra = (n: number, idioma: string) => n.toLocaleString(idioma === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: 2 })
