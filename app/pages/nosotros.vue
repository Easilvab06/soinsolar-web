<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: '/nosotros', en: '/history' } } })
const { t } = useI18n()
const idioma = useIdioma()
const publico = usePublico()
const FOTO = '/media/proyectos/piedras-tolima/dji-0740.jpg'
usePagina({ titulo: t('nosotros.titulo'), descripcion: t('seo.nosotrosD'), imagen: FOTO })
const { data } = await useAsyncData(`nosotros-${idioma.value}`, async () => {
  const [n, propio, es] = await Promise.all([
    queryCollection('nosotros').where('stem', '=', `${idioma.value}/nosotros`).first(),
    queryCollection('equipo').where('stem', '=', `${idioma.value}/equipo`).first(),
    queryCollection('equipo').where('stem', '=', 'es/equipo').first(),
  ])
  return { n, equipo: (propio ?? es)?.equipo ?? [] }
})
const VIDEO = publico('/media/videos/presentacion-energia-solar-renovable-fotografico-versatil-blanco.mp4')

// Quien fundó la empresa va primero y en grande.
const esFundador = (p: any) => /fundador|found(er|ing)/i.test(p.cargo ?? '')
// Silueta del fondo gris (npm run siluetas). Si una foto no la tiene, simplemente no se colorea.
const silueta = (foto: string) => ({ '--silueta': `url("${publico(foto.replace(/^.*\/([^/]+)\.\w+$/, '/media/siluetas/$1.webp'))}")` })
const equipo = computed(() => [...(data.value?.equipo ?? [])].sort((a: any, b: any) => +esFundador(b) - +esFundador(a)))
const video = useTemplateRef('video')
const reproduciendo = ref(false)
function reproducir() { reproduciendo.value = true; nextTick(() => { video.value?.play(); video.value?.focus() }) }
const noticia = (slug: string) => (idioma.value === 'en' ? '/en/blog/' : '/noticias/') + slug
const LOGROS = computed(() => [
  { id: 'iso', a: noticia(idioma.value === 'en' ? 'soinsolar-achieves-iso-9001-2015-certification-in-renewable-energy-and-sustainable-mobility' : 'soinsolar-obtiene-la-certificacion-iso-9001-2015-en-energias-renovables-y-movilidad-sostenible') },
  { id: 'bic', a: noticia(idioma.value === 'en' ? 'soinsolar-s-a-s-bic-earns-recognition-from-the-superintendency-of-corporations-for-its-commitment-to-sustainability' : 'soinsolar-s-a-s-bic-recibe-reconocimiento-de-la-superintendencia-de-sociedades-por-su-compromiso-sostenible') },
])
</script>

<template>
  <div v-if="data?.n">
    <CabeceraPagina :titulo="t('nosotros.bajada')" :foto="FOTO" :hora="7.5" :migas="[]"><p class="aqui">{{ t('nosotros.pie') }}</p></CabeceraPagina>

    <section class="marco presentacion">
      <p class="grande"><template v-for="(palabra, i) in data.n.resumen.split(' ')" :key="i"><span :style="{ '--i': i }">{{ palabra }}</span>{{ ' ' }}</template></p>
      <div class="video">
        <video v-if="reproduciendo" ref="video" controls playsinline tabindex="-1" :src="VIDEO" :aria-label="t('nosotros.video')" />
        <button v-else type="button" @click="reproducir">
          <NuxtImg format="webp" src="/media/proyectos/fesc/dji-0671.jpg" alt="" width="1280" height="720" fit="cover" sizes="xs:420px sm:800px lg:1280px" loading="lazy" />
          <span class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>{{ t('nosotros.verVideo') }}</span>
        </button>
      </div>
    </section>

    <section class="rumbo sobre-oscuro">
      <div class="mision">
        <NuxtImg format="webp" src="/media/proyectos/cars-cucuta/005.jpg" alt="" width="1200" height="1200" fit="cover" sizes="xs:420px sm:800px lg:960px" loading="lazy" />
        <div><h2>{{ t('nosotros.mision') }}</h2><p>{{ data.n.mision }}</p></div>
      </div>
      <div class="vision"><div><h2>{{ t('nosotros.vision') }}</h2><p>{{ data.n.vision }}</p></div></div>
    </section>

    <section class="marco valores diferida" aria-labelledby="t-valores">
      <h2 id="t-valores" class="titulo">{{ t('nosotros.valores') }}</h2>
      <dl class="panel"><div v-for="v in data.n.valores" :key="v.nombre"><dt>{{ v.nombre }}</dt><dd>{{ v.texto }}</dd></div></dl>
    </section>

    <MapaProyectos />

    <section v-if="data.equipo.length" class="marco equipo diferida" aria-labelledby="t-equipo">
      <h2 id="t-equipo" class="titulo">{{ t('nosotros.equipo') }}</h2>
      <ul>
        <li v-for="p in equipo" :key="p.nombre" :class="{ fundador: esFundador(p) }"><div class="retrato" :style="p.foto ? silueta(p.foto) : undefined"><NuxtImg v-if="p.foto" format="webp" :src="p.foto" alt="" :width="esFundador(p) ? 720 : 360" :height="esFundador(p) ? 800 : 400" fit="cover" loading="lazy" /></div><strong>{{ p.nombre }}</strong><span>{{ p.cargo }}</span></li>
      </ul>
    </section>

    <section class="marco logros diferida">
      <NuxtLink v-for="l in LOGROS" :key="l.id" :to="l.a" :class="l.id"><strong>{{ t(`nosotros.${l.id}`) }}</strong><span>{{ t(`nosotros.${l.id}T`) }}</span></NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.aqui { margin-top: 1rem; font-size: 1.125rem; }
