<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: '/servicios', en: '/services' } } })
const { t } = useI18n()
usePagina({ titulo: t('nav.servicios'), descripcion: t('seo.serviciosD') })
</script>

<template><div><CabeceraPagina :titulo="t('servicios.titulo')" foto="/media/proyectos/tomaticos/dji-0900.jpg" :hora="8.8" /><ServiciosLista mosaico /></div></template>
