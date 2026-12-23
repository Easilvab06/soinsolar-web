// Descargas: 1 petición por segundo como máximo, con reintentos y reanudación.
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { dirname } from 'node:path'

export const BASE = 'https://soinsolar.com'
const PAUSA = 1000
let turno = 0

async function esperarTurno() {
  const ahora = Date.now()
  turno = Math.max(ahora, turno + PAUSA)
  const espera = turno - ahora
  if (espera > 0) await new Promise((r) => setTimeout(r, espera))
}

export interface Respuesta { estado: number; tipo: string; urlFinal: string; cuerpo: Buffer; error?: string }

export async function pedir(url: string): Promise<Respuesta> {
  let ultimo = ''
  for (let intento = 0; intento < 3; intento++) {
    await esperarTurno()
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(90_000), headers: { 'user-agent': 'migracion-web/1.0' } })
      const cuerpo = Buffer.from(await r.arrayBuffer())
      // Un 5xx o 429 puede ser pasajero; un 404 no.
      if ((r.status >= 500 || r.status === 429) && intento < 2) {
        await new Promise((s) => setTimeout(s, 4000 * (intento + 1)))
        continue
      }
      return { estado: r.status, tipo: r.headers.get('content-type') ?? '', urlFinal: r.url, cuerpo }
    } catch (e) {
      ultimo = String(e)
    }
  }
  return { estado: 0, tipo: '', urlFinal: url, cuerpo: Buffer.alloc(0), error: ultimo }
}

/** Escribe primero en un temporal: una interrupción nunca deja un archivo a medias. */
export function guardar(ruta: string, datos: string | Buffer) {
  mkdirSync(dirname(ruta), { recursive: true })
  writeFileSync(ruta + '.tmp', datos)
  renameSync(ruta + '.tmp', ruta)
}

export function leerJson<T>(ruta: string, defecto: T): T {
  return existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : defecto
}

/** Procesa una cola que puede crecer, con pocas descargas simultáneas. */
export async function cola<T>(items: T[], n: number, tarea: (t: T) => Promise<void>) {
  let i = 0
  let activos = 0
  await new Promise<void>((ok, mal) => {
    const seguir = () => {
      if (i >= items.length && activos === 0) return ok()
      while (activos < n && i < items.length) {
        const t = items[i++]!
        activos++
        tarea(t).then(() => { activos--; seguir() }, mal)
      }
    }
    seguir()
  })
}
