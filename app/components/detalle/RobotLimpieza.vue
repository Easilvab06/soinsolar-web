<script setup lang="ts">
// Datos de la ficha del fabricante: https://www.solarcleano.com/products/remote-solarcleano-f1
const { t } = useI18n()
const publico = usePublico()
const F = '/media/servicios-imagenes/mantenimiento/solarcleano-f1/'
const CIFRAS = ['velocidad', 'jornada', 'salto'] as const
const VENTAJAS = [['frente', 'control'], ['cepillo', 'cepillos'], ['perfil', 'cuidado']] as const
const CERDAS = [['azul', '0% 0%'], ['amarilla', '100% 0%'], ['verde', '0% 100%'], ['roja', '100% 100%']] as const
const cerdas = `url("${publico(`${F}cerdas.jpg`)}")`
</script>

<template>
  <section class="robot sobre-oscuro" aria-labelledby="t-robot">
    <div class="frente">
      <NuxtImg format="webp" :src="`${F}portada.jpg`" :alt="t('robot.foto')" width="1600" height="1067" fit="cover" sizes="xs:420px sm:768px lg:1440px" loading="lazy" />
      <div class="intro"><h2 id="t-robot">{{ t('robot.titulo') }}</h2><p>{{ t('robot.bajada') }}</p></div>
    </div>
    <dl class="cifras"><div v-for="c in CIFRAS" :key="c"><dt>{{ t(`robot.${c}T`) }}</dt><dd>{{ t(`robot.${c}`) }}</dd></div></dl>
    <ul class="ventajas">
      <li v-for="[foto, v] in VENTAJAS" :key="v">
        <NuxtImg format="webp" :src="`${F}${foto}.jpg`" alt="" width="720" height="480" fit="cover" sizes="xs:420px sm:640px" loading="lazy" />
        <h3>{{ t(`robot.${v}`) }}</h3><p>{{ t(`robot.${v}T`) }}</p>
      </li>
    </ul>
    <div class="suciedad">
      <h3>{{ t('robot.cerdas') }}</h3>
      <ul><li v-for="[c, pos] in CERDAS" :key="c"><span class="muestra" :style="{ backgroundImage: cerdas, backgroundPosition: pos }" /><div><strong>{{ t(`robot.${c}`) }}</strong><p>{{ t(`robot.${c}T`) }}</p></div></li></ul>
    </div>
    <p class="fuente">{{ t('robot.fuente') }} <a href="https://www.solarcleano.com/products/remote-solarcleano-f1" target="_blank" rel="noopener">SolarCleano</a></p>
  </section>
</template>

<style scoped>
.robot { --aire: clamp(1.4rem, 4vw, 3.5rem); overflow: hidden; border-radius: 1.5rem; background: var(--color-noche-hondo); color: #fff; }
.frente { position: relative; isolation: isolate; }
.frente img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
.intro { padding: 1.75rem var(--aire) 0; }
h2 { max-width: 15ch; font-size: clamp(2.1rem, 1.2rem + 3.2vw, 4rem); line-height: 1.03; letter-spacing: -0.04em; }
.intro p { margin-top: 1rem; max-width: 34rem; font-size: clamp(1.0625rem, 1rem + 0.3vw, 1.25rem); }
.cifras { display: grid; gap: 1.75rem; padding: 2.5rem var(--aire); }
.cifras div { display: flex; flex-direction: column-reverse; justify-content: flex-end; }
.cifras dd { color: var(--color-sol-claro); font-size: clamp(2.3rem, 1.6rem + 2.2vw, 3.6rem); font-weight: 600; line-height: 1.05; letter-spacing: -0.04em; }
.cifras dt { margin-top: 0.4rem; max-width: 18rem; }
.ventajas { display: grid; gap: 2.25rem 1.25rem; padding-inline: var(--aire); }
.ventajas img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 1rem; }
h3 { font-size: 1.375rem; }
.ventajas h3 { margin-top: 1.1rem; }
.ventajas p { margin-top: 0.45rem; color: #d5deee; }
.suciedad { margin: clamp(2.5rem, 5vw, 4rem) var(--aire) 0; padding-top: 2.25rem; border-top: 1px solid rgb(255 255 255 / 0.2); }
.suciedad ul { display: grid; gap: 1.25rem; margin-top: 1.5rem; }
.suciedad li { display: flex; gap: 1rem; align-items: center; }
.muestra { flex: none; width: 4.5rem; height: 4.5rem; border-radius: 1rem; background-size: 200% 200%; }
.suciedad strong { font-weight: 600; } .suciedad p { font-size: 0.9375rem; line-height: 1.4; color: #d5deee; }
.fuente { padding: 2.25rem var(--aire); font-size: 0.875rem; color: #b9c6de; } .fuente a { text-decoration: underline; text-underline-offset: 0.2em; }
@media (min-width: 40rem) { .cifras, .ventajas { grid-template-columns: repeat(3, 1fr); } .suciedad ul { grid-template-columns: 1fr 1fr; } }
@media (min-width: 64rem) {
  .frente img { aspect-ratio: 16 / 9; }
  .frente::after { content: ''; position: absolute; z-index: 0; inset: 0; background: linear-gradient(to top, var(--color-noche-hondo), rgb(21 30 57 / 0.78) 30%, transparent 68%); }
  .intro { position: absolute; z-index: 1; inset: auto 0 0; padding-bottom: 0.5rem; display: grid; grid-template-columns: 1.2fr 1fr; gap: 3rem; align-items: end; }
  .suciedad ul { grid-template-columns: repeat(4, 1fr); } .suciedad li { align-items: flex-start; flex-direction: column; }
  .muestra { width: 100%; height: 6rem; }
}
</style>
