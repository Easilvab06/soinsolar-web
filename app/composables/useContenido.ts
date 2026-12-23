export type Idioma = 'es' | 'en'
export const useIdioma = () => { const { locale } = useI18n(); return computed(() => (locale.value === 'en' ? 'en' : 'es') as Idioma) }

export const SITIO = 'https://soinsolar.com'
/** Datos estructurados para buscadores. */
export const useDatos = (datos: Record<string, unknown>) => useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...datos }).replaceAll('<', '\\u003c') }] })

/**
 * Título, descripción, imagen social, canonical e idiomas de la página en un solo lugar.
 * `otra`: dirección en el otro idioma; null si no existe; sin definir, se deduce de la ruta.
 */
export function usePagina(o: { titulo: string; descripcion?: string; imagen?: string; tipo?: 'website' | 'article'; otra?: string | null }) {
  const idioma = useIdioma().value
  const ruta = useRoute()
  const cambiar = useSwitchLocalePath()
  const imagen = useImage()(o.imagen ?? '/media/proyectos/don-pollo/dji-20260724134429-0053-v.jpg', { width: 1200, height: 630, fit: 'cover', format: 'jpeg', quality: 75 })
  const titulo = /soinsolar/i.test(o.titulo) ? o.titulo : `${o.titulo} | Soinsolar`
  const abs = (r: string) => SITIO + (r.replace(/\/+$/, '') || (r ? '/' : ''))
  const esta = abs(ruta.path)
  const otra = o.otra === undefined ? cambiar(idioma === 'es' ? 'en' : 'es') : o.otra
  const [es, en] = idioma === 'es' ? [esta, otra && abs(otra)] : [otra && abs(otra), esta]
  useSeoMeta({
    title: titulo, description: o.descripcion, ogTitle: titulo, ogDescription: o.descripcion, ogUrl: esta, ogType: o.tipo ?? 'website', ogSiteName: 'Soinsolar',
    ogImage: useRuntimeConfig().public.origen + imagen, ogImageWidth: 1200, ogImageHeight: 630, ogLocale: idioma === 'es' ? 'es_CO' : 'en_US', twitterCard: 'summary_large_image',
  })
  useHead({ link: [
    { rel: 'canonical', href: esta },
    ...(es && en ? [['es', es], ['en', en], ['x-default', es]].map(([hreflang, href]) => ({ rel: 'alternate' as const, hreflang, href })) : []),
  ] })
}

const CAMPOS_FICHA = ['titulo', 'slug', 'url', 'traduccion', 'orden', 'categorias', 'departamento', 'ciudad', 'lugar', 'kwp', 'paneles', 'panel_w', 'imagen', 'galeria'] as const
export async function listarProyectos(idioma: Idioma) {
  const l = await queryCollection(`proyectos_${idioma}`).select(...CAMPOS_FICHA).all()
  return l.map(({ galeria, ...p }) => ({ ...p, imagen: p.imagen ?? galeria?.[0] })).sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999))
}
export type FichaProyecto = Awaited<ReturnType<typeof listarProyectos>>[number]
