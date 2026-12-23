// Descubre las URLs siguiendo enlaces internos y guarda el HTML original.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import * as cheerio from 'cheerio'
import { BASE, cola, guardar, leerJson, pedir } from './red.ts'

export interface Pagina { url: string; estado: number; urlFinal: string; html: string; desde: string; error?: string }
export const INDICE = 'migracion/paginas.json'

const SEMILLAS = `/ /nosotros /servicios /noticias /contacto /terminos-y-condiciones /trabaja-con-nosotros /sgi /proyectos
/sistemas-solares-autonomos /sistemas-solares-tecnologia-inyeccion-a-la-red /sistemas-solares-hibridos
/sistemas-de-bombeo-solar /sistemas-de-iluminacion-solar /sistemas-electricos /estaciones-de-carga
/energias-renovables /eficiencia-energetica /visitas-tecnicas /instalaciones-electricas /invenciones-renovables
/diseno-interventoria-e-ingenieria /mantenimiento /movilidad-electrica /suministros-de-equipos
/portafolio-digital-de-proyectos-solares-soinsolar /en /en/projects /en/blog`.split(/\s+/)

export function normalizar(href: string, base: string): string | null {
  let u: URL
  try { u = new URL(href.trim(), base) } catch { return null }
  if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, '') !== 'soinsolar.com') return null
  if (/^\/(assets|themes|modules|api|livewire|storage|build)\//.test(u.pathname)) return null
  if (/\.(jpe?g|png|webp|gif|svg|pdf|mp4|css|js|ico|docx?|xlsx?|zip)$/i.test(u.pathname)) return null
  const p = u.searchParams.get('page')
  const ruta = decodeURI(u.pathname).replace(/\/+$/, '')
  return BASE + (ruta || '/') + (p && p !== '1' ? `?page=${p}` : '')
}

const nombre = (url: string) => {
  const r = url.slice(BASE.length + 1) || 'inicio'
  return `${r.replace(/[^\p{L}\p{N}-]+/gu, '__').slice(0, 110)}.${createHash('md5').update(url).digest('hex').slice(0, 6)}.html`
}

export async function rastrear() {
  const indice = leerJson<Record<string, Pagina>>(INDICE, {})
  const vistas = new Set<string>()
  const pendientes: { url: string; desde: string }[] = []
  const agregar = (url: string | null, desde: string) => {
    if (url && !vistas.has(url)) { vistas.add(url); pendientes.push({ url, desde }) }
  }
  SEMILLAS.forEach((s) => agregar(normalizar(s, BASE), 'semilla'))

  await cola(pendientes, 4, async ({ url, desde }) => {
    let pag = indice[url]
    let html: string
    if (pag?.estado && existsSync(pag.html)) html = readFileSync(pag.html, 'utf8')
    else {
      const r = await pedir(encodeURI(url))
      html = r.cuerpo.toString('utf8')
      pag = { url, estado: r.estado, urlFinal: r.urlFinal, html: `migracion/html/${nombre(url)}`, desde, error: r.error }
      guardar(pag.html, html)
      indice[url] = pag
      guardar(INDICE, JSON.stringify(indice, null, 1))
      console.log(r.estado, url)
    }
    if (pag.estado !== 200) return
    const $ = cheerio.load(html)
    $('a[href]').each((_, a) => agregar(normalizar($(a).attr('href')!, url), url))
    // La versión en otro idioma sale en hreflang aunque nada la enlace.
    $('link[hreflang]').each((_, l) => agregar(normalizar($(l).attr('href')!, url), `hreflang de ${url}`))
  })
  return indice
}
