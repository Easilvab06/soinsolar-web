<script setup lang="ts">
const { doc } = defineProps<{ doc: any }>()
const { t } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
const { data } = await useAsyncData(`servicio-${doc.url}`, () => queryCollection(`servicios_${idioma.value}`).select('titulo', 'slug', 'url', 'padre', 'imagen', 'seo_descripcion', 'traduccion').all())
const propio = computed(() => doc.url.replace(/^\/(en\/)?/, ''))
// Solar, térmicos, eólicos e iluminación tienen su dirección en /servicios, pero son parte de energías renovables.
const raiz = (p?: string) => { const r = p?.replace(/^en\//, '').split('/')[0]; return r === 'servicios' ? 'energias-renovables' : r === 'services' ? 'renewable-energy' : r }
const padre = computed(() => (doc.padre ? data.value?.find((s) => !s.padre && raiz(s.url.slice(1)) === raiz(doc.padre)) : undefined))
// Primero los que tienen un panel para explorar.
const conPanel = (s: { slug: string; traduccion?: string }) => ((idioma.value === 'es' ? s.slug : s.traduccion ?? '') in PANELES_SERVICIO ? 0 : 1)
const hijos = computed(() => (data.value ?? []).filter((s) => s.padre && s.url !== doc.url && raiz(s.padre) === (doc.padre ? raiz(doc.padre) : propio.value)).sort((a, b) => conPanel(a) - conPanel(b)))
// La página de mantenimiento presenta el robot de limpieza.
const conRobot = ['mantenimiento', 'maintenance'].includes(doc.slug)
// Movilidad eléctrica tiene sus propios paneles interactivos.
const conCargadores = ['movilidad-electrica', 'electric-mobility'].includes(doc.slug)
const paneles = PANELES_SERVICIO[idioma.value === 'es' ? doc.slug : doc.traduccion] ?? []
const principal = !doc.padre && !conRobot && paneles.length > 0
useDatos({ '@type': 'Service', name: doc.titulo, description: doc.seo_descripcion ?? doc.resumen, url: SITIO + doc.url, image: doc.imagen ? SITIO + doc.imagen : undefined, areaServed: { '@type': 'Country', name: 'Colombia' }, provider: { '@id': `${SITIO}/#organizacion` } })
</script>

<template>
  <article>
    <CabeceraPagina :titulo="doc.titulo" :foto="doc.imagen ?? doc.galeria?.[0]" :hora="9.5" :bajada="doc.guia?.frase ?? doc.resumen" :migas="[{ texto: t('nav.servicios'), a: localePath('servicios') }, ...(padre ? [{ texto: padre.titulo, a: padre.url }] : [])]"><a href="#cotizar" class="boton">{{ t('cta.cotizar') }}</a></CabeceraPagina>
    <GuiaServicio v-if="doc.guia && !doc.padre" :guia="doc.guia" />
    <MovilidadElectrica v-if="conCargadores" />
    <template v-if="principal"><component :is="c" v-for="([c, p], i) in paneles" :key="i" v-bind="p" /></template>
    <div v-if="principal" class="marco cuerpo">
      <ContentRenderer :value="doc" class="prosa ficha-servicio" />
      <SubServicios v-if="hijos.length" :titulo="t('servicios.incluye')" :servicios="hijos" />
    </div>
    <div v-else class="marco cuerpo">
      <div class="dos">
        <ContentRenderer :value="doc" class="prosa" />
        <aside class="llamado"><p>{{ t('cotizador.bajada') }}</p><a href="#cotizar" class="boton">{{ t('cta.cotizar') }}</a></aside>
      </div>
      <GuiaServicio v-if="doc.guia && doc.padre" :guia="doc.guia" dentro />
      <RobotLimpieza v-if="conRobot" />
      <section v-if="doc.galeria?.length"><h2 v-if="conRobot">{{ t('robot.campo') }}</h2><GaleriaFotos :fotos="doc.galeria" :titulo="doc.titulo" /></section>
      <section v-if="hijos.length && !paneles.length"><h2>{{ t('servicios.incluye') }}</h2><ul><li v-for="h in hijos" :key="h.url"><NuxtLink :to="h.url">
        <NuxtImg v-if="h.imagen" format="webp" :src="h.imagen" alt="" width="480" height="320" fit="cover" sizes="xs:400px sm:480px" loading="lazy" /><span>{{ h.titulo }}</span></NuxtLink></li></ul></section>
      <p v-if="doc.credito" class="credito">{{ t('servicios.fotoPortada') }} <a :href="doc.credito.url" target="_blank" rel="noopener">{{ doc.credito.autor }}</a>, {{ doc.credito.licencia }}</p>
    </div>
    <template v-if="!principal && paneles.length">
      <component :is="c" v-for="([c, p], i) in paneles" :key="i" v-bind="p" />
      <div v-if="hijos.length" class="marco cuerpo"><SubServicios :titulo="t('servicios.incluye')" :servicios="hijos" /></div>
    </template>
    <LazyPlataformaSigogy v-if="conRobot" />
  </article>
</template>

<style scoped>
.cab .boton, .boton { margin-top: 1.75rem; }
.cuerpo { display: grid; gap: clamp(3rem, 6vw, 5.5rem); padding-block: clamp(3rem, 6vw, 5.5rem) clamp(4.5rem, 9vw, 8rem); }
.cuerpo > * { min-width: 0; }
.dos { display: grid; gap: 2.5rem; align-items: start; }
.dos .prosa { font-size: 1.125rem; }
.dos :deep(.prosa > :first-child) { margin-top: 0; }
.dos :deep(.prosa h2) { font-size: clamp(1.6rem, 2.4vw, 2.1rem); }
.llamado { padding: 2rem; border-radius: 1.5rem; background: var(--color-sol); font-size: 1.375rem; font-weight: 500; line-height: 1.35; letter-spacing: -0.015em; }
.llamado .boton { background: var(--color-noche); color: #fff; font-size: 1rem; letter-spacing: 0; } .llamado .boton:hover { background: var(--color-cielo-700); }
/* Texto del servicio en dos columnas: el tema a la izquierda y su explicación a la derecha. */
.ficha-servicio { max-width: none; font-size: 1.125rem; }
.ficha-servicio :deep(> *) { max-width: 46rem; margin-bottom: 0; }
.ficha-servicio :deep(> h2) { margin: 0; font-size: clamp(1.6rem, 2.4vw, 2.1rem); letter-spacing: -0.03em; }
.ficha-servicio :deep(> h2:not(:first-child)) { margin-top: 3rem; }
.credito { font-size: 0.875rem; color: #56627f; } .credito a { text-decoration: underline; text-underline-offset: 0.2em; }
h2 { margin-bottom: 1.75rem; font-size: clamp(1.9rem, 3vw, 2.75rem); letter-spacing: -0.035em; }
ul { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); }
li a { position: relative; isolation: isolate; display: flex; align-items: flex-end; aspect-ratio: 4 / 3; padding: 1.4rem; border-radius: 1.25rem; overflow: hidden; color: #fff; background: var(--color-noche); }
li img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: scale 0.6s cubic-bezier(.2,.7,.2,1); }
li a::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.94), rgb(21 30 57 / 0.55) 40%, transparent 80%); }
li a:hover img { scale: 1.06; }
li span { font-weight: 600; font-size: 1.3rem; line-height: 1.2; letter-spacing: -0.02em; }
@media (min-width: 64rem) {
  .ficha-servicio { display: grid; grid-template-columns: 5fr 7fr; column-gap: 4rem; }
  .ficha-servicio :deep(> *) { grid-column: 2; } .ficha-servicio :deep(> h2) { grid-column: 1; max-width: 17ch; }
  .ficha-servicio :deep(> h2:not(:first-child)), .ficha-servicio :deep(> h2:not(:first-child) + *) { margin-top: 3.5rem; } .ficha-servicio :deep(> h2:first-child + *) { margin-top: 0; }
}
@media (min-width: 64rem) { .dos { grid-template-columns: 1fr 24rem; gap: 8%; } .llamado { position: sticky; top: 6.5rem; } }
</style>
