/**
 * Crea redirecciones.json (dirección antigua → actual) a partir de migracion/registros.json.
 * nuxt.config.ts lo lee y publica cada una como 301. Se puede editar a mano; volver a ejecutar esto lo reescribe.
 */
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'

const SITIO = 'https://soinsolar.com'
interface Registro { url: string; tipo: string; motivo: string }
const registros: Registro[] = JSON.parse(readFileSync('migracion/registros.json', 'utf8'))

const LISTADOS = ['/', '/en', '/proyectos', '/en/projects', '/servicios', '/en/services', '/noticias', '/en/blog']
const nuxt = readFileSync('nuxt.config.ts', 'utf8')
const categorias = [...nuxt.match(/const categorias = \[(.*?)\]/s)![1]!.matchAll(/'([^']+)'/g)].map((m) => `/${m[1]}`)

const vigentes = new Set([...LISTADOS, ...categorias])
const porSlug: Record<string, string> = {}
for (const f of globSync('content/{es,en}/{proyectos,noticias,servicios,paginas}/*.md')) {
  const { url } = parse(readFileSync(f, 'utf8').split('---')[1]!) as { url: string }
  vigentes.add(url)
  porSlug[`${/^\/en(\/|$)/.test(url) ? 'en' : 'es'}:${url.split('/').pop()}`] = url
}

// Las que no se pueden deducir. Las dos últimas no tienen versión en inglés: van al listado que las contenía.
const A_MANO: Record<string, string> = {
  '/en/sgi-en': '/en/ims',
  '/noticias-instalacion-energias-renovables': '/noticias',
  '/noticias-movilidad-electronica': '/noticias',
  '/en/blog-instalacion-energias-renovables': '/en/blog',
  '/en/electronic-mobility-news': '/en/blog',
  '/en/bic-management-report-2024': '/en/blog',
  '/en/hybrid-solar-system-capacity-9-7-kw/day': '/en/hybrid-solar-systems',
  '/en/hybrid-solar-systems/hybrid-solar-system-capacity-9-7-kw/day': '/en/hybrid-solar-systems',
}
const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

function destino(ruta: string, motivo: string): string | undefined {
  if (A_MANO[ruta]) return A_MANO[ruta]
  const copia = motivo.match(/^Copia de (\S+)/)?.[1]
  if (copia) { const c = decodeURI(new URL(copia).pathname); if (vigentes.has(c)) return c }
  const limpia = sinTildes(ruta)
  if (vigentes.has(limpia)) return limpia
  // El sitio anterior enlazaba mal el cambio de idioma: /x/en, /x/es y /es/x.
  const sinSufijo = limpia.replace(/\/(es|en)$/, '') || '/'
  if (sinSufijo !== limpia) return A_MANO[sinSufijo] ?? (vigentes.has(sinSufijo) ? sinSufijo : destino(sinSufijo, ''))
  const idioma = /^\/en(\/|$)/.test(limpia) ? 'en' : 'es'
  const sinPrefijo = limpia.replace(/^\/es(?=\/|$)/, '') || '/'
  return A_MANO[sinPrefijo] ?? (vigentes.has(sinPrefijo) ? sinPrefijo : porSlug[`${idioma}:${limpia.split('/').pop()}`])
}

const salida: Record<string, string> = {}
const sinDestino: string[] = []
for (const r of registros) {
  const ruta = decodeURI(new URL(r.url, SITIO).pathname).replace(/\/+$/, '') || '/'
  if (vigentes.has(ruta)) continue
  const d = destino(ruta, r.motivo)
  if (d && d !== ruta) salida[ruta] = d
  else sinDestino.push(ruta)
}
writeFileSync('redirecciones.json', JSON.stringify(Object.fromEntries(Object.entries(salida).sort()), null, 2) + '\n')
console.log(`Redirecciones: ${Object.keys(salida).length}. Sin destino: ${sinDestino.length}`)
sinDestino.forEach((u) => console.log(' -', u))
process.exitCode = sinDestino.length ? 1 : 0
