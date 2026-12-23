// Escribe migracion/informe.csv y el resumen de totales.
import { existsSync } from 'node:fs'
import { MEDIOS, REGISTROS, type Registro } from './extraer.ts'
import { FALLOS } from './medios.ts'
import { guardar, leerJson } from './red.ts'

export function informe() {
  const regs = leerJson<Registro[]>(REGISTROS, [])
  const medios = leerJson<Record<string, { destino: string }>>(MEDIOS, {})
  const fallos = leerJson<Record<string, string>>(FALLOS, {})
  const ok = (o: string) => existsSync('public' + medios[o]!.destino)
  const csv = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`
  const filas = [['url_original', 'tipo', 'archivo', 'imagenes_esperadas', 'imagenes_descargadas', 'campos_vacios', 'estado', 'motivo', 'avisos']]
  const cuenta: Record<string, number> = {}
  let incompletas = 0
  for (const r of regs) {
    const faltan = r.medios.filter((m) => !ok(m))
    let { estado } = r
    if (faltan.length) { estado = 'migrada, faltan medios'; incompletas++ }
    const motivo = [r.motivo, ...faltan.map((m) => `${m}: ${fallos[m] ?? 'pendiente'}`)].filter(Boolean).join(' | ')
    filas.push([r.url, r.tipo, r.archivo, r.medios.length, r.medios.length - faltan.length, r.vacios.join(', '), estado, motivo, r.avisos.join(' | ')] as any)
    cuenta[r.tipo] = (cuenta[r.tipo] ?? 0) + 1
  }
  // El BOM hace que Excel muestre bien las tildes.
  guardar('migracion/informe.csv', '\ufeff' + filas.map((f) => f.map(csv).join(',')).join('\r\n'))
  const todos = Object.keys(medios)
  const sinMotivo = regs.filter((r) => !/^migrada/.test(r.estado) && !r.motivo).length
  const resumen = [`# Resumen de la migración`, '', `- URLs descubiertas: ${regs.length}`, ...Object.entries(cuenta).map(([k, n]) => `  - ${k}: ${n}`), `- Medios: ${todos.filter(ok).length} de ${todos.length} descargados`, `- Páginas con algún medio faltante: ${incompletas}`, `- URLs sin migrar y sin motivo: ${sinMotivo}`].join('\n')
  guardar('migracion/resumen.md', resumen + '\n')
  console.log(resumen)
}
