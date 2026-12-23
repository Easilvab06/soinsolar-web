<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
const { data } = await useAsyncData('mapa-proyectos', async () => {
  const l = await queryCollection('proyectos_es').select('departamento', 'paneles').all()
  const m: Record<string, { n: number; paneles: number }> = {}
  for (const p of l) if (p.departamento) { const d = (m[p.departamento] ??= { n: 0, paneles: 0 }); d.n++; d.paneles += p.paneles ?? 0 }
  return { total: l.length, conLugar: l.filter((p) => p.departamento).length, deptos: Object.entries(m).map(([nombre, d]) => ({ nombre, ...d })).sort((a, b) => b.n - a.n) }
})
const deptos = computed(() => data.value?.deptos ?? [])
const activo = ref(deptos.value[0]?.nombre ?? '')
const tiene = (n: string) => deptos.value.some((d) => d.nombre === n)
// El activo se dibuja al final para que su borde quede encima de los vecinos.
const formas = computed(() => [...DEPTOS_MAPA].sort((a, b) => Number(a.nombre === activo.value) - Number(b.nombre === activo.value)))
const enlace = (d: string) => ({ path: localePath('proyectos'), query: { departamento: d } })
</script>

<template>
  <section class="mapa sobre-oscuro diferida" aria-labelledby="t-mapa">
    <div class="marco">
      <div class="texto">
        <h2 id="t-mapa" class="titulo">{{ t('mapa.titulo') }}</h2>
        <p>{{ t('mapa.bajada') }}</p>
        <ul>
          <li v-for="d in deptos" :key="d.nombre">
            <NuxtLink :to="enlace(d.nombre)" :class="{ activo: d.nombre === activo }" @mouseenter="activo = d.nombre" @focus="activo = d.nombre">
              <strong>{{ d.n }}</strong><span>{{ d.nombre }}</span><small>{{ t('proyectos.paneles', { n: cifra(d.paneles, idioma) }) }}</small>
            </NuxtLink>
          </li>
        </ul>
        <p class="nota">{{ t('mapa.nota', { n: data?.conLugar, total: data?.total }) }}</p>
      </div>
      <svg :viewBox="`0 0 ${MAPA.ancho} ${MAPA.alto}`" aria-hidden="true">
        <path v-for="d in formas" :key="d.nombre" :d="d.d" :class="{ con: tiene(d.nombre), activo: d.nombre === activo }" @mouseenter="tiene(d.nombre) && (activo = d.nombre)" @click="tiene(d.nombre) && navigateTo(enlace(d.nombre))" />
      </svg>
    </div>
  </section>
</template>

<style scoped>
.mapa { background: radial-gradient(50rem 40rem at 78% 40%, #2b4a86, transparent 70%), var(--color-noche-hondo); color: #fff; padding-block: clamp(4.5rem, 9vw, 8rem); overflow: hidden; }
.marco { display: grid; gap: 3rem; align-items: center; }
.texto > p { margin-top: 1rem; font-size: 1.125rem; max-width: 32rem; }
ul { margin-top: 2rem; }
li a { display: grid; grid-template-columns: 4.5rem 1fr auto; align-items: baseline; gap: 0.75rem; padding: 0.65rem 1rem 0.65rem 0; border-top: 1px solid rgb(255 255 255 / 0.18); transition: background-color 0.2s, padding-left 0.2s; }
li strong { font-size: 2rem; font-weight: 600; line-height: 1; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
li span { font-size: 1.1875rem; font-weight: 500; }
li small { font-size: 0.9375rem; color: #c6d3ea; }
li a.activo { background: var(--color-sol); color: var(--color-noche); padding-left: 1rem; border-radius: 0.6rem; border-color: transparent; }
li a.activo small { color: inherit; }
.texto .nota { font-size: 0.9375rem; color: #c6d3ea; margin-top: 1.5rem; }
svg { width: 100%; max-height: 46rem; overflow: visible; }
path { fill: rgb(255 255 255 / 0.09); stroke: rgb(255 255 255 / 0.28); stroke-width: 1; transition: fill 0.2s; }
path.con { fill: #b8921a; stroke: var(--color-noche-hondo); cursor: pointer; }
path.activo { fill: var(--color-sol-claro); stroke: #fff; stroke-width: 2.5; filter: drop-shadow(0 0 18px rgb(255 216 74 / 0.75)); }
@media (min-width: 64rem) { .marco { grid-template-columns: 1fr 1.05fr; gap: 5%; } }
</style>
