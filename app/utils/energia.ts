/**
 * Radiación solar media por día, en kWh/m² (horas de sol pleno).
 * NASA POWER, promedio 2001-2025: https://power.larc.nasa.gov
 */
export const SOL_CIUDAD = { Ibagué: 4.55, Bogotá: 4.64, Cali: 4.21, Cúcuta: 4.3, Medellín: 4.93, Neiva: 4.25, Pereira: 4.55, Villavicencio: 4.31 } as const
export type Ciudad = keyof typeof SOL_CIUDAD
export const PANEL = { w: 580, m2: 2.6 }
/** Parte de la energía que llega al enchufe después de calor, cables e inversor. */
export const RENDIMIENTO = 0.8
export const kwhMesPorPanel = (c: Ciudad) => (PANEL.w / 1000) * SOL_CIUDAD[c] * 30.4 * RENDIMIENTO

/** 13.5 -> "1:30 p. m."; en Colombia el mediodía se escribe "12:00 m." */
export function horaDia(h: number, idioma: string) {
  const min = Math.round(h * 60) % 1440
  const H = Math.floor(min / 60)
  const sufijo = idioma === 'en' ? (H < 12 ? 'a.m.' : 'p.m.') : min === 720 ? 'm.' : H < 12 ? 'a. m.' : 'p. m.'
  return `${H % 12 || 12}:${String(min % 60).padStart(2, '0')} ${sufijo}`
}
