<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()
const publico = usePublico()
const es404 = computed(() => error.statusCode === 404)
useSeoMeta({ title: () => t(es404.value ? 'error.t404' : 'error.t500'), robots: 'noindex' })
const ir = (a: string) => clearError({ redirect: a })
</script>

<template>
  <UApp><NuxtLayout name="default">
    <CabeceraPagina :titulo="t(es404 ? 'error.t404' : 'error.t500')" :bajada="t(es404 ? 'error.x404' : 'error.x500')">
      <ul>
        <li><a class="boton" :href="publico(localePath('/'))" @click.prevent="ir(localePath('/'))">{{ t('error.inicio') }}</a></li>
        <li v-for="n in (['proyectos', 'servicios', 'contacto'] as const)" :key="n"><a class="boton boton-linea" :href="publico(localePath(n))" @click.prevent="ir(localePath(n))">{{ t(`nav.${n}`) }}</a></li>
      </ul>
    </CabeceraPagina>
  </NuxtLayout></UApp>
</template>

<style scoped>ul { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }</style>
