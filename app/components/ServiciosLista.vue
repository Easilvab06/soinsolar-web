<script setup lang="ts">
defineProps<{ mosaico?: boolean }>()
const idioma = useIdioma()
const { t } = useI18n()
const ORDEN = idioma.value === 'en' ? ['renewable-energy', 'electric-mobility', 'electrical-installations', 'maintenance', 'energy-efficiency', 'technical-visits', 'design-audit-and-engineering', 'equipment-supplies', 'renewable-inventions'] : ['energias-renovables', 'movilidad-electrica', 'instalaciones-electricas', 'mantenimiento', 'eficiencia-energetica', 'visitas-tecnicas', 'diseno-interventoria-e-ingenieria', 'suministros-de-equipos', 'invenciones-renovables']
const { data } = await useAsyncData(`servicios-portada-${idioma.value}`, () => queryCollection(`servicios_${idioma.value}`).select('titulo', 'slug', 'url', 'resumen', 'imagen', 'galeria').where('slug', 'IN', ORDEN).all())
const servicios = computed(() => (data.value ?? []).slice().sort((a, b) => ORDEN.indexOf(a.slug) - ORDEN.indexOf(b.slug)).map((s) => ({ ...s, resumen: s.resumen?.replace(/\.$/, ''), foto: s.imagen ?? s.galeria?.[0] })))
const activo = ref(0)
const seccion = useTemplateRef('seccion')
const fija = ref(false)
function alBajar() {
  const s = seccion.value
  if (!s || !fija.value) return
  const recorrido = s.offsetHeight - innerHeight
  const p = -s.getBoundingClientRect().top / recorrido
  if (p >= 0 && p <= 1) activo.value = Math.min(servicios.value.length - 1, Math.floor(p * servicios.value.length))
}
const consulta = () => { fija.value = matchMedia('(min-width: 64rem) and (min-height: 43rem) and (prefers-reduced-motion: no-preference)').matches }
onMounted(() => { if (!seccion.value) return; consulta(); addEventListener('resize', consulta); addEventListener('scroll', alBajar, { passive: true }) })
onBeforeUnmount(() => { removeEventListener('resize', consulta); removeEventListener('scroll', alBajar) })
</script>

