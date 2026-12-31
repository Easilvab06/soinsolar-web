<script setup lang="ts">
// Presenta la plataforma de monitoreo Sigogy: un panel solar que se levanta y se vuelve pantalla.
// Los módulos son los que describe https://www.sigogy.com/; las cifras son un ejemplo calculado aquí.
const { t } = useI18n()
const idioma = useIdioma()
const publico = usePublico()
const SIGOGY = 'https://www.sigogy.com/'
const VISTAS = ['energia', 'clima', 'alarmas', 'historial'] as const
const { n, teclas } = usePestanas(VISTAS.length)
const vista = computed(() => VISTAS[n.value]!)

const num = (v: number, d = 1) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { minimumFractionDigits: d, maximumFractionDigits: d })

// Un día de ejemplo, de 5 a. m. a 7 p. m.
const DE = 5; const A = 19; const PICO = 9
const h = ref(11)
const falla = ref<number>() // hora desde la que los paneles rinden menos
const nube = (x: number) => 1 - 0.05 * (1 + Math.sin(x * 5.3)) * (0.5 + 0.5 * Math.sin(x * 2.1))
const esperada = (x: number) => 8.4 * potencia(x) * nube(x)
const generada = (x: number) => esperada(x) * (falla.value === undefined ? 1 : 1 - 0.45 * limitar((x - falla.value) / 0.4, 0, 1))
const consumo = (x: number) => 2.1 + 2.4 * Math.exp(-(((x - 12.5) / 3.2) ** 2)) + 1.5 * Math.exp(-(((x - 18.6) / 1.1) ** 2))
const px = (x: number) => ((x - DE) / (A - DE)) * 100
const linea = (f: (x: number) => number, hasta = A, tope = PICO) => {
  const p: string[] = []
  for (let x = DE; x < hasta; x += 0.1) p.push(`${px(x).toFixed(2)},${(100 - (f(x) / tope) * 100).toFixed(2)}`)
  p.push(`${px(hasta).toFixed(2)},${(100 - (f(hasta) / tope) * 100).toFixed(2)}`)
  return p.join(' ')
}
const irradiancia = (x: number) => 960 * potencia(x) * nube(x)
const ambiente = (x: number) => 20 + 9 * Math.max(0, Math.sin((Math.PI * (x - 6.5)) / 14))
const celda = (x: number) => ambiente(x) + irradiancia(x) * 0.028
const enClima = computed(() => vista.value === 'clima')
const actual = computed(() => (enClima.value ? { f: irradiancia, tope: 1030 } : { f: generada, tope: PICO }))
const real = computed(() => linea(actual.value.f, h.value, actual.value.tope))
const balance = computed(() => generada(h.value) - consumo(h.value))
const cifras = computed(() => (enClima.value
  ? [['sol', num(irradiancia(h.value), 0), 'W/m²'], ['panel', num(celda(h.value)), '°C'], ['aire', num(ambiente(h.value)), '°C']]
  : [['generas', num(generada(h.value)), 'kW'], ['gastas', num(consumo(h.value)), 'kW'], [balance.value >= 0 ? 'sobra' : 'falta', num(Math.abs(balance.value)), 'kW']]))

// Históricos de ejemplo
const RANGOS = ['dia', 'mes', 'anio'] as const
const rango = ref<(typeof RANGOS)[number]>('mes')
const barras = computed(() => {
  if (rango.value === 'dia') return Array.from({ length: 12 }, (_, i) => esperada(6.5 + i))
  if (rango.value === 'mes') return Array.from({ length: 30 }, (_, i) => 44 + 9 * Math.sin(i * 1.7) + 6 * Math.sin(i * 0.6 + 1))
  return Array.from({ length: 12 }, (_, i) => 1330 + 170 * Math.sin(i * 1.05 + 0.6) + 60 * Math.sin(i * 2.7))
})
const total = computed(() => num(barras.value.reduce((s, v) => s + v, 0), 0))

