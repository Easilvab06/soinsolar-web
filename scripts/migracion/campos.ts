// Lee los datos técnicos de una ficha. Solo toma cifras escritas en la ficha: nunca calcula ni supone.
import { texto } from './html.ts'

const DEPTOS = ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca', 'Vaupés', 'Vichada']
// Municipios nombrados en las fichas. El departamento es un hecho geográfico, no un dato supuesto del proyecto.
const CIUDADES: Record<string, string> = {
  Ibagué: 'Tolima', Mariquita: 'Tolima', Piedras: 'Tolima', Melgar: 'Tolima', Espinal: 'Tolima', Honda: 'Tolima', Flandes: 'Tolima', 'Carmen de Apicalá': 'Tolima', Lérida: 'Tolima', Líbano: 'Tolima', Chaparral: 'Tolima', Cajamarca: 'Tolima', Planadas: 'Tolima', Rovira: 'Tolima', Prado: 'Tolima', Natagaima: 'Tolima', Coyaima: 'Tolima', Ortega: 'Tolima', Guamo: 'Tolima', Saldaña: 'Tolima', Alvarado: 'Tolima', Venadillo: 'Tolima', Ambalema: 'Tolima', Icononzo: 'Tolima', Purificación: 'Tolima', Anzoátegui: 'Tolima',
  Neiva: 'Huila', Pitalito: 'Huila', Garzón: 'Huila', Girardot: 'Cundinamarca', Ricaurte: 'Cundinamarca', Bogotá: 'Cundinamarca', Chía: 'Cundinamarca', Cajicá: 'Cundinamarca', Funza: 'Cundinamarca', Mosquera: 'Cundinamarca', Soacha: 'Cundinamarca', Fusagasugá: 'Cundinamarca', Anapoima: 'Cundinamarca', Tocaima: 'Cundinamarca', Nilo: 'Cundinamarca',
  Pereira: 'Risaralda', Dosquebradas: 'Risaralda', 'Santa Rosa de Cabal': 'Risaralda', Montenegro: 'Quindío', Armenia: 'Quindío', Calarcá: 'Quindío', Circasia: 'Quindío', Manizales: 'Caldas', 'La Dorada': 'Caldas',
  Cúcuta: 'Norte de Santander', Villavicencio: 'Meta', 'Puerto Gaitán': 'Meta', Cali: 'Valle del Cauca', Palmira: 'Valle del Cauca', Yumbo: 'Valle del Cauca', Medellín: 'Antioquia', Barranquilla: 'Atlántico', Bucaramanga: 'Santander', Mocoa: 'Putumayo', Florencia: 'Caquetá', Popayán: 'Cauca', Leticia: 'Amazonas', Pasto: 'Nariño',
}
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const tiene = (t: string, x: string) => new RegExp(`(^|[^a-z])${plano(x)}([^a-z]|$)`).test(t)

/** Notación colombiana e inglesa: 542,36 · 1.300.000 · 8.4 · 2,300 */
export function numero(s: string): number | undefined {
  let t = s.trim().replace(/[.,]$/, '')
  if (/^\d{1,3}([.,]\d{3})+$/.test(t) && !/^0/.test(t)) t = t.replace(/[.,]/g, '')
  else if (/^\d{1,3}(\.\d{3})+,\d+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(,\d{3})+\.\d+$/.test(t)) t = t.replace(/,/g, '')
  else t = t.replace(',', '.')
  const n = Number(t)
  return Number.isFinite(n) && n > 0 ? n : undefined // 0000 es relleno
}
const N = '(\\d[\\d.,]*)'
const unicos = (t: string, re: RegExp, f = 1) => [...new Set([...t.matchAll(re)].map((m) => numero(m[1]!)).filter((n) => n !== undefined).map((n) => +(n! * f).toFixed(3)))]

export interface Campos { [k: string]: string | number | undefined }

