<script setup lang="ts">
/** Explica el servicio en palabras simples: cuándo sirve, cómo se trabaja y qué significan los términos. Los textos están en `guia`, en cada archivo de content. */
const { guia, dentro = false } = defineProps<{ guia: { sirve: string[]; pasos?: string[]; palabras?: { palabra: string; significa: string }[] }; dentro?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <div class="guia" :class="{ marco: !dentro, sola: !dentro }">
    <section>
      <h2>{{ t('guia.sirve') }}</h2>
      <ul><li v-for="s in guia.sirve" :key="s">{{ s }}</li></ul>
    </section>
    <section v-if="guia.pasos?.length">
      <h2>{{ t('guia.pasos') }}</h2>
      <ol><li v-for="p in guia.pasos" :key="p">{{ p }}</li></ol>
    </section>
    <section v-if="guia.palabras?.length" class="palabras" :class="{ ancha: guia.pasos?.length }">
      <h2>{{ t('guia.palabras') }}</h2>
      <dl><div v-for="p in guia.palabras" :key="p.palabra"><dt>{{ p.palabra }}</dt><dd>{{ p.significa }}</dd></div></dl>
    </section>
  </div>
</template>

<style scoped>
.guia { display: grid; gap: 3rem; }
.sola { padding-block: clamp(3.5rem, 7vw, 6rem) clamp(1rem, 2vw, 2rem); }
h2 { margin-bottom: 1.5rem; font-size: clamp(1.7rem, 2.6vw, 2.3rem); letter-spacing: -0.035em; }
ul, ol { display: grid; gap: 1.1rem; font-size: 1.1875rem; line-height: 1.45; }
li { position: relative; padding-left: 2.75rem; text-wrap: pretty; }
ul li::before { content: ''; position: absolute; left: 0.1rem; top: 0.2rem; width: 1.4rem; height: 1.4rem; border-radius: 50%; background: var(--color-sol) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231f2b4e' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 12.5 3.4 3.4L17 9'/%3E%3C/svg%3E") center / 100%; }
/* Los pasos van unidos por un cable: son un recorrido. */
ol { counter-reset: paso; }
ol li { counter-increment: paso; min-height: 2rem; }
ol li::before { content: counter(paso); position: absolute; z-index: 1; left: 0; top: -0.1rem; display: grid; place-items: center; width: 1.9rem; height: 1.9rem; border-radius: 50%; background: var(--color-noche); color: #fff; font-size: 1rem; font-weight: 600; }
ol li:not(:last-child)::after { content: ''; position: absolute; left: 0.875rem; top: 1rem; bottom: -1.6rem; width: 0.15rem; background: var(--color-sol); }
.palabras { padding: clamp(1.5rem, 3vw, 2.5rem); border-radius: 1.5rem; background: var(--color-bruma); }
.palabras h2 { font-size: 1.375rem; letter-spacing: -0.02em; margin-bottom: 1.25rem; }
dl { display: grid; gap: 1.25rem 2.5rem; }
dt { font-weight: 600; } dd { margin-top: 0.2rem; line-height: 1.5; text-wrap: pretty; }
@media (min-width: 48rem) {
  .guia { grid-template-columns: 1fr 1fr; column-gap: clamp(2.5rem, 6vw, 6rem); align-items: start; }
  .ancha { grid-column: 1 / -1; } .ancha dl { grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
}
</style>
