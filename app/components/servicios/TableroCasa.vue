<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
// Potencias típicas a 120 V. El circuito indica en qué breaker va cada equipo cuando la carga está repartida.
const EQUIPOS = [
  { id: 'nevera', w: 150, c: 0 }, { id: 'licuadora', w: 500, c: 0 }, { id: 'tv', w: 100, c: 0 }, { id: 'microondas', w: 1200, c: 1 },
  { id: 'freidora', w: 1500, c: 2 }, { id: 'plancha', w: 1200, c: 3 }, { id: 'lavadora', w: 500, c: 3 }, { id: 'secador', w: 1800, c: 4 },
] as const
const LIMITE = 20
const repartido = ref(false)
const usa = ref<Record<string, boolean>>({ nevera: true, tv: true })
const caidos = ref<number[]>([])
const circuitos = computed(() => Array.from({ length: repartido.value ? 5 : 1 }, (_, i) => {
  const suyos = EQUIPOS.filter((e) => !repartido.value || e.c === i)
  return { i, suyos, a: suyos.reduce((s, e) => s + (usa.value[e.id] ? e.w / 120 : 0), 0), caido: caidos.value.includes(i) }
}))
const conLuz = (e: (typeof EQUIPOS)[number]) => !!usa.value[e.id] && !caidos.value.includes(repartido.value ? e.c : 0)
const num = (v: number) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: 1 })
let espera: ReturnType<typeof setTimeout> | undefined
function vigilar() {
  clearTimeout(espera)
  espera = setTimeout(() => { for (const c of circuitos.value) if (c.a > LIMITE && !c.caido) caidos.value.push(c.i) }, 900)
}
function mover(id: string) { usa.value[id] = !usa.value[id]; vigilar() }
function subir(i: number) { caidos.value = caidos.value.filter((x) => x !== i); vigilar() }
function repartir(si: boolean) { repartido.value = si; caidos.value = []; vigilar() }
const aviso = computed(() => {
  const c = circuitos.value.find((x) => x.caido)
  if (c) return t(c.a > LIMITE ? 'tablero.cayo' : 'tablero.listo', { a: num(c.a) })
  if (circuitos.value.some((x) => x.a > LIMITE)) return t('tablero.pasado')
  return t(repartido.value ? 'tablero.bien' : 'tablero.normal')
})
onBeforeUnmount(() => clearTimeout(espera))
</script>

