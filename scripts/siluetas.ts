/**
 * Silueta del fondo de cada retrato del equipo, para colorear solo el fondo al pasar el mouse.
 * Uso: npm run siluetas  (después de agregar o cambiar una foto del equipo)
 * Requiere fotos con fondo claro y liso. La foto original no se modifica.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const CARPETA = 'public/media/paginas/equipo-de-trabajo'
const DESTINO = 'public/media/siluetas'
const W = 720; const H = 800 // la misma proporción y recorte con que se muestra (360 × 400)
if (!existsSync(DESTINO)) (await import('node:fs')).mkdirSync(DESTINO, { recursive: true })

for (const f of readdirSync(CARPETA).filter((x) => /\.(jpe?g|png|webp)$/i.test(x))) {
  const px = await sharp(join(CARPETA, f)).rotate().flatten({ background: '#e4e4e4' }).resize(W, H, { fit: 'cover' }).removeAlpha().raw().toBuffer()
  // Fondo: claro y sin color. Se avanza desde los bordes, así nada claro dentro de la persona se confunde.
  const claro = (i: number) => {
    const r = px[i * 3]!, g = px[i * 3 + 1]!, b = px[i * 3 + 2]!
    return Math.max(r, g, b) - Math.min(r, g, b) < 17 && Math.min(r, g, b) > 150
  }
  const fondo = new Uint8Array(W * H); const cola: number[] = []
  const entra = (i: number) => { if (!fondo[i] && claro(i)) { fondo[i] = 1; cola.push(i) } }
  for (let x = 0; x < W; x++) entra(x)
  for (let y = 0; y < H; y++) { entra(y * W); entra(y * W + W - 1) }
  while (cola.length) {
    const i = cola.pop()!; const x = i % W
    if (x > 0) entra(i - 1); if (x < W - 1) entra(i + 1); if (i >= W) entra(i - W); if (i < W * (H - 1)) entra(i + W)
  }
  // Huecos cerrados (entre el brazo y el cuerpo): solo si son grandes y del mismo gris.
  const visto = new Uint8Array(W * H)
  for (let s = 0; s < W * H; s++) {
    if (fondo[s] || visto[s] || !claro(s)) continue
    const isla = [s]; visto[s] = 1
    for (let k = 0; k < isla.length; k++) { const i = isla[k]!; for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < W * H && !fondo[j] && !visto[j] && claro(j)) { visto[j] = 1; isla.push(j) } }
    if (isla.length > 1500) console.log(`  ${f}: hueco de ${isla.length} px en ${s % W},${Math.floor(s / W)} (no se colorea)`)
  }
  const alfa = await sharp(Buffer.from(fondo.map((v) => v * 255)), { raw: { width: W, height: H, channels: 1 } }).median(3).blur(1.6).linear(2.4, -60).toColourspace('b-w').raw().toBuffer()
  await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).joinChannel(alfa, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 60, alphaQuality: 80 }).toFile(join(DESTINO, `${parse(f).name}.webp`))
  console.log(f, `${Math.round(fondo.reduce((a, b) => a + b, 0) / (W * H) * 100)} % fondo`)
}
