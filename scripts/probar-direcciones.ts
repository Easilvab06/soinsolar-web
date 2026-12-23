/**
 * Comprueba que cada dirección de migracion/informe.csv responda 200, o 301 hacia una página que responda 200.
 * Usa la versión compilada (npm run build). Para probar otro servidor: node scripts/probar-direcciones.ts https://ejemplo.com
 */
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'

const PUERTO = '3299'
const base = (process.argv[2] ?? `http://localhost:${PUERTO}`).replace(/\/$/, '')
const servidor = process.argv[2] ? null : spawn(process.execPath, ['.output/server/index.mjs'], { env: { ...process.env, PORT: PUERTO }, stdio: 'ignore' })

const filas = readFileSync('migracion/informe.csv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean)
const urls = [...new Set(filas.map((f) => new URL(f.match(/^"([^"]+)"/)![1]!)).map((u) => u.pathname + u.search))]

async function lista() {
  for (let i = 0; i < 60; i++) {
    try { await fetch(base, { method: 'HEAD' }); return } catch { await new Promise((r) => setTimeout(r, 500)) }
  }
  throw new Error(`No responde ${base}`)
}

const fallos: string[] = []
const total = { directas: 0, redirigidas: 0 }
async function probar(ruta: string) {
  let r = await fetch(base + ruta, { redirect: 'manual' })
  await r.arrayBuffer()
  if (r.status === 200) { total.directas++; return }
  if (r.status !== 301) { fallos.push(`${r.status} ${ruta}`); return }
  const a = new URL(r.headers.get('location')!, base)
  r = await fetch(base + a.pathname + a.search, { redirect: 'manual' })
  await r.arrayBuffer()
  if (r.status === 200) total.redirigidas++
  else fallos.push(`301 → ${r.status} ${ruta} → ${a.pathname}`)
}

try {
  await lista()
  // En un servidor ajeno, una por una; en este computador, de a 10.
  const cola = [...urls]
  await Promise.all(Array.from({ length: servidor ? 10 : 1 }, async () => { while (cola.length) await probar(cola.shift()!) }))
  console.log(`Direcciones: ${urls.length}. Responden 200: ${total.directas}. Redirigen con 301: ${total.redirigidas}. Fallos: ${fallos.length}`)
  fallos.forEach((f) => console.log(' -', f))
  process.exitCode = fallos.length ? 1 : 0
} finally { servidor?.kill() }
