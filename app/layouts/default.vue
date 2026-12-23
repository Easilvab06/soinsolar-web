<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const idioma = useIdioma()
const ruta = useRoute()
const enContacto = computed(() => /^\/(contacto|en\/contact)\/?$/.test(ruta.path)) // ahí los teléfonos ya están arriba
const abierto = ref(false)
const bajo = ref(false)
const alDesplazar = () => { bajo.value = scrollY > 60 }
onMounted(() => { alDesplazar(); addEventListener('scroll', alDesplazar, { passive: true }) })
onBeforeUnmount(() => removeEventListener('scroll', alDesplazar))
const NAV = ['proyectos', 'servicios', 'nosotros', 'noticias', 'contacto'] as const
const enlaces = computed(() => NAV.map((n) => ({ to: localePath(n), texto: t(`nav.${n}`) })))
const otro = computed(() => (locale.value === 'en' ? 'es' : 'en'))
const pie = computed(() => (idioma.value === 'en'
  ? [['/en/terms-and-conditions', 'terminos'], ['/en/work-with-us', 'trabaja'], ['/en/ims', 'sgi']]
  : [['/terminos-y-condiciones', 'terminos'], ['/trabaja-con-nosotros', 'trabaja'], ['/sgi', 'sgi']]) as [string, string][])
useHead(() => ({ htmlAttrs: { lang: idioma.value === 'en' ? 'en' : 'es-CO' } }))
// Solo datos que ya están publicados en el sitio.
useDatos({
  '@type': 'Organization', '@id': `${SITIO}/#organizacion`, name: 'Soinsolar', url: SITIO, logo: `${SITIO}/media/logos/logo-soinsolar-footer.png`,
  contactPoint: ZONAS.map((z) => ({ '@type': 'ContactPoint', contactType: 'sales', telephone: `+57 ${z.tel}`, areaServed: z.deptos.map((d) => ({ '@type': 'AdministrativeArea', name: d })) })),
})
</script>

