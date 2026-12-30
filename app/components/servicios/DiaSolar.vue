<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const P = '/media/proyectos/'
const TIPOS = [
  { id: 'red', categoria: 'inyeccion-a-la-red', foto: `${P}tomaticos/dji-0899.jpg` },
  { id: 'autonomo', categoria: 'autonomos', foto: `${P}instalacion-sistema-solar-autonomo-corregimiento-toche-tolima/toche1.jpg` },
  { id: 'hibrido', categoria: 'hibridos', foto: `${P}sistema-solar-hibrido-capacidad-9-7-kw-dia/img-20191219-wa0032.jpg` },
] as const
const { n, teclas } = usePestanas(TIPOS.length)
const tipo = computed(() => TIPOS[n.value]!)
const enlace = computed(() => CATEGORIAS.find((c) => c.id === tipo.value.categoria)![idioma.value])

// Un día tipo: 4,5 kW de paneles, el consumo de una casa y 12 kWh de batería.
const CONSUMO = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.7, 1, 0.7, 0.5, 0.5, 0.6, 0.9, 0.6, 0.5, 0.5, 0.6, 0.8, 1.4, 1.8, 1.7, 1.4, 0.8, 0.4]
const CAPACIDAD = 12
const PASO = 0.25
function simular(id: string) {
  const dia: { sol: number; casa: number; bateria: number; red: number; carga: number }[] = []
  let carga = 6
  for (let i = 0; i < 192; i++) { // dos días: el primero solo deja la batería en su punto
    const h = (i % 96) * PASO; const a = Math.floor(h); const f = h - a
    const casa = CONSUMO[a]! * (1 - f) + CONSUMO[(a + 1) % 24]! * f
    let sol = h > SALIDA && h < PUESTA ? 4.5 * potencia(h) : 0
    let bateria = 0
    if (id !== 'red') { bateria = limitar(sol - casa, -Math.min(3, carga / PASO), Math.min(3, (CAPACIDAD - carga) / PASO)); carga += bateria * PASO }
    let red = sol - casa - bateria // positivo: sale a la red; negativo: entra
    if (id === 'autonomo') { sol = casa + bateria; red = 0 } // sin red, los paneles solo entregan lo que cabe
    if (i >= 96) dia.push({ sol, casa, bateria, red, carga: carga / CAPACIDAD })
  }
  return dia
}
const DIAS = Object.fromEntries(TIPOS.map((x) => [x.id, simular(x.id)]))
const h = ref(10)
const ahora = computed(() => DIAS[tipo.value.id]![Math.min(95, Math.round(h.value / PASO))]!)
const kw = (v: number) => `${Math.abs(v).toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kW`
const hay = (v: number) => Math.abs(v) >= 0.05
const frase = computed(() => {
  const a = ahora.value; const f = [t(hay(a.sol) ? 'dia.sol' : 'dia.sinSol', { kw: kw(a.sol) })]
  if (hay(a.bateria)) f.push(t(a.bateria > 0 ? 'dia.carga' : 'dia.descarga'))
  if (tipo.value.id !== 'red' && a.carga > 0.99 && hay(a.sol)) f.push(t(tipo.value.id === 'autonomo' ? 'dia.llena' : 'dia.llenaRed'))
  if (hay(a.red)) f.push(t(a.red > 0 ? 'dia.vende' : 'dia.compra'))
  return f.join(' ')
})