function simular() {
  if (falla.value !== undefined) { falla.value = undefined; return }
  if (h.value < 9.5 || h.value > 15.5) h.value = 12
  falla.value = h.value - 1.5
}

// El panel espera acostado y apagado; al llegar a él se levanta y sus celdas se abren.
const COLS = 12; const FILAS = 6
const placa = useTemplateRef<HTMLElement>('placa')
const apagado = ref(false)
let ojo: IntersectionObserver | undefined
onMounted(() => {
  const el = placa.value
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return
  apagado.value = true
  ojo = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { apagado.value = false; ojo!.disconnect() } }, { rootMargin: '0px 0px -30% 0px' })
  ojo.observe(el.parentElement!) // el marco no gira: su posición es fiable
})
onBeforeUnmount(() => ojo?.disconnect())
</script>

<template>
  <section class="sigogy" aria-labelledby="t-sigogy">
    <div class="marco">
      <div class="cabeza">
        <h2 id="t-sigogy" class="titulo">{{ t('sigogy.titulo') }}</h2>
        <div>
          <p>{{ t('sigogy.bajada') }}</p>
          <a :href="SIGOGY" target="_blank" rel="noopener" class="boton ir">{{ t('sigogy.ir') }}<span class="sr-only"> {{ t('sigogy.otra') }}</span></a>
        </div>
      </div>

      <div class="escenario">
        <div class="fondo-placa">
          <div ref="placa" class="placa sobre-oscuro" :class="{ apagado }" @focusin="apagado = false">
            <div class="barra">
              <a :href="SIGOGY" target="_blank" rel="noopener"><img :src="publico('/media/aliados/sigogy-blanco.svg')" alt="Sigogy" width="140" height="48" loading="lazy"></a>
              <p class="estado" :class="{ mal: falla !== undefined }"><i />{{ t(falla === undefined ? 'sigogy.bien' : 'sigogy.mal') }}</p>
            </div>
            <div role="tablist" :aria-label="t('sigogy.vistas')" class="pestanas" @keydown="teclas">
              <button v-for="(v, i) in VISTAS" :id="`sg-${v}`" :key="v" ref="pestanas" type="button" role="tab" :aria-selected="n === i" aria-controls="sg-panel" :tabindex="n === i ? 0 : -1" @click="n = i">{{ t(`sigogy.${v}`) }}</button>
            </div>

            <div id="sg-panel" role="tabpanel" :aria-labelledby="`sg-${vista}`" class="vista">
              <template v-if="vista === 'energia' || vista === 'clima'">
                <dl class="cifras"><div v-for="[k, v, u] in cifras" :key="k" :class="k"><dt>{{ t(`sigogy.${k}`) }}</dt><dd>{{ v }} <small>{{ u }}</small></dd></div></dl>
                <div class="grafica" aria-hidden="true">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon :points="`0,100 ${real} ${px(h)},100`" fill="#ffd84a" opacity=".2" />
                    <polyline :points="linea(enClima ? irradiancia : esperada, A, actual.tope)" class="tenue" />
                    <polyline v-if="!enClima" :points="linea(consumo)" class="gasto" />
                    <polyline :points="real" class="real" />
                  </svg>
                  <span class="punto" :style="{ left: `${px(h)}%`, top: `${100 - (actual.f(h) / actual.tope) * 100}%` }" />
                </div>
                <div class="hora"><span>{{ horaDia(h, idioma) }}</span><input v-model.number="h" type="range" min="6" max="18" step="0.25" class="cable solar" :style="{ '--p': (h - 6) / 12 }" :aria-label="t('sigogy.hora')" :aria-valuetext="`${horaDia(h, idioma)}. ${cifras.map(([k, v, u]) => `${t(`sigogy.${k}`)}: ${v} ${u}`).join('. ')}`"></div>
              </template>

              <template v-else-if="vista === 'alarmas'">
                <p class="lema">{{ t(falla === undefined ? 'sigogy.vigila' : 'sigogy.encontro') }}</p>
                <ul class="reglas"><li v-for="r in ['electricas', 'rendimiento', 'suciedad', 'sensores', 'consumo']" :key="r" :class="{ mal: falla !== undefined && r === 'suciedad' }"><i />{{ t(`sigogy.r.${r}`) }}<span>{{ t(falla !== undefined && r === 'suciedad' ? 'sigogy.revisar' : 'sigogy.normal') }}</span></li></ul>
              </template>

              <template v-else>
                <div class="resumen"><p><strong>{{ total }}</strong> kWh</p>
                  <div role="group" :aria-label="t('sigogy.periodo')"><button v-for="r in RANGOS" :key="r" type="button" :aria-pressed="rango === r" @click="rango = r">{{ t(`sigogy.${r}`) }}</button></div></div>
                <div class="barras" role="img" :aria-label="t('sigogy.barras', { total })"><span v-for="(v, i) in barras" :key="`${rango}${i}`" :style="{ height: `${(v / Math.max(...barras)) * 100}%`, '--i': i / barras.length }" /></div>
              </template>
            </div>

            <div class="celdas" aria-hidden="true"><span v-for="i in COLS * FILAS" :key="i" :style="{ '--d': `${((i - 1) % COLS) * 45 + (FILAS - 1 - Math.floor((i - 1) / COLS)) * 70}ms` }" /></div>
          </div>
        </div>

        <div class="lado">
          <div class="celular" :class="{ vibra: falla !== undefined }">
            <div class="pantalla sobre-oscuro">
              <p class="reloj" aria-hidden="true">{{ horaDia(h, idioma) }}</p>
              <div aria-live="polite" class="avisos"><Transition name="cae"><div v-if="falla !== undefined" class="aviso"><strong>{{ t('sigogy.aviso') }}</strong><p>{{ t('sigogy.avisoT') }}</p></div></Transition><div v-if="falla === undefined" class="aviso calma"><strong>{{ t('sigogy.bien') }}</strong><p>{{ t('sigogy.bienT') }}</p></div></div>
              <p class="ahora" aria-hidden="true">{{ num(generada(h)) }}<small>{{ t('sigogy.ahora') }}</small></p>
            </div>
          </div>
          <button type="button" class="boton probar" @click="simular">{{ t(falla === undefined ? 'sigogy.probar' : 'sigogy.limpiar') }}</button>
        </div>
      </div>
      <p class="nota">{{ t('sigogy.nota') }}</p>
    </div>
  </section>
