<script setup lang="ts">
const props = withDefaults(defineProps<{ titulo: string; bajada?: string; migas?: { texto: string; a: string }[]; foto?: string; hora?: number; ficha?: boolean }>(), { hora: 9 })
const { t } = useI18n()
const localePath = useLocalePath()
if (props.migas?.length) {
  const pasos = [{ texto: t('nav.inicio'), a: localePath('/') }, ...props.migas, { texto: props.titulo, a: '' }]
  useDatos({ '@type': 'BreadcrumbList', itemListElement: pasos.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.texto, item: m.a ? SITIO + m.a : undefined })) })
}

// Cada página ocurre a una hora del día: cambia la luz y la posición del sol en la curva.
// Al bajar pasan las horas: el sol recorre la curva.
const avance = ref(0)
const raiz = useTemplateRef('raiz')
const momento = computed(() => Math.min(PUESTA - 0.6, props.hora + avance.value * 4))
let cuadro = 0
function alBajar() {
  cuadro ||= requestAnimationFrame(() => { cuadro = 0; const alto = raiz.value?.offsetHeight || 1; if (scrollY <= alto || avance.value < 1) avance.value = Math.min(1, scrollY / alto) })
}
onMounted(() => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', alBajar, { passive: true }) })
onBeforeUnmount(() => { removeEventListener('scroll', alBajar); cancelAnimationFrame(cuadro) })
const x = computed(() => ((momento.value - SALIDA) / (PUESTA - SALIDA)) * 100)
const y = computed(() => (1 - potencia(momento.value)) * 100)
const curva = trazoCurva()
const luz = computed(() => (props.hora < 8 || props.hora > 16 ? 'baja' : 'alta'))
</script>

<template>
  <div ref="raiz" class="cab sobre-oscuro" :class="[luz, { 'con-foto': foto }]" :style="{ '--x': `${x}%`, '--y': `${y}%` }">
    <NuxtPicture v-if="foto" format="avif" legacy-format="webp" :src="foto" alt="" width="1920" height="1080" fit="cover" sizes="xs:580px sm:1024px lg:1440px xxl:1920px" quality="40" :preload="{ fetchPriority: 'high' }" loading="eager" :img-attrs="{ class: 'fondo', fetchpriority: 'high', style: ficha ? 'view-transition-name: foto-ficha' : undefined }" />
    <div class="velo" />
    <div class="dia" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path :d="curva" /></svg>
      <span class="astro" />
    </div>
    <div class="marco">
      <nav :aria-label="t('nav.migas')"><ol>
        <li><NuxtLink :to="localePath('/')">{{ t('nav.inicio') }}</NuxtLink></li>
        <li v-for="m in migas" :key="m.a"><NuxtLink :to="m.a">{{ m.texto }}</NuxtLink></li>
      </ol></nav>
      <h1 :class="{ largo: titulo.length > 34 }">{{ titulo }}</h1>
      <p v-if="bajada">{{ bajada }}</p>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.cab { position: relative; isolation: isolate; overflow: hidden; display: grid; align-items: end; color: #fff; padding: 8.5rem 0 clamp(2.5rem, 5vw, 4rem); background: linear-gradient(160deg, var(--color-noche-hondo), #24407a 70%, var(--color-cielo)); }
.con-foto { min-height: clamp(31rem, 78svh, 46rem); padding-bottom: clamp(3rem, 6vw, 5rem); }
picture { display: contents; }
:deep(.fondo) { position: absolute; z-index: -3; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.velo { position: absolute; z-index: -2; inset: 0; background: radial-gradient(38rem 26rem at 78% 22%, rgb(255 216 74 / 0.18), transparent 70%); }
.con-foto .velo { background:
  linear-gradient(to top, rgb(21 30 57 / 0.94), rgb(21 30 57 / 0.72) 38%, rgb(21 30 57 / 0.12) 72%),
  linear-gradient(to bottom, rgb(21 30 57 / 0.78), transparent 9rem),
  linear-gradient(to right, rgb(21 30 57 / 0.5), transparent 62%); }
/* Al amanecer y al atardecer la foto se tiñe de naranja y violeta. */
.baja.con-foto .velo { background:
  linear-gradient(to top, rgb(21 30 57 / 0.92), rgb(25 34 66 / 0.45) 36%, rgb(25 34 66 / 0.05) 66%, rgb(25 34 66 / 0.5)),
  linear-gradient(to bottom, rgb(21 30 57 / 0.6), transparent 9rem),
  linear-gradient(to right, rgb(21 30 57 / 0.62), transparent 58%); }
.baja:not(.con-foto) { background: linear-gradient(160deg, var(--color-noche-hondo), #3b3468 60%, #b7613f 130%); }
.dia { position: absolute; z-index: -1; right: 5%; top: 8.5rem; width: min(52%, 48rem); height: min(38%, 15rem); }
.dia svg { width: 100%; height: 100%; overflow: visible; }
.dia path { fill: none; stroke: rgb(255 255 255 / 0.55); stroke-width: 1.5; stroke-dasharray: 2 7; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.astro { position: absolute; left: var(--x); top: var(--y); width: 4rem; height: 4rem; margin: -2rem; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff3c0, var(--color-sol-claro) 45%, var(--color-sol)); box-shadow: 0 0 0 0.6rem rgb(255 216 74 / 0.22), 0 0 5rem 1.5rem rgb(255 200 70 / 0.5); }
.baja .astro { background: radial-gradient(circle at 40% 35%, #ffe2a8, #ffb457 50%, #f0803c); box-shadow: 0 0 0 0.6rem rgb(255 170 90 / 0.25), 0 0 6rem 2rem rgb(255 140 60 / 0.6); }
.baja .dia { top: 5.5rem; height: min(25%, 11rem); }
ol { display: flex; flex-wrap: wrap; font-size: 0.9375rem; font-weight: 450; }
li:not(:last-child)::after { content: '/'; margin-inline: 0.6rem; opacity: 0.7; }
a:hover { text-decoration: underline; text-underline-offset: 0.3em; }
h1 { margin-top: 0.9rem; max-width: 16ch; font-size: clamp(2.6rem, 1.2rem + 5.2vw, 5.6rem); line-height: 1; letter-spacing: -0.04em; }
h1.largo { max-width: 24ch; font-size: clamp(2.1rem, 1.3rem + 2.8vw, 3.9rem); line-height: 1.05; letter-spacing: -0.03em; }
p { margin-top: 1.25rem; max-width: 40rem; font-size: clamp(1.125rem, 1rem + 0.5vw, 1.375rem); line-height: 1.5; }
@media (max-width: 47.99rem) { .con-foto { padding-bottom: 4.5rem; } .dia { left: 12%; right: 8%; width: auto; top: 6.5rem; height: 6.5rem; } .astro { width: 3rem; height: 3rem; margin: -1.5rem; } .cab:not(.con-foto) .dia { opacity: 0.45; } .cab:not(.con-foto) .astro { display: none; } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .cab { view-timeline: --cabecera; }
  :deep(.fondo) { animation: profundidad linear both; animation-timeline: --cabecera; animation-range: exit 0% exit 100%; }
  h1, .marco > p { animation: titulo-sube linear both; animation-timeline: --cabecera; animation-range: exit 25% exit 85%; }
} }
</style>
