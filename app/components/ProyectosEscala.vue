<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
interface Destacado { clave: string; nombre: string; lugar: string; paneles: number; kwp: number; extra: string; aliado?: string; url?: string; foto?: string; alt?: string }
// Cifras del encargo, verificadas contra la ficha de cada proyecto cuando la ficha las trae.
const base: Destacado[] = [
  { clave: 'casa', nombre: t('destacados.casa'), lugar: t('destacados.residencial'), paneles: 20, kwp: 11.6, extra: t('proyectos.ahorro', { valor: t('destacados.v1') }), url: '/sistemas-solares-tecnologia-inyeccion-a-la-red/proyecto-residencial-con-paneles-solares-11-6-kwp-y-ahorro-de-1-300-000-mensuales', foto: '/media/imagenes/residencial/dji-0295.jpg', alt: t('destacados.altCasa') },
  { clave: 'oxxo', nombre: 'OXXO CEDI', lugar: 'Dosquebradas, Risaralda', paneles: 149, kwp: 93.87, extra: t('proyectos.ahorroMas', { valor: t('destacados.v9') }), aliado: 'Celsia', url: '/proyectos/oxxo-dosquebradas-ahorra-mas-de-9-millones-al-mes-con-energia-solar', foto: '/media/imagenes/oxxo-risaralda/risaralda-08-diagonal-fachada.jpg', alt: t('destacados.altOxxo') },
  { clave: 'kart', nombre: 'Kart Racing', lugar: 'Cúcuta, Norte de Santander', paneles: 385, kwp: 231, extra: t('proyectos.ahorroMas', { valor: t('destacados.v20') }), url: '/sistemas-solares-tecnologia-inyeccion-a-la-red/proyecto-solar-kart-racing-cucuta-sistema-fotovoltaico-de-231-kwp', foto: '/media/proyectos/cars-cucuta/006.jpg', alt: t('destacados.altKart') },
  { clave: 'pollo', nombre: t('destacados.pollo'), lugar: 'Montenegro, Quindío', paneles: 918, kwp: 542.36, extra: t('proyectos.baterias', { n: '645' }), url: '/proyectos/proyecto-fotovoltaico-don-pollo-en-montenegro-quindio-542-36-kwp', foto: '/media/proyectos/don-pollo/captura-de-pantalla-2026-08-12-110733.png', alt: t('destacados.altPollo') },
]
// En inglés, cada proyecto enlaza a su ficha traducida.
const { data: enlaces } = await useAsyncData(`destacados-${idioma.value}`, async () => {
  if (idioma.value === 'es') return null
  const es = await queryCollection('proyectos_es').select('url', 'traduccion').where('url', 'IN', base.map((b) => b.url!)).all()
  const en = await queryCollection('proyectos_en').select('url', 'slug').where('slug', 'IN', es.map((e) => e.traduccion ?? '')).all()
  return Object.fromEntries(es.map((e) => [e.url, en.find((x) => x.slug === e.traduccion)?.url]))
})
const lista = computed(() => base.map((b) => ({ ...b, url: enlaces.value ? enlaces.value[b.url!] : b.url })))
</script>

<template>
  <section id="proyectos" class="proyectos diferida" aria-labelledby="t-proyectos">
    <div class="marco">
      <header>
        <h2 id="t-proyectos" class="titulo">{{ t('proyectos.titulo') }}</h2>
        <p>{{ t('proyectos.bajada') }}</p>
      </header>
      <div class="escala">
        <article v-for="p in lista" :key="p.clave" :class="p.clave">
          <CampoPaneles class="ancho" :paneles="p.paneles" :filas="10" :columnas="92" :etiqueta="t('proyectos.etiqueta', { n: p.paneles })" />
          <CampoPaneles class="angosto" :paneles="p.paneles" :filas="20" :columnas="46" :etiqueta="t('proyectos.etiqueta', { n: p.paneles })" />
          <div class="ficha">
            <div>
              <h3>{{ t('proyectos.paneles', { n: p.paneles }) }}</h3>
              <p class="nombre"><NuxtLink v-if="p.url" class="enlace" :to="p.url">{{ p.nombre }}</NuxtLink><template v-else>{{ p.nombre }}</template></p>
              <p>{{ p.lugar }}<template v-if="p.aliado">. {{ t('proyectos.con', { aliado: p.aliado }) }}</template></p>
              <p>{{ cifra(p.kwp, idioma) }} kWp. {{ p.extra }}.</p>
            </div>
            <NuxtImg format="webp" v-if="p.foto" :src="p.foto" :alt="p.alt" width="960" height="540" sizes="xs:400px sm:640px lg:720px" loading="lazy" />
          </div>
        </article>
      </div>
      <NuxtLink class="boton todos" :to="localePath('proyectos')">{{ t('proyectos.verTodos') }}</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.proyectos { background: var(--color-bruma); padding-block: clamp(4.5rem, 9vw, 8rem); }

.todos { margin-top: 3.5rem; }
header { max-width: 40rem; }
header p { margin-top: 1rem; font-size: 1.125rem; }
.escala { container-type: inline-size; display: grid; gap: 4rem; margin-top: 3.5rem; }
.ancho { display: none; }
.ficha { display: grid; gap: 1.25rem; margin-top: 1.25rem; }
h3 { font-size: 1.75rem; }
.nombre { margin-top: 0.4rem; font-size: 1.125rem; font-weight: 600; }
.ficha img { border-radius: 1.25rem; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
@media (min-width: 64rem) {
  .ancho { display: block; } .angosto { display: none; }
  .escala { grid-template-columns: 17% 1fr 43%; gap: 5.5rem 4%; }
  .pollo { grid-column: 1 / -1; }
  .pollo .ficha { grid-template-columns: 1fr 58%; gap: 4%; align-items: start; }
  .pollo h3 { font-size: clamp(3rem, 5vw, 4.5rem); }
}
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  article { view-timeline: --obra; }
  article :deep(.malla) { animation: instalar linear both; animation-timeline: --obra; animation-range: entry 5% cover 45%; }
} }
</style>