export function leerCampos(titulo: string, cuerpo: string, ficha: Record<string, string>) {
  const t = texto(`${titulo}. ${cuerpo}`)
  const avisos: string[] = []
  const c: Campos = {}
  /** Si la ficha da cifras distintas para el mismo dato, no se elige: se avisa. */
  const uno = (campo: string, v: number[]) => {
    if (v.length === 1) c[campo] = v[0]
    else if (v.length > 1) avisos.push(`${campo} ambiguo: ${v.join(' / ')}`)
  }
  // "kWp/mes" es energía, no potencia.
  uno('kwp', [...new Set([...unicos(t, new RegExp(`${N}\\s*kwp(?!\\s*\\/|\\w*h)`, 'gi')), ...unicos(t, new RegExp(`${N}\\s*mwp?(?![\\w/])`, 'gi'), 1000)])])
  uno('paneles', unicos(t, new RegExp(`${N}\\s*(?:nuevos\\s+)?(?:paneles|m[óo]dulos)`, 'gi')))
  // Solo vatios escritos junto a la palabra panel o módulo: también hay lámparas y reflectores en W.
  uno('panel_w', unicos(t, new RegExp(`(?:paneles|panel|m[óo]dulos?)(?:\\s+[a-záéíóúñ]+){0,4}?\\s+(?:de\\s+)?${N}\\s*(?:wp|w|watts?|vatios)(?![\\w/])`, 'gi')))
  const bat = [...t.matchAll(new RegExp(`(.{0,70})${N}\\s*kwh(?!\\s*\\/)(.{0,50})`, 'gi'))].filter((m) => /bater|bess|almacen/i.test(m[1]! + m[3]!)).map((m) => numero(m[2]!)).filter((n) => n !== undefined) as number[]
  uno('baterias_kwh', [...new Set(bat)])
  const ahorro = [...t.replace(/(\d[\d.,]*\s*millones de pesos)/gi, (m, _, i, s) => (/\$\s*$/.test(s.slice(0, i)) ? m : '$' + m)).matchAll(/([^.]{0,90})\$\s*(\d[\d.,]*)\s*(millones)?([^.]{0,60})/gi)].filter((m) => /ahorr/i.test(m[1]! + m[4]!) && /mes|mensual/i.test(m[1]! + m[4]!)).map((m) => (numero(m[2]!) ?? 0) * (m[3] ? 1e6 : 1)).filter(Boolean)
  uno('ahorro_mensual_cop', [...new Set(ahorro)])
  uno('co2_toneladas', [...t.matchAll(new RegExp(`${N}\\s*(?:toneladas|ton|t)\\b(.{0,40})`, 'gi'))].filter((m) => /co2|co₂|carbono/i.test(m[2]!)).map((m) => numero(m[1]!)!).filter(Boolean))

  // Tabla lateral (Capacidad instalada, número de paneles…). Se descarta el relleno 0000.
  const de = (re: RegExp) => Object.entries(ficha).find(([k]) => re.test(plano(k)))?.[1] ?? ''
  const num = (s: string) => numero(s.match(/\d[\d.,]*/)?.[0] ?? '')
  const cap = de(/capacidad instalada/)
  const v: [string, number | undefined][] = [
    ['kwp', num(cap) && /mw/i.test(cap) ? num(cap)! * 1000 : num(cap)],
    ['paneles', num(de(/numeros? de paneles/))], ['panel_w', num(de(/capacidad de (los )?paneles/))], ['co2_toneladas', num(de(/toneladas/))],
  ]
  for (const [k, x] of v) {
    if (x === undefined) continue
    if (c[k] !== undefined && c[k] !== x) { avisos.push(`${k}: el texto dice ${c[k]} y la tabla ${x}`); delete c[k] } else c[k] = x
  }

  // Campos con etiqueta: "Cliente: …", "Lugar de instalación: …"
  const linea = (re: RegExp) => {
    const m = cuerpo.match(re)?.[1]
    return m ? texto(m).replace(/^proyecto realizado para\s+(el |la )?/i, '').replace(/[.\s]+$/, '') || undefined : undefined
  }
  c.cliente = linea(/(?:^|\n)\s*cliente\s*:\s*([^\n]+)/i)
  c.aliado = linea(/(?:^|\n)\s*(?:aliados?|en alianza con)\s*:\s*([^\n]+)/i)
  c.aliado ??= t.match(/desarrollad[oa] por ([\p{L} ]{2,40}?) en (?:colaboraci[óo]n|alianza) con Soinsolar/iu)?.[1]
  const lugar = linea(/(?:^|\n)\s*(?:lugar(?: de (?:la )?instalaci[óo]n)?|ubicaci[óo]n)\s*:\s*([^\n]+)/i)
  c.lugar = lugar

  // Se busca primero donde es más fiable: la etiqueta de lugar, luego el título, luego el texto.
  for (const s of [lugar ?? '', titulo, cuerpo]) {
    const p = plano(s)
    if (!c.ciudad) {
      const h = Object.keys(CIUDADES).filter((x) => tiene(p, x))
      if (h.length === 1) c.ciudad = h[0]
      else if (h.length > 1) { avisos.push(`varias ciudades: ${h.join(', ')}`); if (s !== cuerpo) c.ciudad = h[0] }
    }
    if (!c.departamento) {
      let h = DEPTOS.filter((x) => tiene(p, x))
      if (h.includes('Norte de Santander')) h = h.filter((x) => x !== 'Santander')
      if (h.length === 1) c.departamento = h[0]
    }
  }
  if (c.ciudad) {
    const esperado = CIUDADES[c.ciudad as string]!
    if (c.departamento && c.departamento !== esperado) avisos.push(`departamento: la ficha dice ${c.departamento} y ${c.ciudad} está en ${esperado}`)
    c.departamento ??= esperado
  }
  return { campos: c, avisos }
}
