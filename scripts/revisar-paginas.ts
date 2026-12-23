/** Comprueba que cada enlace, foto y archivo citado en dist/public exista. Termina con error si falta alguno. */
import { readFileSync, readdirSync } from 'node:fs'

const RAIZ = 'dist/public'
const BASE = '/soinsolar-web/'
const archivos = new Set(readdirSync(RAIZ, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
  .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').slice(RAIZ.length + 1)))

function existe(url: string) {
  const ruta = decodeURIComponent(url.split(/[?#]/)[0]!)
  if (`${ruta}/` === BASE) return true
  if (!ruta.startsWith(BASE)) return false
  const r = ruta.slice(BASE.length).replace(/\/$/, '')
  return !r || archivos.has(r) || archivos.has(`${r}/index.html`)
}

const faltan = new Map<string, string>()
let total = 0
function ver(url: string, desde: string) {
  const u = url.replaceAll('&amp;', '&')
  if (!u.startsWith('/') || u.startsWith('//')) return
  total++
  if (!existe(u)) faltan.set(u, desde)
}
for (const f of archivos) {
  if (!/\.(html|css)$/.test(f)) continue
  const s = readFileSync(`${RAIZ}/${f}`, 'utf8')
  for (const m of s.matchAll(/url\((?:&quot;|["'])?(\/[^)"'&]+)/g)) ver(m[1]!, f)
  if (f.endsWith('.css')) continue
  for (const m of s.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) ver(m[1]!, f)
  for (const m of s.matchAll(/\s(?:imagesrcset|srcset)="([^"]+)"/g)) for (const x of m[1]!.split(', ')) ver(x.trim().split(' ')[0]!, f)
}
console.log(`${archivos.size} archivos, ${total} referencias, ${faltan.size} rotas`)
for (const [u, f] of [...faltan].slice(0, 50)) console.log(`  ${u}  <- ${f}`)
if (!total || faltan.size) process.exit(1)
