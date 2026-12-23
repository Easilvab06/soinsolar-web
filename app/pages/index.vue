<script setup lang="ts">
const { t } = useI18n()
const publico = usePublico()
const { data: clientes } = await useAsyncData('clientes', () => queryCollection('clientes').first())
usePagina({ titulo: `Soinsolar | ${t('seo.inicioT')}`, descripcion: t('seo.inicioD') })
</script>

<template>
  <div>
    <PortadaSol />
    <ProyectosEscala />
    <ServiciosLista />

    <section class="valor diferida" aria-labelledby="t-beneficios">
      <div class="marco">
        <h2 id="t-beneficios" class="titulo">{{ t('beneficios.titulo') }}</h2>
        <div class="bento">
          <article class="retorno sobre-oscuro">
            <h3>{{ t('beneficios.retorno') }}</h3><p>{{ t('beneficios.retornoTexto') }}</p>
            <div class="anos" role="img" :aria-label="`${t('beneficios.recuperas')}. ${t('beneficios.ahorras')}.`">
              <span v-for="n in 12" :key="n" :class="{ tuyo: n > 4 }" />
            </div>
            <div class="leyenda"><span>{{ t('beneficios.recuperas') }}</span><span>{{ t('beneficios.ahorras') }}</span></div>
            <small>{{ t('beneficios.notaAnos') }}</small>
          </article>
          <article class="casa sobre-oscuro">
            <NuxtImg format="webp" src="/media/proyectos/carlo-andres-perdomo/dji-0679.jpg" alt="" width="800" height="1000" fit="cover" sizes="xs:420px sm:640px" loading="lazy" />
            <h3>{{ t('beneficios.valor') }}</h3><p>{{ t('beneficios.valorTexto') }}</p>
          </article>
          <article class="tramites"><h3>{{ t('beneficios.tramites') }}</h3><p>{{ t('beneficios.tramitesTexto') }}</p></article>
          <article class="equipos sobre-oscuro">
            <NuxtImg format="webp" src="/media/proyectos/tomaticos/dji-0938.jpg" alt="" width="1100" height="700" fit="cover" sizes="xs:420px sm:800px" loading="lazy" />
            <h3>{{ t('beneficios.equipos') }}</h3><p>{{ t('beneficios.equiposTexto') }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="proceso" class="proceso diferida" aria-labelledby="t-proceso">
      <div class="marco">
        <h2 id="t-proceso" class="titulo">{{ t('proceso.titulo') }}</h2>
        <div class="subida">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 C 22 78, 38 34, 75 8 S 96 0, 100 0" /></svg>
          <ol><li v-for="n in 4" :key="n"><span class="num" aria-hidden="true">{{ n }}</span><h3>{{ t(`proceso.p${n}`) }}</h3><p>{{ t(`proceso.p${n}t`) }}</p></li></ol>
        </div>
      </div>
    </section>

    <section v-if="clientes" class="clientes diferida" aria-labelledby="t-clientes">
      <div class="marco">
        <h2 id="t-clientes">{{ t('clientes.titulo') }}</h2>
        <ul><li v-for="c in clientes.clientes" :key="c.nombre"><img :src="publico(c.logo)" :alt="c.nombre" loading="lazy" height="72"></li></ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.valor { padding-block: clamp(4.5rem, 9vw, 8rem); }
.bento { display: grid; gap: 1rem; margin-top: 2.75rem; }
.bento article { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; border-radius: 1.5rem; padding: clamp(1.5rem, 3vw, 2.75rem); min-height: 19rem; }
.bento h3 { font-size: clamp(1.7rem, 2.8vw, 2.6rem); letter-spacing: -0.035em; }
.bento p { margin-top: 0.6rem; max-width: 32rem; font-size: 1.0625rem; }
.bento img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.casa, .equipos, .retorno { color: #fff; }
.casa::before, .equipos::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.95) 14%, rgb(21 30 57 / 0.72) 42%, transparent 78%); }
.retorno { background: linear-gradient(140deg, var(--color-noche), #28477f); justify-content: flex-start; }
.tramites { background: var(--color-sol); }
.anos { display: grid; grid-template-columns: repeat(12, 1fr); gap: 4px; margin-top: auto; padding-top: 2rem; }
.anos span { height: clamp(4rem, 9vw, 8rem); border-radius: 4px; background: linear-gradient(rgb(255 255 255 / 0.22) 1px, transparent 1px) 0 0 / 100% 33.3%, linear-gradient(90deg, transparent 49%, rgb(255 255 255 / 0.22) 49% 51%, transparent 51%), rgb(255 255 255 / 0.1); }
.anos .tuyo { background: linear-gradient(rgb(31 43 78 / 0.2) 1px, transparent 1px) 0 0 / 100% 33.3%, linear-gradient(90deg, transparent 49%, rgb(31 43 78 / 0.2) 49% 51%, transparent 51%), var(--color-sol-claro); }
.leyenda { display: grid; grid-template-columns: 4fr 8fr; gap: 4px; margin-top: 0.75rem; font-weight: 500; line-height: 1.35; }
.leyenda span { padding-right: 0.75rem; } .leyenda span:last-child { color: var(--color-sol-claro); }
.retorno small { margin-top: 1rem; font-size: 0.875rem; color: #c6d3ea; }
.proceso { padding-block: clamp(4.5rem, 9vw, 8rem); background: linear-gradient(#dcebfa, #f6f9fd 70%, #fff); }
.subida { position: relative; margin-top: 3rem; }
.subida svg { display: none; }
.proceso ol { display: grid; gap: 2.25rem; }
.proceso li { position: relative; padding-left: 5rem; }
.proceso li:not(:last-child)::before { content: ''; position: absolute; left: 1.7rem; top: 3.9rem; bottom: -1.9rem; border-left: 2px dashed var(--color-cielo); }
.num { position: absolute; left: 0; top: 0; display: grid; place-items: center; width: 3.5rem; height: 3.5rem; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff3c0, var(--color-sol-claro) 45%, var(--color-sol)); box-shadow: 0 0 0 0.5rem rgb(235 189 24 / 0.2); font-size: 1.35rem; font-weight: 650; }
.proceso h3 { font-size: 1.5rem; padding-top: 0.4rem; } .proceso li p { margin-top: 0.4rem; }
.clientes { padding-block: clamp(2rem, 4vw, 3rem) clamp(4.5rem, 8vw, 7rem); }
.clientes h2 { font-size: clamp(1.5rem, 2.4vw, 2rem); }
.clientes ul { display: grid; grid-template-columns: repeat(3, 1fr); align-items: center; gap: 1.75rem 1.5rem; margin-top: 2rem; }
.clientes li:last-child { grid-column: 2; }
.clientes img { height: clamp(4.5rem, 7vw, 6rem); width: 100%; object-fit: contain; }
@media (min-width: 64rem) {
  .clientes ul { grid-template-columns: repeat(7, 1fr); } .clientes li:last-child { grid-column: auto; }
  .bento { grid-template-columns: repeat(12, 1fr); }
  .retorno { grid-column: span 8; min-height: 30rem; } .casa { grid-column: span 4; }
  .tramites { grid-column: span 5; } .equipos { grid-column: span 7; min-height: 22rem; }
  /* Los pasos suben como el sol. Aquí el orden sí importa. */
  .subida { margin-top: 1rem; }
  .subida svg { display: block; position: absolute; left: 2.2rem; right: 0; top: 2.2rem; width: calc(100% - 2.2rem); height: 15rem; overflow: visible; }
  .subida path { fill: none; stroke: var(--color-cielo); stroke-width: 2; stroke-dasharray: 2 8; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .proceso ol { grid-template-columns: repeat(4, 1fr); gap: 0; align-items: start; }
  .proceso li { padding: 6rem 2.5rem 0 0; } .proceso li:not(:last-child)::before { display: none; }
  .num { width: 4.5rem; height: 4.5rem; font-size: 1.75rem; }
  .proceso li:nth-child(1) { margin-top: 15rem; } .proceso li:nth-child(2) { margin-top: 9.3rem; } .proceso li:nth-child(3) { margin-top: 4rem; } .proceso li:nth-child(4) { margin-top: 1.2rem; }
}
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .casa, .equipos { view-timeline: --foto; }
  .bento img { animation: acercar linear both; animation-timeline: --foto; animation-range: entry 0% cover 60%; }
  .retorno { view-timeline: --anos; }
  .anos .tuyo { animation: encender linear both; animation-timeline: --anos; }
  .anos .tuyo:nth-child(5) { animation-range: cover 30% cover 35%; }
  .anos .tuyo:nth-child(6) { animation-range: cover 33.5% cover 38.5%; }
  .anos .tuyo:nth-child(7) { animation-range: cover 37% cover 42%; }
  .anos .tuyo:nth-child(8) { animation-range: cover 40.5% cover 45.5%; }
  .anos .tuyo:nth-child(9) { animation-range: cover 44% cover 49%; }
  .anos .tuyo:nth-child(10) { animation-range: cover 47.5% cover 52.5%; }
  .anos .tuyo:nth-child(11) { animation-range: cover 51% cover 56%; }
  .anos .tuyo:nth-child(12) { animation-range: cover 54.5% cover 59.5%; }
  .subida { view-timeline: --pasos; }
  .subida svg { animation: instalar linear both; animation-timeline: --pasos; animation-range: entry 40% cover 55%; }
} }
</style>
