// Comprueba, sin usar la red, que ningún texto se perdió, que no se publica relleno y que los medios se pueden abrir.
import { existsSync, readFileSync } from 'node:fs'
import * as cheerio from 'cheerio'
import sharp from 'sharp'
import { parse } from 'yaml'
import { MEDIOS, REGISTROS, type Registro } from './extraer.ts'
import { esCorrector, texto } from './html.ts'
import { INDICE, type Pagina } from './rastrear.ts'
import { leerJson } from './red.ts'

const palabras = (s: string) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

export async function verificar() {
  const regs = leerJson<Registro[]>(REGISTROS, [])
  const paginas = leerJson<Record<string, Pagina>>(INDICE, {})
  const fallos: string[] = []
  let textos = 0
  for (const r of regs.filter((x) => x.archivo)) {
    const md = readFileSync(r.archivo, 'utf8')
    const [, meta, ...resto] = md.split(/^---$/m)
    const datos = parse(meta!)
    if (/\b0000\b/.test(resto.join('---'))) fallos.push(`${r.archivo}: relleno 0000 publicado`)
    for (const k of ['kwp', 'paneles', 'panel_w', 'baterias_kwh', 'co2_toneladas', 'ahorro_mensual_cop']) if (k in datos && !(datos[k] > 0)) fallos.push(`${r.archivo}: ${k} no válido`)
    if (datos.kwp && datos.paneles && datos.panel_w) {
      const calc = (datos.paneles * datos.panel_w) / 1000
      if (Math.abs(calc / datos.kwp - 1) > 0.03) fallos.push(`${r.archivo}: ${datos.paneles} × ${datos.panel_w} W = ${calc} kWp, pero la ficha dice ${datos.kwp}`)
    }
    const $ = cheerio.load(readFileSync(paginas[r.url]!.html, 'utf8'))
    const c = $('.post-description,.page-body').first()
    if (!c.length) continue
    c.find('.btgrid,.blog-related,script,style').remove()
    c.find('*').filter((_, e) => esCorrector(e)).remove()
    const primero = c.find('h1,h2,h3,h4').first()
    if (texto(primero.text()) === datos.titulo) primero.remove()
    c.find('*').append(' ')
    const destino = new Map<string, number>()
    for (const w of palabras(resto.join('---').replace(/\\/g, ''))) destino.set(w, (destino.get(w) ?? 0) + 1)
    const perdidas = palabras(c.text()).filter((w) => { const n = destino.get(w) ?? 0; destino.set(w, n - 1); return n <= 0 })
    textos++
    if (perdidas.length) fallos.push(`${r.archivo}: faltan ${perdidas.length} palabras (${perdidas.slice(0, 8).join(' ')})`)
  }
  // Muestra el fallo de cada imagen dañada; lee solo la cabecera, por rapidez.
  const medios = Object.values(leerJson<Record<string, { destino: string }>>(MEDIOS, {})).map((m) => 'public' + m.destino).filter((f) => existsSync(f) && /\.(jpe?g|png|webp|gif|svg)$/i.test(f))
  let i = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < medios.length) { const f = medios[i++]!; await sharp(f).metadata().catch((e) => fallos.push(`${f}: ${e.message}`)) }
  }))
  console.log(`Textos comparados: ${textos}. Imágenes abiertas: ${medios.length}. Fallos: ${fallos.length}`)
  fallos.forEach((f) => console.log(' -', f))
  return fallos.length
}
