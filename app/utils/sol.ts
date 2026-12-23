// Curva ilustrativa de un día despejado cerca del ecuador: el sol sale a las 6 a. m. y se pone a las 6 p. m.
export const SALIDA = 6
export const PUESTA = 18
export const limitar = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/** Altura del sol, de 0 a 1. */
export const alturaSol = (h: number) => Math.max(0, Math.sin((Math.PI * (h - SALIDA)) / (PUESTA - SALIDA)))
/** Potencia respecto al máximo del día, de 0 a 1. */
export const potencia = (h: number) => alturaSol(h) ** 1.25

/** 10.5 -> "10:30 a. m.". En Colombia el mediodía se escribe "12:00 m." */
export function textoHora(h: number) {
  const min = Math.round((h * 60) / 10) * 10
  const H = Math.floor(min / 60)
  const M = String(min % 60).padStart(2, '0')
  return `${H > 12 ? H - 12 : H}:${M} ${H < 12 ? 'a. m.' : min === 720 ? 'm.' : 'p. m.'}`
}

/** Trazado de la curva en una caja de 100 × 100. */
export function trazoCurva() {
  let d = ''
  for (let i = 0; i <= 96; i++) d += `${i ? 'L' : 'M'}${((i / 96) * 100).toFixed(2)} ${(100 - potencia(SALIDA + i / 8) * 100).toFixed(2)}`
  return d
}
