// Migra soinsolar.com. Uso: npm run migrar [-- rastrear|noticias|extraer|medios|informe|verificar]. Sin argumento, todo. Se puede reanudar.
import { extraer } from './migracion/extraer.ts'
import { informe } from './migracion/informe.ts'
import { descargar } from './migracion/medios.ts'
import { rastrear } from './migracion/rastrear.ts'
import { verificar } from './migracion/verificar.ts'
import { comprobarNoticias } from './migracion/noticias.ts'

const paso = process.argv[2]
const toca = (p: string) => !paso || paso === p
if (toca('rastrear')) {
  const i = Object.values(await rastrear())
  console.log(`Páginas: ${i.length}. Con error: ${i.filter((p) => p.estado !== 200).length}`)
}
if (toca('noticias')) {
  const r = await comprobarNoticias()
  console.log(`Noticias al cargar: ${r.al_cargar}. Tras bajar hasta el final: ${r.tras_bajar}`)
}
if (toca('extraer')) {
  const { registros, medios } = extraer()
  console.log(`Registros: ${registros.length}. Medios: ${Object.keys(medios).length}`)
}
if (toca('medios')) await descargar(process.argv[3])
if (toca('informe') || paso === 'extraer') informe()
if (toca('verificar') && (await verificar())) process.exitCode = 1