.presentacion { padding-block: clamp(4rem, 9vw, 8rem); display: grid; gap: clamp(2.5rem, 5vw, 4.5rem); }
.grande { font-size: clamp(1.5rem, 1rem + 2.3vw, 2.9rem); line-height: 1.22; letter-spacing: -0.025em; font-weight: 450; max-width: 30em; }
.video { position: relative; aspect-ratio: 16 / 9; border-radius: 1.5rem; overflow: hidden; background: var(--color-noche); }
.video > * { width: 100%; height: 100%; display: block; }
.video button { cursor: pointer; }
.video img { width: 100%; height: 100%; object-fit: cover; }
.video button:hover img { scale: 1.03; }
.play { position: absolute; left: clamp(1rem, 3vw, 2.5rem); bottom: clamp(1rem, 3vw, 2.5rem); display: flex; align-items: center; gap: 0.9rem; padding: 0.7rem 1.6rem 0.7rem 0.7rem; border-radius: 99px; background: var(--color-sol); color: var(--color-noche); font-weight: 600; font-size: 1.125rem; }
.play svg { width: 2.75rem; height: 2.75rem; padding: 0.6rem; border-radius: 50%; background: var(--color-noche); fill: var(--color-sol-claro); }
.rumbo { display: grid; color: #fff; }
.mision, .vision { position: relative; isolation: isolate; display: grid; align-items: end; min-height: clamp(30rem, 48vw, 44rem); padding: clamp(1.5rem, 5vw, 4.5rem); }
.mision img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.mision::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.96) 20%, rgb(21 30 57 / 0.74) 60%, rgb(21 30 57 / 0.2)); }
.vision { background: radial-gradient(circle at 72% 26%, #fff0b8 0 3.2rem, rgb(255 190 90 / 0.65) 3.3rem, rgb(255 150 70 / 0.28) 11rem, transparent 24rem), linear-gradient(#2a2a5e, #5a3c70 38%, #7d3f4c 62%, #3a2748); }
.rumbo h2 { font-size: clamp(2.2rem, 4.5vw, 4rem); letter-spacing: -0.035em; }
.rumbo p { margin-top: 1rem; max-width: 34rem; font-size: 1.125rem; }
.valores { padding-block: clamp(4.5rem, 9vw, 8rem); }
/* Los valores van en las celdas de un panel solar. */
.panel { display: grid; gap: 4px; margin-top: 2.5rem; padding: 0.7rem; border-radius: 1rem; background: #c3ccd8; box-shadow: inset 0 0 0 1px #97a3b4, 0 2.5rem 4rem -2rem rgb(31 43 78 / 0.45); }
.panel > div { padding: clamp(1.75rem, 4vw, 3.5rem); min-height: clamp(12rem, 20vw, 17rem); display: grid; align-content: end; color: #fff; background:
  linear-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1px) 0 0 / 100% 25%, linear-gradient(90deg, rgb(255 255 255 / 0.09) 1px, transparent 1px) 0 0 / 16.66% 100%,
  linear-gradient(135deg, #2b4680, var(--color-noche) 60%); transition: background-color 0.3s, color 0.3s; }
.panel dt { font-size: clamp(1.7rem, 3vw, 2.6rem); font-weight: 600; letter-spacing: -0.03em; line-height: 1.1; }
.panel dd { margin-top: 0.6rem; max-width: 30rem; font-size: 1.0625rem; }
.panel > div:hover { color: var(--color-noche); background:
  linear-gradient(rgb(31 43 78 / 0.13) 1px, transparent 1px) 0 0 / 100% 25%, linear-gradient(90deg, rgb(31 43 78 / 0.13) 1px, transparent 1px) 0 0 / 16.66% 100%, var(--color-sol); }
.equipo { padding-block: clamp(4.5rem, 9vw, 8rem) clamp(3rem, 6vw, 5rem); }
.equipo ul { display: grid; gap: 2rem 1rem; margin-top: 2.75rem; grid-template-columns: 1fr 1fr; }
.equipo li { display: flex; flex-direction: column; min-width: 0; }
.retrato { position: relative; isolation: isolate; overflow: hidden; border-radius: 1rem; background: var(--color-bruma); aspect-ratio: 9 / 10; margin-bottom: 0.75rem; }
.retrato img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: scale 0.6s cubic-bezier(.2,.7,.2,1); }
.fundador { grid-column: 1 / -1; }
.fundador strong { font-size: clamp(1.5rem, 2.4vw, 2rem); letter-spacing: -0.025em; } .equipo .fundador > span { font-size: 1.125rem; }
/* Al pasar el mouse amanece detrás de la persona: el amarillo solo cae sobre el fondo. */
.retrato::after {
  content: ''; position: absolute; inset: 0; background: linear-gradient(#ffe45c, #ffd21f); mix-blend-mode: multiply;
  mask: var(--silueta, linear-gradient(transparent, transparent)) top center / cover no-repeat;
  clip-path: circle(0% at 50% 100%); transition: clip-path 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
@media (hover: hover) { .equipo li:hover .retrato::after { clip-path: circle(150% at 50% 100%); } }
@keyframes amanece { 0%, 100% { clip-path: circle(0% at 50% 100%); } 25%, 75% { clip-path: circle(150% at 50% 100%); } }
.equipo strong { font-weight: 600; line-height: 1.3; } .equipo li > span { font-size: 0.9375rem; line-height: 1.4; }
.logros { display: grid; gap: 1rem; padding-bottom: clamp(4.5rem, 9vw, 8rem); }
.logros a { display: grid; align-content: space-between; gap: 3rem; padding: clamp(1.75rem, 3.5vw, 3rem); border-radius: 1.5rem; transition: translate 0.25s; }
.logros a:hover { translate: 0 -4px; } .logros a:hover span { text-decoration: underline; text-underline-offset: 0.25em; }
.logros strong { font-size: clamp(2.2rem, 5vw, 4.2rem); line-height: 1; letter-spacing: -0.045em; font-weight: 600; } .logros span { font-size: 1.125rem; max-width: 30rem; }
.iso { background: var(--color-sol); } .bic { background: var(--color-cielo-100); }
@media (min-width: 64rem) {
  .rumbo { grid-template-columns: 1.15fr 1fr; }
  .panel { grid-template-columns: 1fr 1fr; }
  .equipo ul { grid-template-columns: repeat(6, 1fr); }
  .fundador { grid-column: span 2; grid-row: span 3; } .fundador .retrato { flex: 1; aspect-ratio: auto; min-height: 0; } .fundador .retrato img { position: absolute; inset: 0; }
  .logros { grid-template-columns: 1fr 1.5fr; }
}
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .grande { view-timeline: --frase; }
  .grande span { animation: leer linear both; animation-timeline: --frase; animation-range: cover calc(12% + var(--i) * 0.95%) cover calc(18% + var(--i) * 0.95%); }
  .mision { view-timeline: --mision; overflow: hidden; }
  .mision img { animation: acercar linear both; animation-timeline: --mision; animation-range: entry 0% cover 60%; }
  .valores { view-timeline: --valores; }
  .panel { transform-origin: 50% 100%; animation: levantar linear both; animation-timeline: --valores; animation-range: entry 10% cover 42%; }
} }
/* En pantallas táctiles no hay mouse: se enciende al pasar por el centro. */
@supports (animation-timeline: view()) { @media (hover: none) and (prefers-reduced-motion: no-preference) {
  .retrato { view-timeline: --retrato; } .retrato::after { animation: amanece linear both; animation-timeline: --retrato; animation-range: cover 25% cover 75%; }
} }
</style>
