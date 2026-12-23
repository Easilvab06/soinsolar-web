/** Dirección de un archivo de public/, también cuando el sitio vive dentro de una carpeta (GitHub Pages). */
export function usePublico() {
  const base = useRuntimeConfig().app.baseURL
  return (ruta: string) => (ruta.startsWith('/') ? base + ruta.slice(1) : ruta)
}
