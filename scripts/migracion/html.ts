// Limpieza del HTML del CMS y conversión a Markdown.
import * as cheerio from 'cheerio'
import TurndownService from 'turndown'
// @ts-expect-error el paquete no trae tipos
import { gfm } from 'turndown-plugin-gfm'
import { BASE } from './red.ts'

export type Doc = cheerio.CheerioAPI

/** URL de origen -> ruta pública en el sitio nuevo. */
export function rutaMedio(src: string): { origen: string; destino: string } | null {
  if (!src || src.startsWith('data:')) return null
  let u: URL
  try { u = new URL(src, BASE) } catch { return null }
  u.search = ''; u.hash = ''
  if (/\/modules\/iblog\/img\//.test(u.pathname)) return null // imagen de relleno del CMS
  // Copias en el servidor de pruebas: el mismo archivo vive en el dominio real.
  if (u.hostname === 'dev-soinsolar.ozonohosting.com' || u.hostname === 'www.soinsolar.com') { u.hostname = 'soinsolar.com'; u.protocol = 'https:' }
  const limpio = decodeURI(u.pathname).normalize('NFC').replace(/[^\p{L}\p{N}/._-]+/gu, '-')
  if (u.hostname === 'soinsolar.com') {
    if (!u.pathname.startsWith('/assets/')) return null
    return { origen: u.href, destino: '/media/' + limpio.replace(/^\/assets\/(media\/)?/, '') }
  }
  return { origen: u.href, destino: `/media/externos/${u.hostname}${limpio}` }
}

export const srcDe = ($: Doc, img: any) => $(img).attr('data-src') || $(img).attr('src') || ''
export const esCorrector = (e: any) => /^lt-/.test(e.tagName ?? e.name ?? '')
export const texto = (s: string) => s.replace(/[\s\u00a0\u200b]+/g, ' ').trim()

const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' })
td.use(gfm)
td.keep(['iframe', 'video'] as any)
// Un enlace que solo envuelve bloques vacíos no aporta nada.
td.addRule('vacios', { filter: (n) => n.nodeName === 'A' && !n.textContent?.trim() && !n.querySelector('img,video,iframe'), replacement: () => '' })

/** Convierte un fragmento a Markdown y avisa de cada medio que contiene. */
export function aMarkdown($: Doc, cuerpo: cheerio.Cheerio<any>, medio: (src: string) => string | null): string {
  const c = cuerpo.clone()
  // Restos del corrector LanguageTool pegados en el CMS: todas sus etiquetas empiezan por lt-.
  c.find('*').filter((_, e) => esCorrector(e)).remove()
  // El CMS repite aquí las tarjetas de otras noticias: no son parte del texto.
  c.find('.blog-related').remove()
  c.find('script,style,source[data-srcset],noscript').remove()
  // Acordeones: el título visible está en un enlace o span, dentro de un encabezado vacío.
  c.find('.collapsible-item').each((_, p) => {
    const t = texto($(p).find('.collapsible-item-heading').text())
    $(p).find('.collapsible-item-heading').replaceWith(t ? `<h3>${cheerio.load('')('<i>').text(t).html()}</h3>` : '')
  })
  c.find('img').each((_, i) => {
    const local = medio(srcDe($, i))
    if (local) $(i).attr('src', local).removeAttr('data-src').removeAttr('title')
    else $(i).remove()
  })
  c.find('video').each((_, v) => {
    const s = $(v).attr('src') || $(v).find('source').attr('src') || ''
    const local = medio(s)
    if (local) $(v).replaceWith(`<video controls src="${local}">Video</video>`)
    else $(v).remove()
  })
  c.find('a[href]').each((_, a) => {
    const h = $(a).attr('href')!.trim()
    if (/\/assets\/.+\.\w+(\?|$)/.test(h)) {
      // Si enlaza la miniatura de una imagen que ya está dentro, basta la imagen.
      if (/Thumb\.webp/.test(h)) { $(a).replaceWith($(a).contents()); return }
      const local = medio(h)
      if (local) $(a).attr('href', local)
    } else $(a).attr('href', h.replace(/^https?:\/\/(www\.)?soinsolar\.com(?=\/|$)/, '') || '/')
  })
  // Un enlace que envuelve un título o un vídeo se pasa adentro: Markdown no admite bloques en enlaces.
  c.find('a').has('h1,h2,h3,h4,video').each((_, a) => {
    const href = $(a).attr('href')
    $(a).find('h1,h2,h3,h4').each((_, h) => { $(h).html(`<a href="${href}">${$(h).html()}</a>`) })
    $(a).replaceWith($(a).contents())
  })
  // Los encabezados del texto van debajo del título de la página.
  c.find('h1,h2,h3,h4,h5,h6,p,strong,em,li,ul').each((_, e) => {
    if (!texto($(e).text()) && !$(e).find('img,video,iframe').length) $(e).remove()
  })
  // Niveles seguidos: el primero es h2 y ninguno se salta.
  let previo = 1
  const niveles: number[] = []
  c.find('h1,h2,h3,h4,h5,h6').each((_, h) => {
    const original = +(h as any).tagName[1]
    while (niveles.length && niveles[niveles.length - 1]! >= original) niveles.pop()
    niveles.push(original)
    previo = Math.min(niveles.length + 1, 6)
    ;(h as any).tagName = `h${previo}`
  })
  return td.turndown(c.html() ?? '')
    .replace(/[\u200b\ufeff]/g, '').replace(/\u00a0/g, ' ')
    .replace(/[ \t]+$/gm, (m) => (m.length >= 2 ? '  ' : '')).replace(/\n{3,}/g, '\n\n').trim()
}
