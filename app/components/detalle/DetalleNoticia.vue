<script setup lang="ts">
const { doc } = defineProps<{ doc: any }>()
const { t, locale } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
const { data: otras } = await useAsyncData(`otras-${doc.url}`, async () => (await queryCollection(`noticias_${idioma.value}`).select('titulo', 'url', 'orden').all()).filter((n) => n.url !== doc.url).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99)).slice(0, 4))
const fecha = computed(() => doc.fecha && new Date(`${doc.fecha}T12:00:00`).toLocaleDateString(locale.value === 'en' ? 'en-US' : 'es-CO', { dateStyle: 'long' }))
// Si la imagen principal ya está en el texto, no se repite.
const conPortada = computed(() => doc.imagen && !JSON.stringify(doc.body).includes(doc.imagen))
// Sin fecha de publicación no se declara ninguna: el sitio anterior no la mostraba.
useDatos({ '@type': 'Article', headline: doc.titulo, description: doc.seo_descripcion, datePublished: doc.fecha || undefined, image: doc.imagen ? SITIO + doc.imagen : undefined, mainEntityOfPage: SITIO + doc.url, inLanguage: idioma.value, author: { '@id': `${SITIO}/#organizacion` }, publisher: { '@id': `${SITIO}/#organizacion` } })
</script>

<template>
  <article>
    <CabeceraPagina :titulo="doc.titulo" :hora="15" :migas="[{ texto: t('nav.noticias'), a: localePath('noticias') }]"><time v-if="fecha" :datetime="doc.fecha">{{ fecha }}</time></CabeceraPagina>
    <div class="marco cuerpo">
      <div>
        <NuxtImg v-if="conPortada" format="webp" :src="doc.imagen" alt="" sizes="xs:420px sm:720px lg:900px" class="portada-n" fetchpriority="high" />
        <ContentRenderer :value="doc" class="prosa" />
        <GaleriaFotos v-if="doc.galeria?.length" class="gal" :fotos="doc.galeria" :titulo="doc.titulo" />
      </div>
      <aside v-if="otras?.length"><h2>{{ t('noticias.otras') }}</h2><ul><li v-for="n in otras" :key="n.url"><NuxtLink :to="n.url">{{ n.titulo }}</NuxtLink></li></ul></aside>
    </div>
  </article>
</template>

<style scoped>
.cuerpo { display: grid; gap: 4rem 7%; padding-block: 2.5rem clamp(4.5rem, 9vw, 7rem); }
.cuerpo > * { min-width: 0; }
.portada-n { width: 100%; height: auto; margin-bottom: 2.5rem; border-radius: 1.5rem; }
.prosa { font-size: 1.125rem; }
.prosa :deep(img) { border-radius: 1rem; }
aside { align-self: start; padding: 1.75rem; border-radius: 1.5rem; background: var(--color-bruma); }
aside li:last-child { border: 0; }
.gal { margin-top: 2.5rem; }
aside h2 { font-size: 1.5rem; }
aside li { padding: 0.9rem 0; border-bottom: 1px solid rgb(31 43 78 / 0.18); font-weight: 500; }
aside a:hover { text-decoration: underline; text-underline-offset: 0.25em; }
@media (min-width: 64rem) { .cuerpo { grid-template-columns: 1fr 22rem; } aside { position: sticky; top: 6.5rem; } }
</style>
