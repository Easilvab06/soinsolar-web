<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: '/proyectos', en: '/projects' } } })
const { t } = useI18n()
usePagina({ titulo: t('nav.proyectos'), descripcion: t('seo.proyectosD') })
</script>

<template><div><CabeceraPagina :titulo="t('proyectos.todos')" foto="/media/proyectos/cars-cucuta/005.jpg" :hora="12" /><ListadoProyectos /></div></template>
