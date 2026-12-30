<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
// El control va de 100 a 3.000 kWh; avanza más despacio en los consumos de una casa.
const p = ref(38)
const ciudad = ref<Ciudad>('Ibagué')
const consumo = computed(() => { const v = 100 * 30 ** (p.value / 100); const r = v < 500 ? 10 : 50; return Math.round(v / r) * r })
const n = computed(() => Math.max(1, Math.ceil(consumo.value / kwhMesPorPanel(ciudad.value))))
const num = (v: number, d = 0) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: d })
const datos = computed(() => [
  ['potencia', `${num(n.value * PANEL.w / 1000, 1)} kWp`], ['area', `${num(n.value * PANEL.m2)} m²`], ['genera', `${num(Math.round(n.value * kwhMesPorPanel(ciudad.value) / 10) * 10)} kWh`],
])

// El edificio crece con el consumo. Cada techo es un trapecio visto de frente.
const EDIFICIOS = [
  { id: 'casa', hasta: 15, cols: 5, filas: 3, x: 150, ancho: 340, y: 178 },
  { id: 'negocio', hasta: 32, cols: 8, filas: 4, x: 90, ancho: 460, y: 200 },
  { id: 'empresa', hasta: 99, cols: 11, filas: 5, x: 28, ancho: 584, y: 222 },
] as const
const e = computed(() => EDIFICIOS.find((x) => n.value <= x.hasta)!)
const ALTO = 420
const cima = 62
const punto = (u: number, v: number) => {
  const { x, ancho, y } = e.value; const mete = ancho * 0.13 * (1 - v)
  return `${(x + mete + u * (ancho - 2 * mete)).toFixed(1)},${(cima + v * (y - cima)).toFixed(1)}`
}
const cuadro = (u0: number, v0: number, u1: number, v1: number) => [punto(u0, v0), punto(u1, v0), punto(u1, v1), punto(u0, v1)].join(' ')
const paneles = computed(() => {
  const { cols, filas } = e.value; const l = []
  for (let i = 0; i < cols * filas; i++) {
    const c = i % cols; const f = Math.floor(i / cols)
    const u = 0.05 + (c / cols) * 0.9; const v = 0.09 + (f / filas) * 0.82; const du = 0.9 / cols; const dv = 0.82 / filas
    l.push({ i, borde: cuadro(u + du * 0.04, v + dv * 0.05, u + du * 0.96, v + dv * 0.95), medio: [punto(u + du * 0.5, v + dv * 0.05), punto(u + du * 0.5, v + dv * 0.95)].join(' '), franja: [punto(u + du * 0.04, v + dv * 0.5), punto(u + du * 0.96, v + dv * 0.5)].join(' ') })
  }
  return l
})
const ventanas = computed(() => { const { x, ancho, id } = e.value; const k = { casa: 2, negocio: 3, empresa: 5 }[id]; return Array.from({ length: k }, (_, i) => x + ancho * (0.36 + (i * 0.56) / k)) })
</script>

<template>
  <section class="cielo overflow-hidden pt-20 lg:pt-28" aria-labelledby="t-techo">
    <div class="marco grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-end lg:gap-16">
      <div class="lg:pb-20">
        <h2 id="t-techo" class="titulo-panel">{{ t('techo.titulo') }}</h2>
        <p class="mt-3 text-lg">{{ t('techo.bajada') }}</p>
        <label class="mt-9 block"><span class="flex justify-between gap-4 font-medium"><span>{{ t('techo.consumo') }}</span><output class="tabular-nums">{{ num(consumo) }} kWh</output></span>
          <input v-model.number="p" type="range" min="0" max="100" step="1" class="cable solar mt-3" :style="{ '--p': p / 100 }" :aria-valuetext="`${num(consumo)} kWh`"></label>
        <p class="mt-1 text-[0.9375rem]">{{ t('techo.ayuda') }}</p>
        <label class="mt-6 block font-medium">{{ t('techo.ciudad') }}
          <select v-model="ciudad" class="campo mt-2"><option v-for="(_, c) in SOL_CIUDAD" :key="c">{{ c }}</option></select></label>
        <a class="boton mt-8" :href="whatsapp(t('techo.mensaje', { kwh: num(consumo), ciudad, n }))" target="_blank" rel="noopener">{{ t('techo.pedir') }}</a>
      </div>

      <div class="min-w-0">
        <div aria-live="polite">
          <p class="flex items-baseline gap-4 leading-none font-semibold tracking-tighter"><span class="text-[clamp(5rem,3rem+9vw,10rem)] tabular-nums">{{ n }}</span><span class="text-[clamp(1.6rem,1rem+2vw,2.75rem)]">{{ t('techo.paneles', n) }}</span></p>
          <dl class="mt-5 grid grid-cols-3 gap-4"><div v-for="[k, v] in datos" :key="k"><dd class="text-xl font-semibold tracking-tight tabular-nums md:text-2xl">{{ v }}</dd><dt class="text-[0.9375rem] leading-snug">{{ t(`techo.${k}`) }}</dt></div></dl>
        </div>
        <svg :viewBox="`0 0 640 ${ALTO}`" class="mt-4 block w-full" role="img" :aria-label="t('techo.dibujo', { n, lugar: t(`techo.${e.id}`) })">
          <g :key="e.id" class="edificio">
            <rect :x="e.x + 14" :y="e.y" :width="e.ancho - 28" :height="ALTO - e.y" fill="#fff" />
            <rect :x="e.x + 14" :y="e.y" :width="e.ancho - 28" height="16" fill="#cbdcee" />
            <rect :x="e.x + e.ancho * 0.12" :y="ALTO - 112" :width="e.id === 'casa' ? 52 : 92" height="112" rx="3" fill="var(--color-noche)" />
            <rect v-for="v in ventanas" :key="v" :x="v" :y="ALTO - 130" :width="e.id === 'casa' ? 62 : 58" height="56" rx="3" fill="var(--color-sol-claro)" stroke="var(--color-noche)" stroke-width="5" />
            <polygon :points="cuadro(0, 0, 1, 1)" fill="#b9553a" stroke="#b9553a" stroke-width="12" stroke-linejoin="round" />
            <g v-for="q in paneles" :key="q.i" class="panel" :class="{ on: q.i < n }" :style="{ '--i': q.i }"><polygon :points="q.borde" fill="#1b2a55" stroke="#e8eef6" stroke-width="1.6" /><polyline :points="q.medio" /><polyline :points="q.franja" /></g>
          </g>
        </svg>
      </div>
    </div>
    <div class="bg-white"><p class="marco max-w-none py-5 text-sm text-[#56627f]">{{ t('techo.nota', { w: PANEL.w, sol: num(SOL_CIUDAD[ciudad], 1), ciudad }) }} <a class="underline underline-offset-2" href="https://power.larc.nasa.gov" target="_blank" rel="noopener">NASA POWER</a>.</p></div>
  </section>
</template>

<style scoped>
.cielo { background: linear-gradient(#bfdcf6, #e6f1fb 75%); }
.panel { opacity: 0; translate: 0 -26px; transition: opacity 0.2s, translate 0.45s cubic-bezier(0.3, 1.3, 0.5, 1); transition-delay: calc(var(--i) * 12ms); }
.panel.on { opacity: 1; translate: 0 0; }
.panel polyline { stroke: #5b78b8; stroke-width: 1; fill: none; }
.edificio { transform-origin: 50% 100%; }
@media (prefers-reduced-motion: no-preference) { .edificio { animation: crecer 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); } }
@keyframes crecer { from { transform: scale(0.9); opacity: 0.3; } }
</style>