<template>
  <ul v-if="mosaico" class="marco mosaico">
    <li v-for="(s, i) in servicios" :key="s.slug">
      <NuxtLink :to="s.url">
        <NuxtImg v-if="s.foto" format="webp" :src="s.foto" alt="" width="1100" height="800" fit="cover" sizes="xs:420px sm:640px lg:820px" :loading="i > 1 ? 'lazy' : 'eager'" />
        <h2>{{ s.titulo }}</h2><p v-if="s.resumen">{{ s.resumen }}</p>
      </NuxtLink>
    </li>
  </ul>
  <section v-else id="servicios" ref="seccion" class="recorrido" aria-labelledby="t-servicios">
    <div class="inmersivo sobre-oscuro">
    <div class="fondos" aria-hidden="true">
      <template v-for="(s, i) in servicios" :key="s.slug"><NuxtImg v-if="s.foto" format="webp" :class="{ visible: i === activo }" :src="s.foto" alt="" width="1600" height="1000" fit="cover" sizes="lg:1440px" loading="lazy" /></template>
    </div>
    <div class="marco">
      <h2 id="t-servicios" class="titulo">{{ t('servicios.titulo') }}</h2>
      <ul>
        <li v-for="(s, i) in servicios" :key="s.slug">
          <NuxtLink :to="s.url" :class="{ activo: i === activo }" @mouseenter="activo = i" @focus="activo = i">
            <NuxtImg v-if="s.foto" class="mini" format="webp" :src="s.foto" alt="" width="640" height="800" fit="cover" sizes="xs:420px sm:480px" loading="lazy" />
            <span class="nombre">{{ s.titulo }}</span><span v-if="s.resumen" class="resumen">{{ s.resumen }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
    </div>
  </section>
</template>

<style scoped>
.inmersivo { position: relative; isolation: isolate; background: var(--color-noche-hondo); color: #fff; padding-block: clamp(4.5rem, 8vw, 7rem); overflow: hidden; }
.fondos { display: none; }
.titulo { font-size: clamp(2.2rem, 1.2rem + 3.6vw, 4.4rem); letter-spacing: -0.04em; }
/* En el celular, los servicios se recorren con el dedo. */
.inmersivo ul { display: flex; gap: 1rem; margin: 2rem -1.25rem 0; padding: 0.5rem 1.25rem; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 1.25rem; scrollbar-width: thin; scrollbar-color: var(--color-sol) transparent; }
.inmersivo li { flex: 0 0 min(74vw, 20rem); scroll-snap-align: start; }
.inmersivo a { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: flex-end; height: 24rem; padding: 1.5rem; border-radius: 1.25rem; overflow: hidden; }
.mini { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.inmersivo a::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.96) 12%, rgb(21 30 57 / 0.7) 42%, transparent 75%); }
.nombre { font-size: 1.6rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.12; }
.resumen { margin-top: 0.4rem; }
.mosaico { display: grid; gap: 1rem; padding-block: clamp(2rem, 4vw, 3.5rem) clamp(4.5rem, 9vw, 8rem); }
.mosaico a { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; min-height: 19rem; padding: clamp(1.4rem, 2.5vw, 2.4rem); border-radius: 1.5rem; overflow: hidden; color: #fff; }
.mosaico img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: scale 0.7s cubic-bezier(.2,.7,.2,1); }
.mosaico a::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.95) 8%, rgb(21 30 57 / 0.7) 38%, rgb(21 30 57 / 0.05) 80%); }
.mosaico a:hover img, .mosaico a:focus-visible img { scale: 1.05; }
.mosaico h2 { font-size: clamp(1.6rem, 2.6vw, 2.3rem); letter-spacing: -0.03em; }
.mosaico p { margin-top: 0.4rem; font-size: 1.0625rem; max-width: 28rem; }
.mosaico li:first-child h2 { font-size: clamp(2.2rem, 4.6vw, 4rem); }
@media (min-width: 64rem) {
  .inmersivo { min-height: 100svh; display: grid; align-items: center; }
  .fondos { display: block; }
  .fondos, .fondos img { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
  .fondos img { object-fit: cover; opacity: 0; transition: opacity 0.45s; }
  .fondos img.visible { opacity: 1; }
  .fondos::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(21 30 57 / 0.96) 28%, rgb(21 30 57 / 0.8) 50%, rgb(21 30 57 / 0.1) 82%); }
  .mini, .inmersivo a::before { display: none; }
  .inmersivo ul { display: grid; margin: 2.25rem 0 0; padding: 0; overflow: visible; max-width: 38rem; }
  .inmersivo a { height: auto; padding: 0.42rem 0; border-radius: 0; overflow: visible; }
  .nombre { font-size: clamp(1.5rem, 2.1vw, 2rem); font-weight: 500; color: #c6d3ea; transition: color 0.2s, translate 0.25s; }
  .resumen { display: grid; margin: 0; height: 0; opacity: 0; transition: height 0.25s, opacity 0.25s; }
  .activo .nombre { color: var(--color-sol-claro); font-weight: 600; translate: 1.25rem; }
  .activo .resumen { height: 1.8rem; opacity: 1; translate: 1.25rem; }
  .mosaico { grid-template-columns: repeat(12, 1fr); grid-auto-rows: 17.5rem; }
  .mosaico a { min-height: 0; }
  .mosaico li { grid-column: span 4; }
  .mosaico li:nth-child(1) { grid-column: span 7; grid-row: span 2; }
  .mosaico li:nth-child(2), .mosaico li:nth-child(3) { grid-column: span 5; }
  .mosaico li:nth-child(7) { grid-column: span 5; } .mosaico li:nth-child(8) { grid-column: span 3; }
}
@media (min-width: 64rem) and (min-height: 43rem) and (prefers-reduced-motion: no-preference) {
  .recorrido { height: 330svh; }
  .inmersivo { position: sticky; top: 0; height: 100svh; padding-block: calc(5.2rem + 1svh) 1.5svh; }
  /* La letra no cambia: en pantallas bajas solo se cierran los espacios, para que quepan los nueve servicios. */
  .inmersivo .titulo { font-size: min(clamp(2.2rem, 1.2rem + 3.6vw, 4.4rem), 8svh); }
  .inmersivo ul { margin-top: clamp(0.75rem, 10svh - 3.5rem, 2.25rem); gap: clamp(0.4rem, 3.2svh - 0.85rem, 1rem); }
  .inmersivo a { padding-block: clamp(0.2rem, 1.6svh - 0.47rem, 0.42rem); }
  .fondos img { scale: 1.08; transition: opacity 0.6s, scale 1.6s cubic-bezier(0.22, 1, 0.36, 1); } .fondos img.visible { scale: 1; }
}
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  @media (max-width: 63.99rem) { .inmersivo li { animation: centro linear both; animation-timeline: view(inline); } }
} }
</style>
