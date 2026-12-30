<script setup lang="ts">
const { t } = useI18n()
const CAPAS = ['marco', 'vidrio', 'eva', 'celdas', 'eva2', 'lamina', 'caja'] as const
const LISTA = ['marco', 'vidrio', 'eva', 'celdas', 'lamina', 'caja'] as const
const abre = ref(70)
const activa = ref<(typeof LISTA)[number]>('celdas')
const marcada = (c: string) => c === activa.value || (c === 'eva2' && activa.value === 'eva')
function elegir(c: (typeof LISTA)[number]) { activa.value = c; if (abre.value < 35) abre.value = 70 }
</script>

<template>
  <section class="fondo overflow-hidden py-20 lg:py-28" aria-labelledby="t-capas">
    <div class="marco grid gap-x-16 gap-y-8 lg:grid-cols-[7fr_5fr] lg:items-center">
      <div class="lg:col-start-2 lg:row-start-1 lg:self-end">
        <h2 id="t-capas" class="titulo-panel">{{ t('capas.titulo') }}</h2>
        <p class="mt-3 text-lg">{{ t('capas.bajada') }}</p>
      </div>
      <div class="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <div class="escena" :style="{ '--s': abre / 100 }" aria-hidden="true">
          <div class="pila"><div v-for="(c, i) in CAPAS" :key="c" class="capa" :class="[c === 'eva2' ? 'eva' : c, { on: marcada(c) }]" :style="{ '--z': 3 - i }" /></div>
        </div>
        <label class="mx-auto block max-w-md"><span class="flex justify-between font-medium"><span>{{ t('capas.junto') }}</span><span>{{ t('capas.separado') }}</span></span>
          <input v-model.number="abre" type="range" min="0" max="100" class="cable solar" :style="{ '--p': abre / 100 }" :aria-label="t('capas.separar')" :aria-valuetext="`${abre} %`"></label>
      </div>
      <ol class="divide-y divide-cielo-300 border-y border-cielo-300 lg:col-start-2 lg:row-start-2 lg:self-start">
        <li v-for="c in LISTA" :key="c">
          <h3><button :id="`capa-${c}`" type="button" class="flex min-h-14 w-full cursor-pointer items-center gap-4 text-left text-xl" :aria-expanded="activa === c" :aria-controls="`capa-t-${c}`" @click="elegir(c)"><span class="muestra" :class="c" />{{ t(`capas.c.${c}`) }}</button></h3>
          <div :id="`capa-t-${c}`" role="region" :aria-labelledby="`capa-${c}`" class="grid transition-[grid-template-rows,visibility] duration-300" :class="activa === c ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'"><div class="overflow-hidden"><p class="pb-4 pl-12 text-lg leading-snug">{{ t(`capas.t.${c}`) }}</p></div></div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.fondo { background: linear-gradient(160deg, #dceaf8, #bdd7f1); }
.escena { height: clamp(27rem, 62vw, 40rem); display: grid; place-items: center; perspective: 1500px; }
.pila { position: relative; width: clamp(9.5rem, 24vw, 16rem); aspect-ratio: 1 / 1.75; transform-style: preserve-3d; transform: rotateX(62deg) rotateZ(-42deg); }
.capa { position: absolute; inset: 0; border-radius: 4px; transform: translateZ(calc(var(--z) * var(--s) * clamp(3.4rem, 7.4vw, 5.2rem) + var(--z) * 2px)); transition: transform 0.25s ease-out, filter 0.25s, box-shadow 0.25s; }
.capa.on { box-shadow: 0 0 0 4px var(--color-sol); filter: brightness(1.12); }
.marco.capa { width: auto; margin: 0; border: 9px solid #c3ccd9; border-image: linear-gradient(120deg, #f4f7fb, #93a0b5 45%, #dbe2ec) 1; }
.vidrio { background: linear-gradient(125deg, rgb(255 255 255 / 0.75), rgb(160 205 240 / 0.28) 38%, rgb(255 255 255 / 0.55) 55%, rgb(160 205 240 / 0.3)); box-shadow: inset 0 0 0 1.5px #fff; }
.eva { background: rgb(255 255 255 / 0.42); box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.9); }
.celdas { --c: #17244c; background:
  linear-gradient(#eef3f9 0 0) center / 100% 5px no-repeat,
  repeating-linear-gradient(90deg, #cfd9ea 0 1.5px, transparent 1.5px calc(100% / 6)),
  repeating-linear-gradient(#cfd9ea 0 1.5px, transparent 1.5px calc(100% / 20)),
  repeating-linear-gradient(90deg, rgb(143 170 220 / 0.45) 0 1px, transparent 1px calc(100% / 30)), linear-gradient(140deg, #23366f, var(--c) 60%); }
.lamina { background: linear-gradient(130deg, #fff, #dfe6ef); }
.caja.capa { inset: 40% 36% 48%; background: linear-gradient(#39425c, #151e39); border-radius: 5px; }
.muestra { flex: none; width: 2rem; height: 2rem; border-radius: 0.5rem; }
.muestra.marco { width: 2rem; margin: 0; border: 6px solid #93a0b5; } .muestra.vidrio, .muestra.eva { box-shadow: inset 0 0 0 1.5px #7f9cc0; } .muestra.eva { background: #fff; } .muestra.lamina { box-shadow: inset 0 0 0 1.5px #b4c1d4; } .muestra.caja { background: #151e39; }
.muestra.celdas { background: linear-gradient(#cfd9ea 0 0) center / 100% 1.5px no-repeat, linear-gradient(#cfd9ea 0 0) center / 1.5px 100% no-repeat, #17244c; }
</style>