<template>
  <div>
    <a href="#contenido" class="saltar">{{ t('nav.saltar') }}</a>
    <header class="cabecera sobre-oscuro" :class="{ solida: bajo }">
      <div class="marco">
        <NuxtLink :to="localePath('/')" class="logo"><img src="/media/logos/logo-soinsolar.svg" :alt="`Soinsolar, ${t('nav.inicio').toLowerCase()}`" width="180" height="45"></NuxtLink>
        <nav :aria-label="t('nav.menu')"><NuxtLink v-for="e in enlaces" :key="e.to" :to="e.to">{{ e.texto }}</NuxtLink></nav>
        <SwitchLocalePathLink class="idioma" :locale="otro" :lang="otro" :hreflang="otro">{{ t('nav.idioma') }}</SwitchLocalePathLink>
        <a class="boton cotizar" href="#cotizar">{{ t('nav.cotizar') }}</a>
        <USlideover v-model:open="abierto" side="right" :title="t('nav.menu')" :ui="{ content: 'max-w-xs' }">
          <button type="button" class="hamburguesa" :aria-label="t('nav.abrir')"><span /><span /></button>
          <template #body>
            <div class="flex flex-col gap-1">
              <NuxtLink v-for="e in enlaces" :key="e.to" :to="e.to" class="py-3 text-xl font-medium" @click="abierto = false">{{ e.texto }}</NuxtLink>
              <SwitchLocalePathLink :locale="otro" :lang="otro" class="py-3 text-xl font-medium" @click="abierto = false">{{ t('nav.idioma') }}</SwitchLocalePathLink>
              <a class="boton mt-4" href="#cotizar" @click="abierto = false">{{ t('cta.cotizar') }}</a>
            </div>
          </template>
        </USlideover>
      </div>
    </header>
    <main id="contenido" tabindex="-1"><slot /></main>
    <BarraApp />
    <footer class="pie sobre-oscuro">
      <div class="alba" aria-hidden="true" />
      <div class="marco">
        <section id="cotizar" class="cierre" aria-labelledby="t-cotizar">
          <div>
            <h2 id="t-cotizar" class="titulo">{{ t('cotizador.titulo') }}</h2>
            <p>{{ t('cotizador.bajada') }}</p>
            <div v-if="!enContacto" class="zonas"><h3>{{ t('zonas.titulo') }}</h3><ListaZonas /></div>
          </div>
          <CotizadorEnergia />
        </section>
        <div class="legal">
          <nav :aria-label="t('pie.nav')">
            <NuxtLink v-for="[to, k] in pie" :key="to" :to="to">{{ t(`pie.${k}`) }}</NuxtLink>
            <a href="https://forms.gle/Cx3uxBqNGCALU45L7" target="_blank" rel="noopener">{{ t('pie.pqrs') }}</a>
            <a href="https://portafolio.soinsolar.com/" target="_blank" rel="noopener">{{ t('pie.portafolio') }}</a>
          </nav>
          <small>© 2026 Soinsolar. {{ t('pie.derechos') }}.</small>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.saltar { position: absolute; z-index: 50; left: 1rem; top: -5rem; padding: 0.75rem 1.25rem; background: #fff; border-radius: 99px; font-weight: 600; }
.saltar:focus { top: 1rem; }
main:focus { outline: none; }
.cabecera { position: fixed; z-index: 30; inset: 0 0 auto; color: #fff; transition: background-color 0.25s; }
.solida { background: rgb(21 30 57 / 0.97); }
.solida .marco { padding-block: 0.55rem; }
/* Una línea de sol avanza con la lectura, donde el navegador lo permite. */
@supports (animation-timeline: scroll()) {
  .cabecera::after { content: ''; position: absolute; inset: auto 0 0; height: 3px; background: var(--color-sol); transform-origin: left; scale: 0 1; animation: avance linear; animation-timeline: scroll(root); }
  @keyframes avance { to { scale: 1 1; } }
}
.cabecera .marco { display: flex; align-items: center; gap: 1.75rem; padding-block: 1.1rem; }
.logo { margin-right: auto; }
.cabecera nav, .cabecera :deep(.idioma), .cotizar { display: none; }
.cabecera nav { gap: 1.75rem; }
.cabecera nav a, .cabecera :deep(.idioma) { font-weight: 500; }
.cabecera nav a:hover, .cabecera nav a[aria-current="page"], .cabecera :deep(.idioma):hover { text-decoration: underline; text-decoration-color: var(--color-sol-claro); text-decoration-thickness: 2px; text-underline-offset: 0.4em; }
.hamburguesa { display: grid; place-content: center; gap: 0.5rem; width: 3rem; height: 3rem; margin-right: -0.6rem; }
.hamburguesa span { width: 1.7rem; height: 2.5px; border-radius: 2px; background: #fff; }
.pie { position: relative; isolation: isolate; background: linear-gradient(#0f1730, var(--color-noche) 75%, #33305e); color: #fff; padding-block: clamp(4.5rem, 9vw, 7rem) 2rem; }
.pie::before { content: ''; position: absolute; z-index: -1; inset: 0 0 45%; background-image:
  radial-gradient(1.5px 1.5px at 12% 18%, #fff, transparent), radial-gradient(1px 1px at 22% 62%, #fff, transparent), radial-gradient(1.5px 1.5px at 34% 28%, #cfe0ff, transparent),
  radial-gradient(1px 1px at 47% 12%, #fff, transparent), radial-gradient(2px 2px at 58% 44%, #ffe9a8, transparent), radial-gradient(1px 1px at 69% 20%, #fff, transparent),
  radial-gradient(1.5px 1.5px at 81% 55%, #fff, transparent), radial-gradient(1px 1px at 92% 26%, #cfe0ff, transparent), radial-gradient(1px 1px at 5% 78%, #fff, transparent);
  background-size: 34rem 26rem; opacity: 0.75; }
.cierre { display: grid; gap: 3rem; scroll-margin-top: 7rem; }
.cierre > div > p { margin-top: 1rem; font-size: 1.125rem; }
.zonas { margin-top: 2.75rem; }
/* En el celular el formulario va antes que los teléfonos. */
@media (max-width: 63.99rem) { .cierre { gap: 2rem; } .cierre > div:first-child { display: contents; } .cierre > div > p { margin-top: -1rem; } .zonas { order: 1; margin-top: 0.75rem; } }
.zonas h3 { margin-bottom: 1rem; font-size: 1.3rem; }
.legal { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem 2.5rem; margin-top: 4rem; padding-top: 1.75rem; border-top: 1px solid rgb(255 255 255 / 0.2); font-size: 0.9375rem; }
.legal nav { display: flex; flex-wrap: wrap; gap: 0.75rem 1.75rem; }
.legal a:hover { text-decoration: underline; text-underline-offset: 0.3em; }
.legal small { margin-left: auto; font-size: 0.875rem; color: #c6d3ea; }
@media (min-width: 68rem) {
  .cabecera nav { display: flex; } .cabecera :deep(.idioma) { display: block; } .cotizar { display: inline-flex; } .hamburguesa { display: none; }
  .cierre { grid-template-columns: 1fr 1.1fr; gap: 7%; }
}
.cierre .titulo { font-size: clamp(2.4rem, 1.2rem + 4.2vw, 5rem); letter-spacing: -0.04em; line-height: 1; }
.pie { overflow: hidden; }
.alba { position: absolute; z-index: -1; inset: auto 0 0; height: 22rem; background: radial-gradient(60% 100% at 50% 100%, rgb(255 150 70 / 0.34), rgb(200 90 90 / 0.16) 45%, transparent 75%); }
@media (max-width: 67.99rem) { .legal { padding-bottom: 1rem; } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .alba { animation: amanecer linear both; animation-timeline: scroll(root); animation-range: calc(100% - 45rem) 100%; }
} }
</style>
