// Solo al compilar para GitHub Pages: entrega la foto guardada; si no está, sigue el proceso normal.
import { existsSync, readFileSync } from 'node:fs'
import { defineEventHandler } from 'nuxt/server'
import { guardada } from './cache-fotos.ts'

export default defineEventHandler((event: any) => {
  const url: string = event.path ?? new URL(event.req.url).pathname
  if (!url.includes('/_ipx/')) return
  const archivo = guardada(url)
  if (!archivo || !existsSync(archivo)) return
  const formato = url.match(/f_(\w+)/)?.[1]
  return new Response(readFileSync(archivo), { headers: { 'content-type': formato ? `image/${formato}` : 'application/octet-stream' } })
})
