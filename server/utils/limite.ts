// Límite por dirección en memoria: basta para un solo servidor. Con varias instancias se necesita un almacén común.
const usos = new Map<string, number[]>()
export function superaLimite(clave: string, max = 5, ventana = 15 * 60_000) {
  const ahora = Date.now()
  if (usos.size > 5000) for (const [k, v] of usos) if (v.every((t) => ahora - t > ventana)) usos.delete(k)
  const recientes = (usos.get(clave) ?? []).filter((t) => ahora - t < ventana)
  recientes.push(ahora)
  usos.set(clave, recientes)
  return recientes.length > max
}
