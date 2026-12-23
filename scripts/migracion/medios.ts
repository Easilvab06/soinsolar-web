// Descarga imágenes, vídeos y documentos originales a public/media.
import { existsSync, statSync } from 'node:fs'
import { MEDIOS } from './extraer.ts'
import { cola, guardar, leerJson, pedir } from './red.ts'

export const FALLOS = 'migracion/medios-fallidos.json'

/** `filtro`: expresión regular para bajar primero solo una parte. */
export async function descargar(filtro = '') {
  const medios = leerJson<Record<string, { destino: string }>>(MEDIOS, {})
  const fallos: Record<string, string> = {}
  const faltan = Object.entries(medios).filter(([o]) => new RegExp(filtro, 'i').test(o)).filter(([, m]) => !existsSync('public' + m.destino) || !statSync('public' + m.destino).size)
  console.log(`Medios: ${Object.keys(medios).length}. Por descargar: ${faltan.length}`)
  let n = 0
  await cola(faltan, 4, async ([origen, m]) => {
    // El original primero; si ya no existe, la versión más grande que genera el CMS.
    const grande = origen.replace(/\.\w+$/, '_extraLargeThumb.webp')
    const candidatos = /\.(jpe?g|png|webp)$/i.test(origen) && !/Thumb\.webp$/.test(origen) ? [origen, grande] : [origen]
    let motivo = ''
    for (const u of candidatos) {
      const r = await pedir(u)
      const html = /text\/html/.test(r.tipo)
      if (r.estado === 200 && r.cuerpo.length && !html) {
        guardar('public' + m.destino, r.cuerpo)
        motivo = u === origen ? '' : 'original no disponible: se guardó la versión de 1920 px'
        if (motivo) fallos[origen] = motivo
        motivo = ''
        break
      }
      motivo ||= r.error ?? `responde ${r.estado}${html ? ' (página HTML)' : ''}`
    }
    if (motivo) fallos[origen] = motivo
    if (++n % 25 === 0) console.log(`${n}/${faltan.length}`)
  })
  guardar(FALLOS, JSON.stringify({ ...leerJson(FALLOS, {}), ...fallos }, null, 1))
  console.log(`Listo. Avisos: ${Object.keys(fallos).length}`)
}
