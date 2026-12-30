import { copyFileSync, existsSync, globSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { basename, join } from 'node:path'
import { CARPETA, guardada } from './scripts/cache-fotos.ts'

/** Toda dirección que existe en el contenido se publica como página estática. */
const rutasContenido = globSync('content/{es,en}/{proyectos,noticias,servicios,paginas}/*.md')
  .map((f) => readFileSync(f, 'utf8').match(/^url: "?([^"\n]+)/m)?.[1]?.trim())
  .filter((u): u is string => !!u)
const categorias = ['sistemas-solares-tecnologia-inyeccion-a-la-red', 'sistemas-solares-autonomos', 'sistemas-solares-hibridos', 'sistemas-de-bombeo-solar', 'sistemas-de-iluminacion-solar', 'sistemas-electricos', 'estaciones-de-carga', 'en/solar-systems-technology-grid-injection', 'en/autonomous-solar-systems', 'en/hybrid-solar-systems', 'en/solar-pumping-systems', 'en/solar-lighting-systems', 'en/electric-systems', 'en/charging-stations'].map((c) => `/${c}`)
const fijas = ['/', '/en', '/proyectos', '/en/projects', '/servicios', '/en/services', '/noticias', '/en/blog', '/404.html']

/** Direcciones del sitio anterior que cambiaron: 301. Las que llevan tildes llegan codificadas. */
const viejas: Record<string, string> = JSON.parse(readFileSync('redirecciones.json', 'utf8'))
const redirecciones = Object.fromEntries(Object.entries(viejas).map(([de, a]) =>
  [encodeURI(de), { redirect: { to: a, statusCode: 301 as const } }]))

/** Mapa del sitio: cada página con su equivalente en el otro idioma, si lo tiene. */
const SITIO = 'https://soinsolar.com'
const fichas = globSync('content/{es,en}/{proyectos,noticias,servicios,paginas}/*.md').map((f) => {
  const s = readFileSync(f, 'utf8'); const campo = (k: string) => s.match(new RegExp(`^${k}: "?([^"\\n]+)`, 'm'))?.[1]?.trim()
  return { url: campo('url')!, slug: campo('slug')!, traduccion: campo('traduccion'), tipo: f.split(/[\\/]/)[2]!, en: /^content[\\/]en/.test(f) }
})
const pares: [string, string | undefined][] = [
  ['/proyectos', '/en/projects'], ['/servicios', '/en/services'], ['/noticias', '/en/blog'],
  ...categorias.slice(0, 7).map((c, i) => [c, categorias[i + 7]] as [string, string]),
  ...fichas.filter((f) => !f.en).map((f) => [f.url, fichas.find((e) => e.en && e.tipo === f.tipo && e.slug === f.traduccion)?.url] as [string, string | undefined]),
]
const conPar = new Set(pares.map(([, en]) => en))
const mapa = [
  ...pares.flatMap(([es, en]) => {
    const alternatives = en ? [{ hreflang: 'es', href: SITIO + es }, { hreflang: 'en', href: SITIO + en }, { hreflang: 'x-default', href: SITIO + es }] : undefined
    return [es, en].filter((u) => u !== undefined).map((loc) => ({ loc, alternatives }))
  }),
  ...fichas.filter((f) => f.en && !conPar.has(f.url)).map((f) => ({ loc: f.url })),
]

/** Versión de muestra para GitHub Pages (npm run paginas): solo archivos, sin servidor y dentro de una carpeta. */
const PAGINAS = process.env.PAGINAS === '1'
const BASE = PAGINAS ? '/soinsolar-web/' : '/'

