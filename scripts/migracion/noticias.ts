// Abre /noticias en un navegador y baja hasta el final, por si el listado carga más entradas con JavaScript.
import { chromium } from 'playwright'
import { BASE, guardar } from './red.ts'

export async function comprobarNoticias() {
  const nav = await chromium.launch()
  try {
    const p = await nav.newPage()
    // Solo hacen falta el documento, los scripts y las llamadas de datos.
    await p.route('**/*', (r) => (['image', 'font', 'media', 'stylesheet'].includes(r.request().resourceType()) ? r.abort() : r.continue()))
    await p.goto(`${BASE}/noticias`, { waitUntil: 'load', timeout: 60_000 })
    const contar = () => p.$$eval('.items-list .item-layout h3', (hs) => hs.map((h) => h.closest('a')?.href).filter(Boolean) as string[])
    const alCargar = await contar()
    let urls = alCargar
    for (let quieto = 0; quieto < 3;) {
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
      await p.waitForTimeout(2500)
      const ahora = await contar()
      quieto = ahora.length === urls.length ? quieto + 1 : 0
      urls = ahora
    }
    const r = { al_cargar: new Set(alCargar).size, tras_bajar: new Set(urls).size, urls: [...new Set(urls)] }
    guardar('migracion/noticias-navegador.json', JSON.stringify(r, null, 1))
    return r
  } finally { await nav.close() }
}
