/**
 * Guarda las fotos ya procesadas para no repetirlas en cada publicación de GitHub Pages.
 * El nombre depende del tamaño pedido y del contenido del original: si la foto cambia, se procesa de nuevo.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const CARPETA = resolve('.cache-fotos')
const originales = new Map<string, string>()
const huella = (d: string | Buffer) => createHash('sha1').update(d).digest('hex')

/** Archivo guardado para una dirección `/_ipx/<ajustes>/<foto>`, o nada si no es una foto propia. */
export function guardada(direccion: string) {
  const [, ajustes, foto] = decodeURI(direccion.split('?')[0]!).match(/\/_ipx\/([^/]+)\/(.+)$/) ?? []
  if (!ajustes || !foto) return
  const original = join(resolve('public'), foto)
  if (!originales.has(foto)) originales.set(foto, existsSync(original) ? huella(readFileSync(original)) : '')
  const contenido = originales.get(foto)
  return contenido ? join(CARPETA, huella(`${ajustes}/${foto}/${contenido}`)) : undefined
}