/** El enlace de cambio de idioma sale del servidor sin la carpeta: se la agrega. */
const conBase = (r: { fileName?: string; contents?: string }) => {
  if (r.fileName?.endsWith('.html') && r.contents) r.contents = r.contents.replace(/(<a\s[^>]*?href=")\/(?!\/|soinsolar-web(?:[/"?#]))/g, `$1${BASE}`)
}

/** Guarda cada foto nueva y, al terminar, borra las que ya no se usan. */
const usadas = new Set<string>()
const guardarFoto = (r: { route: string; fileName?: string; error?: unknown; skip?: boolean }) => {
  if (r.error || r.skip || !r.fileName || !r.route.includes('/_ipx/')) return
  const archivo = guardada(r.route)
  if (!archivo) return
  usadas.add(basename(archivo))
  if (existsSync(archivo)) return
  mkdirSync(CARPETA, { recursive: true })
  copyFileSync(join('dist/public', r.fileName), archivo)
}
const limpiarFotos = () => { if (existsSync(CARPETA)) for (const f of readdirSync(CARPETA)) if (!usadas.has(f)) rmSync(join(CARPETA, f)) }

/** Nuxt todavía usa css.devSourcemap, que Vite dejó obsoleta: la pasa a dev.sourcemap.css. Sobra cuando Nuxt se actualice. */
const sourcemapCss = {
  name: 'soinsolar:sourcemap-css',
  config(config: { css?: { devSourcemap?: boolean } }) {
    const css = config.css?.devSourcemap
    if (css === undefined) return
    delete config.css!.devSourcemap
    return { dev: { sourcemap: { css } } }
  },
}

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  // Las páginas enlazadas se precargan al acercarse al enlace, no al verlo: así no compiten con la foto principal.
  experimental: { viewTransition: true, payloadExtraction: true, defaults: { nuxtLink: { prefetchOn: { visibility: false, interaction: true } } } },
  modules: ['@nuxt/ui', '@nuxt/content', '@nuxt/image', '@nuxt/fonts', '@nuxtjs/i18n', '@nuxtjs/sitemap'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: ['~/assets/css/main.css'],
  site: { url: 'https://soinsolar.com', name: 'Soinsolar' },
  sitemap: { sitemaps: false, autoI18n: false, excludeAppSources: true, urls: mapa, credits: false },
  colorMode: { preference: 'light', fallback: 'light' },
  content: { experimental: { sqliteConnector: 'native' } },
  fonts: { families: [{ name: 'Lexend', provider: 'google', weights: ['300 700'], styles: ['normal'], subsets: ['latin', 'latin-ext'] }] },
  image: { format: ['avif', 'webp'], quality: 66, densities: [1], screens: { xs: 420, sm: 640, md: 768, lg: 1024, xl: 1440, xxl: 1920 } },
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'es',
    baseUrl: 'https://soinsolar.com',
    detectBrowserLanguage: false,
    locales: [
      { code: 'es', language: 'es-CO', name: 'Español', files: ['es.json', 'servicios.es.json'] },
      { code: 'en', language: 'en', name: 'English', files: ['en.json', 'servicios.en.json'] },
    ],
  },
  runtimeConfig: { public: { estatico: PAGINAS, origen: PAGINAS ? 'https://easilvab06.github.io' : SITIO }, correo: { host: '', puerto: '587', usuario: '', clave: '', remitente: '', destino: '' } },
  app: { baseURL: BASE, head: { htmlAttrs: { lang: 'es' }, link: [{ rel: 'icon', href: `${BASE}favicon.png`, type: 'image/png' }], meta: [{ name: 'theme-color', content: '#1F2B4E' }] } },
  routeRules: {
    ...redirecciones,
    '/**': { headers: { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'SAMEORIGIN' } },
    '/media/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
    '/_ipx/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
  },
  nitro: { ...(PAGINAS && { preset: 'github_pages', output: { dir: 'dist', publicDir: 'dist/public' }, handlers: [{ middleware: true, handler: '~~/scripts/entregar-fotos.ts' }], hooks: { 'prerender:generate': conBase, 'prerender:route': guardarFoto, 'prerender:done': limpiarFotos } }), compressPublicAssets: !PAGINAS, prerender: { routes: [...new Set([...fijas, ...categorias, ...rutasContenido, '/sitemap.xml'])], crawlLinks: false, concurrency: 8 } },
  ...(PAGINAS && { icon: { provider: 'iconify' as const } }), // sin servidor propio que entregue los iconos
  vite: { plugins: [sourcemapCss] },
  telemetry: false,
})
