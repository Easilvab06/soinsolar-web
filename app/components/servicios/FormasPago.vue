<script setup lang="ts">
const { t } = useI18n()
const FORMAS = ['compra', 'credito', 'ppa'] as const
const FILAS = ['pone', 'pagas', 'inicial'] as const
</script>

<template>
  <section class="marco pt-20 lg:pt-32" aria-labelledby="t-pago">
    <h2 id="t-pago" class="titulo-panel">{{ t('pago.titulo') }}</h2>
    <div class="mt-9 grid gap-4 lg:grid-cols-3">
      <article v-for="f in FORMAS" :key="f" class="flex flex-col rounded-3xl p-7 lg:p-9" :class="f === 'compra' ? 'bg-sol' : 'bg-bruma'">
        <h3 class="text-3xl tracking-tight">{{ t(`pago.${f}.titulo`) }}</h3>
        <dl class="mt-7 grid gap-5">
          <div v-for="k in FILAS" :key="k"><dt class="text-[0.9375rem]">{{ t(`pago.${k}`) }}</dt><dd class="text-xl leading-snug font-medium tracking-tight">{{ t(`pago.${f}.${k}`) }}</dd></div>
        </dl>
      </article>
    </div>
  </section>
</template>