// Cielo: de noche a amanecer, a pleno día y de vuelta.
const mezcla = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * k)).join(' ')})`
const cielo = computed(() => {
  const alto = Math.sin((Math.PI * (h.value - 6)) / 12) // -1 a medianoche, 1 a mediodía
  const k = limitar((alto + 0.25) / 0.6, 0, 1)
  const alba = limitar(1 - Math.abs(alto - 0.05) / 0.35, 0, 1)
  return { a: mezcla([13, 20, 48], [74, 142, 210], k), b: alba > 0.02 ? mezcla(k > 0.5 ? [189, 215, 241] : [40, 56, 100], [255, 168, 96], alba * 0.85) : mezcla([40, 56, 100], [189, 215, 241], k), noche: 1 - k }
})
const astro = computed(() => { const d = h.value >= SALIDA && h.value <= PUESTA; const k = d ? (h.value - 6) / 12 : ((h.value + 6) % 24) / 12; return { d, x: 60 + k * 780, y: 215 - Math.sin(Math.PI * k) * 165 } })
const grosor = (v: number) => 3 + Math.min(4.5, Math.abs(v)) * 2

// "Ver el día completo" recorre las 24 horas en 12 segundos.
const corre = ref(false)
let cuadro = 0
function correr() {
  if (corre.value) { corre.value = false; cancelAnimationFrame(cuadro); return }
  corre.value = true; let antes = performance.now()
  const desde = h.value; let suma = 0
  const paso = (ya: number) => { suma += (ya - antes) / 500; antes = ya; h.value = (desde + suma) % 24; if (suma < 24 && corre.value) cuadro = requestAnimationFrame(paso); else { corre.value = false; h.value = Math.round(h.value * 4) / 4 } }
  cuadro = requestAnimationFrame(paso)
}
const mover = (e: Event) => { corre.value = false; cancelAnimationFrame(cuadro); h.value = Number((e.target as HTMLInputElement).value) }
onBeforeUnmount(() => cancelAnimationFrame(cuadro))
</script>

<template>
  <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-dia">
    <div class="marco">
      <h2 id="t-dia" class="titulo-panel">{{ t('dia.titulo') }}</h2>
      <p class="mt-3 text-lg text-cielo-100">{{ t('dia.bajada') }}</p>
      <div role="tablist" :aria-label="t('dia.tipos')" class="mt-8 grid gap-2 sm:grid-cols-3" @keydown="teclas">
        <button
          v-for="(x, i) in TIPOS" :id="`dia-${x.id}`" :key="x.id" ref="pestanas" type="button" role="tab" :aria-selected="n === i" aria-controls="panel-dia" :tabindex="n === i ? 0 : -1"
          class="cursor-pointer rounded-2xl px-5 py-3.5 text-left transition-colors md:py-5" :class="n === i ? 'bg-sol text-noche' : 'bg-noche hover:bg-cielo-800'" @click="n = i"
        ><span class="block text-xl leading-tight font-semibold tracking-tight">{{ t(`dia.${x.id}`) }}</span><span class="mt-1 block text-[0.9375rem] leading-snug">{{ t(`dia.${x.id}T`) }}</span></button>
      </div>

      <div id="panel-dia" role="tabpanel" :aria-labelledby="`dia-${tipo.id}`">
        <div class="mt-4 overflow-hidden rounded-3xl" :style="{ background: `linear-gradient(${cielo.a}, ${cielo.b} 78%)` }">
          <svg viewBox="0 0 900 470" class="escena block w-full" aria-hidden="true">
            <g :opacity="cielo.noche" fill="#fff"><circle v-for="i in 26" :key="i" :cx="(i * 137) % 890" :cy="(i * 53) % 190 + 8" :r="i % 3 ? 1.4 : 2.2" /></g>
            <circle :cx="astro.x" :cy="astro.y" r="30" :fill="astro.d ? '#ffd84a' : '#e9eef8'" /><circle v-if="astro.d" :cx="astro.x" :cy="astro.y" r="46" fill="#ffd84a" opacity=".22" />
            <path d="M0 398 Q220 368 450 384 T900 372 V470 H0Z" :fill="cielo.noche > 0.6 ? '#16243f' : '#4f8a53'" style="transition: fill .4s" />
            <!-- casa -->
            <path d="M330 268H570V404H330Z" fill="#f4f7fb" /><path d="M306 272 382 176H594L606 272Z" fill="#9a4630" />
            <path d="M345 259 393 191H579L588 259Z" fill="#1b2a55" stroke="#e8eef6" stroke-width="2" /><path d="M439 191 407 259M485 191 467 259M532 191 528 259M369 225H584" stroke="#6d89c6" stroke-width="1.5" />
            <rect x="352" y="318" width="46" height="86" fill="#1f2b4e" /><rect v-for="x in [424, 496]" :key="x" :x="x" y="312" width="52" height="46" :fill="cielo.noche > 0.4 ? '#ffd84a' : '#bdd7f1'" stroke="#1f2b4e" stroke-width="5" style="transition: fill .4s" />
            <!-- batería -->
            <g :class="{ fuera: tipo.id === 'red' }"><rect x="118" y="296" width="92" height="114" rx="10" fill="#f4f7fb" /><rect x="146" y="286" width="36" height="12" rx="3" fill="#f4f7fb" /><rect x="128" :y="400 - 94 * ahora.carga" width="72" :height="94 * ahora.carga" rx="5" fill="#ebbd18" /><text x="164" y="362" class="cifra" fill="#1f2b4e">{{ Math.round(ahora.carga * 100) }} %</text></g>
            <!-- red -->
            <g :class="{ fuera: tipo.id === 'autonomo' }" stroke="#dfe7f3" stroke-width="7" stroke-linecap="round" fill="none"><path d="M776 412V206M734 226H818M744 258H808" /><path d="M900 214Q850 240 818 226M900 246Q850 268 808 258" stroke-width="2.5" /></g>
            <!-- corriente -->
            <g fill="none" stroke-linecap="round">
              <path d="M466 259V300" class="hilo" /><path v-if="hay(ahora.sol)" d="M466 259V300" class="flujo" :stroke-width="grosor(ahora.sol)" />
              <template v-if="tipo.id !== 'red'"><path d="M210 384H330" class="hilo" /><path v-if="hay(ahora.bateria)" :d="ahora.bateria > 0 ? 'M330 384H210' : 'M210 384H330'" class="flujo" :stroke-width="grosor(ahora.bateria)" /></template>
              <template v-if="tipo.id !== 'autonomo'"><path d="M570 384H776" class="hilo" /><path v-if="hay(ahora.red)" :d="ahora.red > 0 ? 'M570 384H776' : 'M776 384H570'" class="flujo" :class="{ compra: ahora.red < 0 }" :stroke-width="grosor(ahora.red)" /></template>
            </g>
          </svg>
        </div>
        <dl class="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4">
          <div><dt>{{ t('dia.dPaneles') }}</dt><dd>{{ kw(ahora.sol) }}</dd></div><div><dt>{{ t('dia.dCasa') }}</dt><dd>{{ kw(ahora.casa) }}</dd></div>
          <div :class="{ nada: tipo.id === 'red' }"><dt>{{ t(ahora.bateria < -0.05 ? 'dia.dBateriaDa' : 'dia.dBateria') }}</dt><dd>{{ tipo.id === 'red' ? t('dia.no') : kw(ahora.bateria) }}</dd></div>
          <div :class="{ nada: tipo.id === 'autonomo' }"><dt>{{ t(ahora.red < -0.05 ? 'dia.dRedDa' : 'dia.dRed') }}</dt><dd>{{ tipo.id === 'autonomo' ? t('dia.no') : kw(ahora.red) }}</dd></div>
        </dl>
        <div class="mt-8 grid gap-8 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <div class="flex items-center justify-between gap-4"><p class="text-[1.7rem] font-semibold tracking-tight whitespace-nowrap text-sol-claro tabular-nums md:text-4xl">{{ horaDia(Math.round(h * 4) / 4, idioma) }}</p>
              <button type="button" class="boton boton-linea cursor-pointer" @click="correr">{{ t(corre ? 'dia.pausar' : 'dia.correr') }}</button></div>
            <input type="range" min="0" max="23.75" step="0.25" :value="h" class="cable solar mt-3" :style="{ '--p': h / 23.75 }" :aria-label="t('dia.hora')" :aria-valuetext="`${horaDia(Math.round(h * 4) / 4, idioma)}. ${frase}`" @input="mover">
            <p class="mt-3 min-h-[5em] text-lg md:min-h-[3.2em]">{{ frase }}</p>
            <p class="mt-4 text-sm text-cielo-200">{{ t('dia.nota') }}</p>
          </div>
          <NuxtLink :to="enlace" class="ejemplo group relative isolate flex min-h-60 items-end overflow-hidden rounded-3xl p-6">
            <NuxtImg :key="tipo.id" format="webp" :src="tipo.foto" alt="" width="720" height="480" fit="cover" sizes="xs:420px sm:640px" loading="lazy" class="absolute inset-0 -z-20 size-full object-cover" />
            <span class="text-lg leading-snug font-semibold underline decoration-sol decoration-2 underline-offset-4 group-hover:decoration-white">{{ t(`dia.${tipo.id}V`) }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cifra { font: 600 21px var(--font-sans); text-anchor: middle; }
g { transition: opacity 0.35s; } .fuera { opacity: 0; }
.hilo { stroke: rgb(255 255 255 / 0.4); stroke-width: 3; }
.flujo { stroke: var(--color-sol-claro); stroke-dasharray: 2 18; animation: correr 0.7s linear infinite; } .flujo.compra { stroke: #ff9d6e; }
@keyframes correr { to { stroke-dashoffset: -20; } }
dt { font-size: 0.9375rem; line-height: 1.3; color: var(--color-cielo-100); } dd { font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.1rem); font-weight: 600; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.nada dd { color: #8fa0c2; }
.ejemplo::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.92), transparent 75%); }
@media (max-width: 40rem) { .escena { width: 128%; margin-inline: -14%; } }
</style>
