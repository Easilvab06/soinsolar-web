<script setup lang="ts">
const { t } = useI18n()
// Puntos medidos sobre la foto, en porcentaje.
const PUNTOS = [
  { id: 'techo', x: 87, y: 76 }, { id: 'sol', x: 64, y: 39 }, { id: 'sombra', x: 32.5, y: 45 }, { id: 'acceso', x: 75, y: 51.5 }, { id: 'red', x: 68.5, y: 82 },
] as const
const vistos = ref<string[]>([])
const activo = ref<string>()
const listo = computed(() => vistos.value.length === PUNTOS.length)
function ver(id: string) { activo.value = id; if (!vistos.value.includes(id)) vistos.value.push(id) }
function reiniciar() { vistos.value = []; activo.value = undefined }

const LLEVAR = ['factura', 'techo', 'tablero', 'plan', 'permiso'] as const
const tiene = ref<string[]>([])
const mensaje = computed(() => [t('visita.hola'), tiene.value.length ? t('visita.tengo', { lista: tiene.value.map((k) => t(`visita.corto.${k}`)).join(', ') }) : ''].filter(Boolean).join(' '))
</script>

<template>
  <div>
    <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-visita">
      <div class="marco">
        <h2 id="t-visita" class="titulo-panel">{{ t('visita.titulo') }}</h2>
        <p class="mt-3 max-w-2xl text-lg text-cielo-100">{{ t('visita.bajada') }}</p>
        <div class="mt-10 grid items-start gap-8 lg:grid-cols-[7fr_5fr] lg:gap-0">
          <div class="relative overflow-hidden rounded-3xl">
            <NuxtImg format="webp" src="/media/proyectos/monte-verde/img-20240817-wa0024.jpg" :alt="t('visita.foto')" width="1440" height="1080" sizes="xs:420px md:768px lg:1024px" loading="lazy" class="block w-full" />
            <button
              v-for="(p, i) in PUNTOS" :key="p.id" type="button" class="punto" :class="{ visto: vistos.includes(p.id), activo: activo === p.id }" :style="{ left: `${p.x}%`, top: `${p.y}%`, '--i': i }"
              :aria-label="t(`visita.p.${p.id}.que`)" :aria-pressed="vistos.includes(p.id)" @click="ver(p.id)"
            ><svg v-if="vistos.includes(p.id)" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4.5 4.5L19 7" /></svg><span v-else class="text-lg leading-none">?</span></button>
          </div>
          <div class="hoja" aria-live="polite">
            <p class="text-2xl font-semibold tracking-tight">{{ t('visita.informe') }}</p>
            <p class="mt-1">{{ t('visita.avance', { n: vistos.length, total: PUNTOS.length }) }}</p>
            <ol class="mt-5 divide-y divide-cielo-200 border-y border-cielo-200">
              <li v-for="p in PUNTOS" :key="p.id" class="min-h-[4.6rem] py-3.5"><template v-if="vistos.includes(p.id)"><h3 class="escrito text-lg">{{ t(`visita.p.${p.id}.que`) }}</h3><p class="escrito mt-1 leading-snug">{{ t(`visita.p.${p.id}.por`) }}</p></template><span v-else class="hueco" aria-hidden="true" /></li>
            </ol>
            <div v-if="listo" class="mt-5"><p class="escrito text-lg leading-snug font-semibold">{{ t('visita.listo') }}</p><button type="button" class="enlace mt-3 cursor-pointer" @click="reiniciar">{{ t('visita.otra') }}</button></div>
          </div>
        </div>
      </div>
    </section>
    <section class="bg-sol py-20 lg:py-28" aria-labelledby="t-preparar">
      <div class="marco grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div><h2 id="t-preparar" class="titulo-panel">{{ t('visita.preparar') }}</h2><p class="mt-3 text-lg">{{ t('visita.prepararT') }}</p></div>
        <div>
          <ul class="divide-y divide-noche/25 border-y border-noche/25">
            <li v-for="k in LLEVAR" :key="k"><label class="flex cursor-pointer items-start gap-4 py-4"><input v-model="tiene" type="checkbox" :value="k" class="casilla"><span><span class="block text-xl leading-snug font-semibold tracking-tight">{{ t(`visita.llevar.${k}`) }}</span><span class="mt-0.5 block">{{ t(`visita.llevarT.${k}`) }}</span></span></label></li>
          </ul>
          <a class="boton mt-8 !bg-noche !text-white" :href="whatsapp(mensaje)" target="_blank" rel="noopener">{{ t('visita.pedir') }}</a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.punto { position: absolute; display: grid; place-items: center; width: 2.9rem; height: 2.9rem; margin: -1.45rem; border-radius: 50%; background: var(--color-sol-claro); color: var(--color-noche); font-weight: 700; box-shadow: 0 0 0 4px var(--color-noche-hondo); cursor: pointer; transition: scale 0.25s, background-color 0.2s; }
.visto { background: #fff; } .activo { scale: 1.18; }
.hoja { position: relative; z-index: 1; padding: clamp(1.5rem, 3vw, 2.25rem); background: #fff; color: var(--color-noche); border-radius: 0.4rem; box-shadow: 0 1.5rem 3rem rgb(0 0 0 / 0.35); }
.hoja :focus-visible { outline-color: var(--color-cielo); }
.hueco { display: block; margin-top: 0.4rem; width: 62%; height: 0.7rem; border-radius: 9px; background: var(--color-cielo-100); box-shadow: 0 1.25rem 0 -0.06rem var(--color-bruma); }
.casilla { appearance: none; flex: none; width: 2rem; height: 2rem; margin-top: 0.1rem; border: 2.5px solid var(--color-noche); border-radius: 0.5rem; cursor: pointer; }
.casilla:checked { background: var(--color-noche) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffd84a' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 13 4.5 4.5L19 7'/%3E%3C/svg%3E") center / 78% no-repeat; }
@media (min-width: 64rem) { .hoja { margin: 3rem 0 0 -1.75rem; rotate: 1.2deg; } }
@media (prefers-reduced-motion: no-preference) {
  .punto:not(.visto) { animation: latir 2.4s ease-in-out infinite; animation-delay: calc(var(--i) * 0.3s); }
  .escrito { animation: escribir 0.55s steps(24) both; } p.escrito { animation-delay: 0.25s; }
}
@keyframes latir { 50% { box-shadow: 0 0 0 4px var(--color-noche-hondo), 0 0 0 13px rgb(255 216 74 / 0.35); } }
@keyframes escribir { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
</style>
