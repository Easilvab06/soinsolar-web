<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const P = '/media/proyectos/arboles-solares/'
const FOTOS = [`${P}2021-06-12-17-45-34.jpg`, `${P}2021-06-12-12-05-58.jpg`, `${P}2021-06-12-09-40-50.jpg`]
const n = ref(6)
// 300 W por panel, 4,5 horas de sol y 30 % de pérdidas; un celular pide unos 18 Wh por carga completa.
const celulares = computed(() => Math.round((n.value * 300 * 4.5 * 0.7) / 18 / 10) * 10)
const num = (v: number) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO')
// Cada rama nace del tronco y termina en un panel. Orden: del centro hacia afuera.
const RAMAS = [[300, 92, 0], [196, 132, -12], [404, 132, 12], [104, 196, -20], [496, 196, 20], [300, 184, 0], [198, 232, -14], [402, 232, 14], [70, 288, -24], [530, 288, 24]] as const
const celdas = [[-46, 0, 46, 0], [-15, -24, -15, 24], [15, -24, 15, 24]] as const
</script>

<template>
  <section class="prado overflow-hidden pt-20 lg:pt-28" aria-labelledby="t-arbol">
    <div class="marco grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div class="lg:pb-28">
        <h2 id="t-arbol" class="titulo-panel">{{ t('arbol.titulo') }}</h2>
        <p class="mt-3 max-w-xl text-lg">{{ t('arbol.bajada') }}</p>
        <label class="mt-9 block max-w-xl"><span class="flex justify-between font-medium"><span>{{ t('arbol.paneles') }}</span><output class="tabular-nums">{{ n }}</output></span>
          <input v-model.number="n" type="range" min="1" max="10" step="1" class="cable solar mt-2" :style="{ '--p': (n - 1) / 9 }"></label>
        <div aria-live="polite"><p class="mt-6 text-[clamp(4rem,2rem+8vw,8.5rem)] leading-none font-semibold tracking-tighter tabular-nums">{{ num(celulares) }}</p><p class="mt-2 max-w-md text-xl leading-snug">{{ t('arbol.frase') }}</p></div>
        <a class="boton mt-8" :href="whatsapp(t('arbol.mensaje'))" target="_blank" rel="noopener">{{ t('arbol.pedir') }}</a>
        <p class="mt-6 max-w-xl text-sm">{{ t('arbol.nota') }}</p>
      </div>
      <svg viewBox="0 0 600 640" class="block w-full self-end" role="img" :aria-label="t('arbol.dibujo', { n })">
        <path d="M282 640Q290 520 288 430 286 372 300 330 314 372 312 430 310 520 322 640Z" fill="#6b4a38" />
        <g v-for="([x, y, g], i) in RAMAS" :key="i" class="rama" :class="{ on: i < n }" :style="{ '--i': i % 5 }">
          <path :d="`M300 ${420 - (i % 3) * 26} Q${300 + (x - 300) * 0.35} ${y + 110} ${x} ${y + 8}`" fill="none" stroke="#6b4a38" stroke-width="11" stroke-linecap="round" />
          <g v-for="k in 4" :key="k" class="flor"><path :d="`M${x - 58 + k * 23} ${y + 18}v${34 + ((i * 7 + k * 13) % 5) * 11}`" stroke="#e0218a" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 10" /></g>
          <g :transform="`translate(${x} ${y}) rotate(${g})`"><rect x="-62" y="-32" width="124" height="64" rx="4" fill="#1b2a55" stroke="#f4f7fb" stroke-width="5" /><line v-for="(l, j) in celdas" :key="j" :x1="l[0] * 1.25" :y1="l[1] * 1.15" :x2="l[2] * 1.25" :y2="l[3] * 1.15" stroke="#6d89c6" stroke-width="2" /></g>
        </g>
        <path d="M176 566H424V640H176Z" fill="#e7dfc9" /><path d="M160 552H440V574H160Z" fill="#f7f1df" />
      </svg>
    </div>
    <div class="bg-white"><div class="marco py-16 lg:py-24">
      <h3 class="text-[clamp(1.6rem,2.6vw,2.3rem)] tracking-tight">{{ t('arbol.fotos') }}</h3>
      <ul class="mt-6 grid gap-3 md:grid-cols-3 md:gap-4"><li v-for="(f, i) in FOTOS" :key="f" :class="i === 0 && 'md:col-span-2 md:row-span-2'"><NuxtImg format="webp" :src="f" :alt="t(`arbol.alt${i + 1}`)" width="1280" height="720" sizes="xs:420px md:900px" loading="lazy" class="size-full rounded-3xl object-cover" /></li></ul>
    </div></div>
  </section>
</template>

<style scoped>
.prado { background: linear-gradient(#cfe5f8, #e4f1dc 70%, #cfe4b8 70.1%); }
.prado > .bg-white { position: relative; }
.rama { opacity: 0; scale: 0.4; transform-origin: 300px 400px; transition: opacity 0.2s, scale 0.55s cubic-bezier(0.3, 1.35, 0.5, 1); transition-delay: calc(var(--i) * 25ms); }
.rama.on { opacity: 1; scale: 1; }
</style>
