// Convierte el HTML guardado en contenido: Markdown con metadatos y listas en YAML. No usa la red.
import { existsSync, readFileSync, rmSync } from 'node:fs'
import * as cheerio from 'cheerio'
import { stringify } from 'yaml'
import { leerCampos } from './campos.ts'
import { aMarkdown, rutaMedio, srcDe, texto, type Doc } from './html.ts'
import { INDICE, normalizar, type Pagina } from './rastrear.ts'
import { BASE, guardar, leerJson } from './red.ts'

export interface Registro {
  url: string; tipo: string; archivo: string; medios: string[]; vacios: string[]; avisos: string[]; estado: string; motivo: string
}
export const REGISTROS = 'migracion/registros.json'
export const MEDIOS = 'migracion/medios.json'

const TIPO_ID: Record<number, 'noticias' | 'proyectos' | 'servicios'> = { 1: 'noticias', 21: 'noticias' }
for (const i of [2, 14, 15, 16, 17, 18, 19, 20]) TIPO_ID[i] = 'proyectos'
for (const i of [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 30]) TIPO_ID[i] = 'servicios'
const CATEGORIA: Record<number, string> = { 14: 'autonomos', 15: 'inyeccion-a-la-red', 16: 'hibridos', 17: 'bombeo', 18: 'iluminacion', 19: 'electricos', 20: 'estaciones-de-carga' }

const RELLENO = /lorem ipsum|&\w+;|consectetuer/i
const seo = ($: Doc) => {
  const titulo = texto($('meta[property="og:title"]').attr('content') || $('title').text().split('|')[0]!)
  const d = texto(cheerio.load($('meta[name=description]').attr('content') ?? '').text())
  const relleno = RELLENO.test($('meta[name=description]').attr('content') ?? '')
  return { seo_titulo: titulo || undefined, seo_descripcion: !relleno && d ? d : undefined, relleno }
}
const limpiar = (o: Record<string, any>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)))
const slugDe = (u: string) => u.split('?')[0]!.split('/').pop()!
const quitarResto = ($: Doc) => $('script,style,noscript,lt-toolbar,lt-highlighter').remove()