<template>
  <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-tablero">
    <div class="marco">
      <h2 id="t-tablero" class="titulo-panel max-w-[17ch]">{{ t('tablero.titulo') }}</h2>
      <p class="mt-3 max-w-2xl text-lg text-cielo-100">{{ t('tablero.bajada') }}</p>
      <div class="mt-10 grid gap-8 lg:grid-cols-[6fr_7fr] lg:gap-14">
        <div class="caja" :class="{ corte: caidos.length }">
          <div class="puerta">
            <div class="breakers" :class="{ muchos: repartido }">
              <div v-for="c in circuitos" :key="`${repartido}${c.i}`" class="grid justify-items-center gap-2">
                <button type="button" class="breaker" :class="{ caido: c.caido, caliente: c.a > LIMITE && !c.caido }" :disabled="!c.caido" :aria-label="c.caido ? t('tablero.subir', { n: c.i + 1 }) : t('tablero.arriba', { n: c.i + 1 })" @click="subir(c.i)"><span class="palanca" /><b>20 A</b></button>
                <span class="text-[0.9375rem] font-semibold text-noche tabular-nums">{{ num(c.a) }} A</span>
                <span class="medida" aria-hidden="true"><i :class="{ rojo: c.a > LIMITE }" :style="{ height: `${Math.min(100, c.a / LIMITE * 100)}%` }" /></span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div class="grid grid-cols-2 gap-1 rounded-full bg-noche p-1" role="group" :aria-label="t('tablero.modo')">
            <button v-for="si in [false, true]" :key="`${si}`" type="button" :aria-pressed="repartido === si" class="min-h-12 cursor-pointer rounded-full px-3 leading-tight font-semibold transition-colors" :class="repartido === si ? 'bg-white text-noche' : 'hover:bg-cielo-800'" @click="repartir(si)">{{ t(si ? 'tablero.varios' : 'tablero.uno') }}</button>
          </div>
          <p class="mt-5 min-h-[4.8em] text-lg md:min-h-[3.2em]" aria-live="polite">{{ aviso }}</p>
          <ul class="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
            <li v-for="e in EQUIPOS" :key="e.id"><button type="button" class="equipo" :class="{ luz: conLuz(e), sin: usa[e.id] && !conLuz(e) }" :aria-pressed="!!usa[e.id]" @click="mover(e.id)"><span class="bombillo" aria-hidden="true" /><span class="leading-tight font-semibold">{{ t(`tablero.e.${e.id}`) }}</span><span class="text-[0.9375rem]">{{ num(e.w) }} W</span></button></li>
          </ul>
          <p class="mt-6 text-sm text-cielo-200">{{ t('tablero.nota') }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.caja { display: grid; padding: clamp(1rem, 3vw, 1.75rem); border-radius: 1.25rem; background: #8f9bb0; box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.5), inset 0 -4px 0 rgb(0 0 0 / 0.25); min-height: 27.5rem; }
.puerta { height: 100%; display: grid; place-items: center; padding: 1.5rem 0.75rem; border-radius: 0.6rem; background: #dfe5ee; box-shadow: inset 0 3px 10px rgb(21 30 57 / 0.3); }
.breakers { display: flex; justify-content: center; gap: clamp(0.4rem, 1.6vw, 1.1rem); }
.breaker { position: relative; width: 8rem; aspect-ratio: 1 / 2.1; border-radius: 0.5rem; background: linear-gradient(90deg, #1a2137, #37415e 45%, #1a2137); }
.muchos .breaker { width: clamp(2.8rem, 6vw, 4.2rem); }
.breaker b { position: absolute; inset: auto 0 9%; text-align: center; font-size: 0.875rem; font-weight: 600; color: #fff; }
.palanca { position: absolute; left: 26%; right: 26%; top: 13%; height: 30%; border-radius: 0.3rem; background: linear-gradient(#fff, #c9d2e0); box-shadow: 0 5px 0 #0f1428; transition: top 0.12s cubic-bezier(0.5, 0, 1, 0.5), background-color 0.1s; }
.caido { cursor: pointer; } .caido .palanca { top: 42%; background: #ff6a4d; box-shadow: 0 -5px 0 #0f1428; }
.breaker:focus-visible { outline-color: var(--color-cielo); }
.medida { position: relative; width: 0.8rem; height: 4.5rem; border-radius: 9px; background: #b8c3d4; overflow: hidden; }
.medida i { position: absolute; inset: auto 0 0; background: #2f8f5b; transition: height 0.4s; } .medida i.rojo { background: #d6402a; }
.equipo { position: relative; display: flex; flex-direction: column; justify-content: flex-end; gap: 0.15rem; width: 100%; min-height: 7rem; padding: 0.9rem 1rem; border-radius: 1rem; text-align: left; background: var(--color-noche); cursor: pointer; transition: background-color 0.2s, color 0.2s; }
.equipo:hover { background: var(--color-cielo-800); }
.bombillo { position: absolute; top: 0.9rem; right: 0.9rem; width: 0.85rem; height: 0.85rem; border-radius: 50%; background: #55638a; }
.luz { background: var(--color-sol); color: var(--color-noche); } .luz:hover { background: var(--color-sol-claro); } .luz .bombillo { background: #fff; box-shadow: 0 0 0 0.25rem rgb(255 255 255 / 0.45); }
.sin { box-shadow: inset 0 0 0 2px #ff8f77; } .sin .bombillo { background: #ff6a4d; }
@media (prefers-reduced-motion: no-preference) { .caliente { animation: temblar 0.12s linear infinite; } .corte { animation: golpe 0.25s; } }
@keyframes temblar { 25% { translate: 1px 0; } 75% { translate: -1px 0; } }
@keyframes golpe { 30% { translate: 0 5px; } }
</style>
