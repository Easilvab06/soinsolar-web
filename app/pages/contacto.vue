<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: '/contacto', en: '/contact' } } })
const { t } = useI18n()
usePagina({ titulo: t('contacto.titulo'), descripcion: t('seo.contactoD') })
</script>

<template>
  <div>
    <CabeceraPagina :titulo="t('contacto.titulo')" :bajada="t('contacto.bajada')" foto="/media/proyectos/piedras-tolima/dji-0719.jpg" :hora="16.9" />
    <div class="marco cuerpo">
      <div class="hoja"><FormularioContacto /></div>
      <div class="lado"><h2>{{ t('zonas.titulo') }}</h2><ListaZonas /><a class="boton" :href="whatsapp('')" target="_blank" rel="noopener">WhatsApp</a></div>
    </div>
  </div>
</template>

<style scoped>
.cuerpo { display: grid; gap: 3rem 8%; padding-bottom: clamp(4.5rem, 9vw, 8rem); }
.hoja { position: relative; z-index: 2; margin-top: -2.5rem; padding: clamp(1.5rem, 4vw, 3.5rem); border-radius: 1.75rem; background: #fff; box-shadow: 0 2rem 4.5rem -1.5rem rgb(31 43 78 / 0.42); }
h2 { font-size: clamp(1.9rem, 3vw, 2.75rem); letter-spacing: -0.035em; margin-bottom: 1.75rem; }
.lado .boton { margin-top: 2rem; }
@media (min-width: 64rem) { .cuerpo { grid-template-columns: 1.25fr 1fr; } .lado { padding-top: 4rem; } }
</style>