export function extraer() {
  const paginas = Object.values(leerJson<Record<string, Pagina>>(INDICE, {}))
  const registros: Registro[] = []
  const medios: Record<string, { destino: string; paginas: string[] }> = {}
  const docs = new Map<string, Doc>()
  const doc = (p: Pagina) => { if (!docs.has(p.url)) docs.set(p.url, cheerio.load(readFileSync(p.html, 'utf8'))); return docs.get(p.url)! }

  // Categorías y orden de cada ficha, según los listados.
  const categorias = new Map<string, Set<string>>()
  const orden = new Map<string, number>()
  const cuantos: Record<number, number> = {}
  const listados = paginas.filter((p) => p.estado === 200).map((p) => {
    const m = (doc(p)('[class*=iblog-index-category-]').first().attr('class') ?? '').match(/category-(\d+)/)
    return { p, id: m ? +m[1]! : 0, n: +(new URL(p.url).searchParams.get('page') ?? 1) }
  }).filter((l) => l.id).sort((a, b) => a.n - b.n)
  for (const { p, id } of listados) {
    const $ = doc(p)
    $('.items-list .item-layout').each((_, it) => {
      const u = normalizar($(it).find('a[href]').attr('href') ?? '', p.url)
      if (!u) return
      if (CATEGORIA[id]) (categorias.get(u) ?? categorias.set(u, new Set()).get(u)!).add(CATEGORIA[id]!)
      if ((id === 1 || id === 2) && !orden.has(u)) orden.set(u, (cuantos[id] = (cuantos[id] ?? 0) + 1))
    })
  }

  for (const d of ['content/es', 'content/en']) for (const c of ['proyectos', 'noticias', 'servicios', 'paginas']) rmSync(`${d}/${c}`, { recursive: true, force: true })

  const escritos = new Map<string, string>()
  for (const p of paginas) {
    const reg: Registro = { url: p.url, tipo: '', archivo: '', medios: [], vacios: [], avisos: [], estado: 'migrada', motivo: '' }
    registros.push(reg)
    const omitir = (tipo: string, estado: string, motivo: string) => Object.assign(reg, { tipo, estado, motivo })
    if (p.estado !== 200) { omitir('error', 'no migrada', p.estado ? `El sitio actual responde ${p.estado}` : `Sin respuesta: ${p.error}`); continue }
    const $ = doc(p)
    const medio = (src: string) => {
      const r = rutaMedio(src)
      if (!r) return null
      const e = (medios[r.origen] ??= { destino: r.destino, paginas: [] })
      if (!e.paginas.includes(p.url)) e.paginas.push(p.url)
      if (!reg.medios.includes(r.origen)) reg.medios.push(r.origen)
      return r.destino
    }
    const idioma = $('html').attr('lang') === 'en' ? 'en' : 'es'
    const canon = normalizar($('link[rel=canonical]').attr('href') ?? p.url, p.url) ?? p.url
    if (/^\/es(\/|$)/.test(new URL(p.url).pathname) || canon.split('?')[0] !== p.url.split('?')[0]) {
      const destino = canon.replace(BASE + '/es/', BASE + '/').replace(/\/es$/, '/')
      omitir('alias', 'redirección 301', `Copia de ${destino}`); continue
    }
    const clase = $('div.single,[class*=iblog-index-category-]').first().attr('class') ?? ''
    const idLista = +(clase.match(/iblog-index-category-(\d+)/)?.[1] ?? 0)
    const idFicha = /\bblog single\b/.test(clase) ? +(clase.match(/\bsingle-(\d+)\b/)?.[1] ?? 0) : 0
    const s = seo($)
    const trad = $(`link[hreflang=${idioma === 'es' ? 'en' : 'es'}]`).attr('href')
    const traduccion = trad ? slugDe(decodeURI(trad)) : undefined
    quitarResto($)
    const escribir = (tipo: string, carpeta: string, datos: Record<string, any>, cuerpo: string, esperados: string[]) => {
      let archivo = `content/${idioma}/${carpeta}/${datos.slug}.md`
      if (escritos.has(archivo)) archivo = archivo.replace('.md', `-${escritos.size}.md`)
      escritos.set(archivo, p.url)
      reg.tipo = tipo; reg.archivo = archivo
      reg.vacios = esperados.filter((k) => datos[k] === undefined || datos[k] === '' || datos[k]?.length === 0)
      if (!cuerpo) reg.vacios.push('texto')
      if (s.relleno) reg.avisos.push('descripción SEO de relleno: descartada')
      guardar(archivo, `---\n${stringify(limpiar(datos), { lineWidth: 0 })}---\n\n${cuerpo}\n`)
    }
    const base = (titulo: string) => ({ titulo: texto(titulo), slug: slugDe(p.url) || 'inicio', url: p.url.slice(BASE.length) || '/', traduccion })
    const og = $('meta[property="og:image"]').attr('content') ?? ''
    const galeria = () => [...new Set($('.page-gallery [data-fancybox] img').map((_, i) => medio(srcDe($, i)) ?? '').get().filter(Boolean))]

    if (idFicha && TIPO_ID[idFicha] === 'proyectos') {
      const cuerpo = $('.page-body').first()
      const ficha: Record<string, string> = {}
      $('.btgrid').each((_, g) => {
        const k = texto($(g).find('p.mb-0').text()); const v = texto($(g).find('h4').text())
        if (k) ficha[k] = v
      })
      cuerpo.find('.btgrid').remove()
      const titulo = $('h1').first().text()
      const plano = cheerio.load(cuerpo.html() ?? '')
      plano('p,li,br,h1,h2,h3,h4,div').after('\n')
      const { campos, avisos } = leerCampos(texto(titulo), plano.root().text().replace(/[ \t\u00a0]+/g, ' '), ficha)
      reg.avisos.push(...avisos)
      const deRuta = $('.breadcrumb a').map((_, a) => normalizar($(a).attr('href')!, p.url)).get()
      const cats = new Set(categorias.get(p.url) ?? [])
      for (const l of listados) if (CATEGORIA[l.id] && deRuta.includes(l.p.url)) cats.add(CATEGORIA[l.id]!)
      if (CATEGORIA[idFicha]) cats.add(CATEGORIA[idFicha]!)
      const g = galeria()
      const datos = { ...base(titulo), orden: orden.get(p.url), categorias: [...cats], ...campos, imagen: medio(og) ?? g[0], galeria: g, seo_titulo: s.seo_titulo, seo_descripcion: s.seo_descripcion }
      escribir('proyecto', 'proyectos', datos, aMarkdown($, cuerpo, medio), ['categorias', 'ciudad', 'departamento', 'cliente', 'aliado', 'kwp', 'paneles', 'panel_w', 'baterias_kwh', 'ahorro_mensual_cop', 'co2_toneladas', 'imagen', 'galeria', 'seo_descripcion'])
    } else if (idFicha) {
      const tipo = TIPO_ID[idFicha] ?? 'noticias'
      const cuerpo = $('.post-description,.page-body').first()
      const titulo = $('.section-title h1,.page-title h1').first().text() || $('.breadcrumb-item.active').last().text() || $('h1').last().text()
      const primero = cuerpo.find('h1,h2,h3,h4').first()
      if (texto(primero.text()) === texto(titulo)) primero.remove() // el título ya encabeza la página
      const portada = $('.post-content .content-single-image img').first()
      const g = galeria()
      const datos: Record<string, any> = { ...base(titulo), orden: orden.get(p.url), imagen: (portada.length ? medio(srcDe($, portada[0])) : undefined) ?? medio(og) ?? undefined, galeria: g, seo_titulo: s.seo_titulo, seo_descripcion: s.seo_descripcion }
      if (tipo === 'servicios') datos.padre = new URL(p.url).pathname.split('/').slice(1, -1).join('/')
      if (idFicha === 21) datos.tema = 'movilidad-electrica'
      escribir(tipo === 'servicios' ? 'subservicio' : 'noticia', tipo, datos, aMarkdown($, cuerpo, medio), tipo === 'servicios' ? ['imagen', 'seo_descripcion'] : ['fecha', 'imagen', 'seo_descripcion'])
    } else if (idLista) {
      const esServicio = TIPO_ID[idLista] === 'servicios' && idLista !== 3
      if (!esServicio) { omitir('listado', 'listado', 'Se genera desde el contenido; no tiene texto propio'); continue }
      const cab = $('.banner-top').first()
      const cuerpo = $('.page-body').first()
      const principal = $('.content-single-image img').filter((_, i) => !$(i).closest('.banner-top .secondary-image,.page-gallery,.page-body,.items-list,.owl-carousel,.item-layout,header,footer').length).first()
      const datos = {
        ...base(cab.find('h1').first().text() || $('h1').first().text()), resumen: texto(cab.find('.text-white').text()).replace(/^Save energy sustainably$/, (x) => { reg.avisos.push('resumen en inglés en el sitio original'); return x }),
        icono: medio(srcDe($, cab.find('.secondary-image img')[0])) ?? undefined, imagen: medio(srcDe($, principal[0])) ?? undefined, galeria: galeria(), seo_titulo: s.seo_titulo, seo_descripcion: s.seo_descripcion,
      }
      escribir('servicio', 'servicios', datos, aMarkdown($, cuerpo, medio), ['resumen', 'imagen', 'seo_descripcion'])
    } else {
      const cuerpo = $('.page-default .page-body').first()
      const h1 = $('h1').first().text()
      if (cuerpo.length) escribir('página', 'paginas', { ...base(h1), seo_titulo: s.seo_titulo, seo_descripcion: s.seo_descripcion }, aMarkdown($, cuerpo, medio), ['seo_descripcion'])
      else {
        const titulo = p.url.replace(BASE, '').replace(/^\/(en)?\/?/, '') || 'inicio'
        // La cabecera y el pie traen el logo y los clientes, comunes a todo el sitio.
        if (titulo === 'inicio' && idioma === 'es') {
          const clientes = $('footer .owl-carousel img').map((_, i) => ({ nombre: texto($(i).attr('alt') ?? ''), logo: medio(srcDe($, i)) })).get()
          guardar('content/clientes.yml', stringify({ clientes }))
          $('header img, footer img').each((_, i) => { medio(srcDe($, i)) })
        }
        if ($('h2,h3').filter((_, h) => /equipo de trabajo|work ?team|our team/i.test($(h).text())).length) {
          const equipo: any[] = []
          $('img[data-src*="equipo-de-trabajo"]').each((_, i) => {
            const it = $(i).closest('.item-layout')
            const cargo = texto(it.find('.summary strong').first().text())
            equipo.push(limpiar({ nombre: texto(it.find('h3').text()), cargo, foto: medio(srcDe($, i)) }))
          })
          if (equipo.length) guardar(`content/${idioma}/equipo.yml`, stringify({ equipo }))
          $('img[data-src*="equipo-de-trabajo"]').closest('section,.section-custom,[id^=block]').first().remove()
        }
        const main = $('body').clone(); main.find('header,footer,form,nav,.modal').remove()
        escribir('página', 'paginas', { ...base(titulo), seo_titulo: s.seo_titulo, seo_descripcion: s.seo_descripcion }, aMarkdown($, main, medio), ['seo_descripcion'])
      }
    }
    docs.delete(p.url)
  }
  guardar(REGISTROS, JSON.stringify(registros, null, 1))
  guardar(MEDIOS, JSON.stringify(medios, null, 1))
  return { registros, medios }
}