</template>

<style scoped>
.sigogy { overflow: hidden; padding-block: clamp(4.5rem, 9vw, 8rem); background: var(--color-sol); color: var(--color-noche); }
.cabeza { display: grid; gap: 1.5rem; }
.cabeza h2 { max-width: 13ch; }
.cabeza p { max-width: 34rem; font-size: 1.1875rem; font-weight: 400; }
.boton { cursor: pointer; background: var(--color-noche); color: #fff; } .boton:hover { background: var(--color-cielo-700); }
.ir { margin-top: 1.5rem; min-height: 3.5rem; padding-inline: 2rem; font-size: 1.125rem; }
.escenario { display: grid; gap: 1.5rem; margin-top: clamp(2.5rem, 5vw, 4rem); }
.fondo-placa { min-width: 0; perspective: 90rem; }

/* El panel: marco de aluminio y, dentro, la pantalla. */
.placa { position: relative; display: flex; flex-direction: column; height: 100%; min-height: 34rem; overflow: hidden; border: 0.7rem solid #dbe3ee; border-radius: 1rem; background: var(--color-noche-hondo); color: #fff; box-shadow: 0 0 0 1px #8d99ae, 0 2.5rem 4rem -1.5rem rgb(80 56 0 / 0.55); transform-origin: 50% 100%; transition: transform 1.5s cubic-bezier(.2,.9,.25,1); }
.placa.apagado { transform: rotateX(62deg) scale(0.86); transition: none; }
.celdas { position: absolute; inset: 0; display: grid; grid-template: repeat(6, 1fr) / repeat(12, 1fr); pointer-events: none; }
.celdas span { visibility: hidden; opacity: 0; scale: 0.2; background: linear-gradient(90deg, transparent 32%, rgb(220 232 248 / 0.5) 32% 34%, transparent 34% 66%, rgb(220 232 248 / 0.5) 66% 68%, transparent 68%), linear-gradient(135deg, #27408a, #16234f); border: 1px solid #b9c8e2; transition: opacity 0.45s, scale 0.55s cubic-bezier(.6,0,.8,.4), background-color 0.3s, visibility 0s 0.55s; transition-delay: calc(0.75s + var(--d)), calc(0.75s + var(--d)), 0s, calc(1.3s + var(--d)); }
.apagado .celdas span { visibility: visible; opacity: 1; scale: 1; transition: none; }

.barra { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.1rem clamp(1rem, 2.5vw, 1.75rem) 0.6rem; }
.barra img { width: auto; height: 2.6rem; }
.estado { display: flex; align-items: center; gap: 0.55rem; font-size: 0.9375rem; line-height: 1.25; }
i { flex: none; width: 0.65rem; height: 0.65rem; border-radius: 50%; background: #62d394; } .mal i { background: #ff8a5c; }
.pestanas { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; padding: 0.6rem clamp(1rem, 2.5vw, 1.75rem); }
.pestanas button { min-height: 2.9rem; padding: 0.4rem 0.6rem; border-radius: 0.6rem; background: var(--color-noche); font-size: 0.9688rem; font-weight: 500; line-height: 1.2; cursor: pointer; transition: background-color 0.15s; }
.pestanas button:hover { background: var(--color-cielo-800); } .pestanas [aria-selected="true"], .pestanas [aria-selected="true"]:hover { background: var(--color-sol-claro); color: var(--color-noche); }
.vista { flex: 1; display: flex; flex-direction: column; padding: 1.1rem clamp(1rem, 2.5vw, 1.75rem) 1.25rem; }
.cifras { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
dt { font-size: 0.9375rem; line-height: 1.25; color: var(--color-cielo-100); }
dd { font-size: clamp(1.55rem, 1rem + 2.2vw, 2.9rem); font-weight: 600; line-height: 1.15; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; } dd small { font-size: 0.45em; letter-spacing: 0; }
.generas dd, .sol dd { color: var(--color-sol-claro); } .gastas dd { color: var(--color-cielo-300); }
.grafica { position: relative; flex: 1; min-height: 11rem; margin-top: 1.25rem; border-bottom: 1px solid #52638c; }
.grafica svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
polyline { fill: none; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
.real { stroke: var(--color-sol-claro); stroke-width: 4; } .gasto { stroke: var(--color-cielo-300); stroke-width: 2.5; } .tenue { stroke: #9a9468; stroke-width: 2; stroke-dasharray: 2 7; }
.punto { position: absolute; width: 1.1rem; height: 1.1rem; margin: -0.55rem; border-radius: 50%; background: #fff; border: 4px solid var(--color-sol); box-shadow: 0 0 0 0.5rem rgb(255 216 74 / 0.25); }
.hora { display: flex; align-items: center; gap: 1rem; margin-top: 0.75rem; } .hora span { flex: none; min-width: 6.4rem; font-weight: 500; font-variant-numeric: tabular-nums; } .hora input { min-width: 0; }
.lema { max-width: 30ch; font-size: clamp(1.35rem, 1rem + 1.4vw, 2rem); font-weight: 600; line-height: 1.2; letter-spacing: -0.03em; }
.reglas { margin-top: auto; padding-top: 1.25rem; } .reglas li { display: flex; align-items: center; gap: 0.8rem; min-height: 3.1rem; border-top: 1px solid #33436c; line-height: 1.25; } .reglas span { margin-left: auto; font-size: 0.9375rem; color: var(--color-cielo-100); } .reglas .mal, .reglas .mal span { color: #ffb394; font-weight: 600; }
.resumen { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; } .resumen strong { margin-right: 0.35rem; font-size: clamp(2rem, 1.3rem + 2.4vw, 3.2rem); font-weight: 600; letter-spacing: -0.04em; line-height: 1.1; color: var(--color-sol-claro); }
.resumen button { min-height: 2.75rem; padding: 0 1rem; border-radius: 99px; cursor: pointer; } .resumen [aria-pressed="true"] { background: var(--color-cielo-800); box-shadow: inset 0 0 0 1.5px var(--color-cielo-300); }
.barras { flex: 1; display: flex; align-items: flex-end; gap: clamp(2px, 0.5vw, 6px); min-height: 13rem; margin-top: 1.25rem; } .barras span { flex: 1; border-radius: 3px 3px 0 0; background: var(--color-sol-claro); transform-origin: bottom; animation: crecer 0.6s cubic-bezier(.2,.9,.25,1) calc(var(--i) * 0.35s) backwards; }
@keyframes crecer { from { transform: scaleY(0); } }

/* En el celular del visitante solo se muestra el aviso; en pantallas grandes, un teléfono completo. */
.lado { display: grid; gap: 1rem; align-content: end; }
.reloj, .ahora { display: none; }
.aviso { padding: 0.9rem 1.1rem; border-radius: 1rem; background: #fff; color: var(--color-noche); font-size: 0.9375rem; line-height: 1.35; } .aviso strong { font-weight: 600; } .aviso p { margin-top: 0.2rem; }
.calma { display: none; }
.probar { width: 100%; }
.nota { margin-top: 1.75rem; font-size: 0.9375rem; font-weight: 400; }
.cae-enter-active { transition: translate 0.6s cubic-bezier(.3,1.4,.5,1), opacity 0.25s; } .cae-leave-active { transition: opacity 0.2s; } .cae-enter-from { translate: 0 -2.5rem; opacity: 0; } .cae-leave-to { opacity: 0; }
@media (min-width: 48rem) { .pestanas { grid-template-columns: repeat(4, 1fr); } .grafica { min-height: 15rem; } }
@media (min-width: 64rem) {
  .cabeza { grid-template-columns: 7fr 5fr; gap: 4rem; align-items: end; }
  .escenario { grid-template-columns: minmax(0, 1fr) 16rem; gap: 2.5rem; } .placa { min-height: 39rem; }
  .celular { height: 30rem; padding: 0.55rem; border-radius: 2.4rem; background: var(--color-noche); box-shadow: 0 2rem 3rem -1.25rem rgb(80 56 0 / 0.55); }
  .pantalla { display: flex; flex-direction: column; height: 100%; padding: 1.5rem 0.75rem 1.75rem; border-radius: 1.9rem; background: linear-gradient(var(--color-cielo-700), var(--color-noche-hondo)); color: #fff; text-align: center; }
  .reloj, .ahora { display: block; } .reloj { font-size: 1.375rem; font-weight: 500; } .avisos { flex: 1; margin-top: 1rem; text-align: left; }
  .ahora { font-size: 3.5rem; font-weight: 600; line-height: 1; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; color: var(--color-sol-claro); } .ahora small { display: block; margin-top: 0.6rem; font-size: 0.9375rem; font-weight: 400; line-height: 1.3; letter-spacing: 0; color: #fff; }
  .calma { display: block; background: rgb(255 255 255 / 0.14); color: #fff; }
  .vibra { animation: vibrar 0.5s 0.15s; }
}
@keyframes vibrar { 20%, 60% { rotate: -2.5deg; } 40%, 80% { rotate: 2.5deg; } }
</style>
