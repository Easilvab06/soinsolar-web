<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: '/noticias', en: '/blog' } } })
const { t } = useI18n()
const idioma = useIdioma()
usePagina({ titulo: t('nav.noticias'), descripcion: t('seo.noticiasD') })
const { data } = await useAsyncData(`noticias-${idioma.value}`, async () => (await queryCollection(`noticias_${idioma.value}`).select('titulo', 'url', 'imagen', 'orden', 'seo_descripcion').all()).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99)))
</script>

<template>
  <div>
    <CabeceraPagina :titulo="t('noticias.titulo')" foto="/media/proyectos/fesc/dji-0671.jpg" :hora="15" />
    <ul class="marco">
      <li v-for="(n, i) in data" :key="n.url">
        <NuxtLink :to="n.url">
          <NuxtImg v-if="n.imagen" format="webp" :src="n.imagen" alt="" width="800" height="500" fit="cover" sizes="xs:420px sm:640px lg:800px" :loading="i ? 'lazy' : 'eager'" />
          <div><h2>{{ n.titulo }}</h2><p v-if="n.seo_descripcion">{{ n.seo_descripcion }}</p></div>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
ul { padding-block: clamp(2.5rem, 5vw, 4.5rem) clamp(4.5rem, 9vw, 8rem); display: grid; gap: 3rem 1.5rem; }
img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--color-bruma); border-radius: 1.25rem; }
h2 { margin-top: 1.1rem; font-size: 1.375rem; line-height: 1.2; }
a:hover h2 { text-decoration: underline; text-decoration-color: var(--color-sol); text-decoration-thickness: 3px; text-underline-offset: 0.2em; }
p { margin-top: 0.6rem; }
@media (min-width: 48rem) {
  ul { grid-template-columns: 1fr 1fr; }
  li:first-child { grid-column: 1 / -1; }
  li:first-child a { display: grid; grid-template-columns: 1.35fr 1fr; align-items: stretch; border-radius: 1.75rem; overflow: hidden; background: var(--color-sol); }
  li:first-child img { height: 100%; border-radius: 0; }
  li:first-child a > div { align-self: end; padding: clamp(1.5rem, 3.5vw, 3.25rem); }
  li:first-child h2 { margin-top: 0; font-size: clamp(1.6rem, 2.9vw, 2.75rem); line-height: 1.08; letter-spacing: -0.035em; }
  li:first-child p { font-size: 1.125rem; }
}
@media (min-width: 64rem) { ul { grid-template-columns: repeat(6, 1fr); } li { grid-column: span 2; } li:nth-child(2), li:nth-child(3) { grid-column: span 3; } li:nth-child(2) h2, li:nth-child(3) h2 { font-size: 1.75rem; } }
</style>
