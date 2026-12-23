<script setup lang="ts">
// Fichas de proyectos, noticias, servicios y páginas, cada una en su dirección original.
const { t } = useI18n()
const idioma = useIdioma()
const ruta = useRoute()
const url = decodeURI(ruta.path).replace(/\/+$/, '') || '/'

const categoria = CATEGORIAS.find((c) => c[idioma.value] === url)
const { data } = await useAsyncData(`pagina-${url}`, async () => {
  if (categoria) return null
  const l = idioma.value; const o = l === 'es' ? 'en' : 'es'
  for (const tipo of ['proyectos', 'servicios', 'noticias', 'paginas'] as const) {
    const doc = await queryCollection(`${tipo}_${l}`).where('url', '=', url).first()
    if (!doc) continue
    const par = doc.traduccion ? await queryCollection(`${tipo}_${o}`).select('url').where('slug', '=', doc.traduccion).first() : null
    return { tipo, doc: doc as any, otra: par?.url }
  }
  return null
})
if (!categoria && !data.value) throw createError({ statusCode: 404, message: 'Página no encontrada', fatal: true })

// El botón de idioma y hreflang apuntan a la ficha equivalente; si no existe, a la portada del otro idioma.
const fijar = useSetI18nParams(false as any)
const partes = (u?: string) => (u ? u.replace(/^\/(en\/)?/, '').split('/') : undefined)
const mias = partes(url)!
const otras = partes(categoria ? categoria[idioma.value === 'es' ? 'en' : 'es'] : data.value?.otra)
fijar(idioma.value === 'es' ? { es: { ruta: mias }, en: { ruta: otras ?? [] } } : { en: { ruta: mias }, es: { ruta: otras ?? [] } })

const doc = data.value?.doc
const titulo = categoria ? t(`categorias.${categoria.id}`) : doc.titulo
const otraUrl = categoria ? categoria[idioma.value === 'es' ? 'en' : 'es'] : data.value?.otra ?? null
usePagina({ otra: otraUrl, titulo: doc?.seo_titulo ?? titulo, descripcion: doc ? doc.seo_descripcion ?? doc.resumen : t('seo.proyectosD'), imagen: doc?.imagen ?? doc?.galeria?.[0], tipo: data.value?.tipo === 'noticias' ? 'article' : 'website' })
const esTrabaja = /trabaja-con-nosotros|work-with-us/.test(url)
</script>

<template>
  <div>
    <template v-if="categoria"><CabeceraPagina :titulo="titulo" foto="/media/proyectos/cars-cucuta/005.jpg" :hora="12" :migas="[{ texto: t('nav.proyectos'), a: idioma === 'es' ? '/proyectos' : '/en/projects' }]" /><ListadoProyectos :categoria="categoria.id" /></template>
    <DetalleProyecto v-else-if="data!.tipo === 'proyectos'" :doc="doc" />
    <DetalleServicio v-else-if="data!.tipo === 'servicios'" :doc="doc" />
    <DetalleNoticia v-else-if="data!.tipo === 'noticias'" :doc="doc" />
    <template v-else>
      <CabeceraPagina :titulo="doc.titulo" :hora="esTrabaja ? 7.5 : 9" :foto="esTrabaja ? '/media/proyectos/piedras-tolima/dji-0740.jpg' : undefined" />
      <div class="marco texto">
        <div v-if="esTrabaja" class="prosa"><p>{{ t('trabaja.texto') }}</p><p><a class="boton" :href="whatsapp(t('trabaja.mensaje'))" target="_blank" rel="noopener">{{ t('trabaja.boton') }}</a></p></div>
        <ContentRenderer v-else :value="doc" class="prosa" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.texto { padding-block: clamp(2.5rem, 5vw, 4rem) clamp(4.5rem, 9vw, 7rem); }
.texto a.boton { color: var(--color-noche); text-decoration: none; font-weight: 600; }
</style>
