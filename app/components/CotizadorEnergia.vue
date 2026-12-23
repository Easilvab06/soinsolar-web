<script setup lang="ts">
const { t } = useI18n()
const TIPOS = ['casa', 'empresa', 'finca', 'cargador'] as const
const tipo = ref<(typeof TIPOS)[number] | ''>('')
const factura = ref('')
const depto = ref('')
const nombre = ref('')
const intento = ref(false)
const formulario = useTemplateRef('formulario')

// El departamento se recuerda: el teléfono de la zona queda listo en la próxima visita.
const activo = ref(false)
onMounted(() => { activo.value = true; try { const d = localStorage.getItem('depto'); if (d && DEPARTAMENTOS.includes(d)) depto.value = d } catch { /* sin almacenamiento */ } })
watch(depto, (d) => { try { localStorage.setItem('depto', d) } catch { /* sin almacenamiento */ } })

const zona = computed(() => (depto.value ? zonaDe(depto.value) : null))
const pesos = (n: number) => `$${n.toLocaleString('es-CO')}`
function alEscribir(e: Event) {
  const n = Number((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 11))
  factura.value = n ? pesos(n) : ''
  ;(e.target as HTMLInputElement).value = factura.value
}
const faltan = computed(() => ({ tipo: !tipo.value, departamento: !depto.value, nombre: nombre.value.trim().length < 2 }))
const muestra = (k: keyof typeof faltan.value) => intento.value && faltan.value[k]

async function enviar() {
  intento.value = true
  if (Object.values(faltan.value).some(Boolean)) {
    await nextTick()
    formulario.value?.querySelector<HTMLElement>('[aria-invalid="true"], .tipos.mal input')?.focus()
    return
  }
  const partes = [t('cotizador.mensaje.hola', { nombre: nombre.value.trim() }), t(`cotizador.mensaje.${tipo.value}`, { depto: depto.value })]
  if (factura.value) partes.push(t('cotizador.mensaje.factura', { valor: factura.value }))
  window.open(whatsapp(partes.join(' ')), '_blank', 'noopener')
}
</script>

<template>
  <form ref="formulario" method="post" novalidate @submit.prevent="enviar">
    <fieldset class="tipos" :class="{ mal: muestra('tipo') }" :aria-describedby="muestra('tipo') ? 'e-tipo' : undefined">
      <legend>{{ t('cotizador.tipo') }}</legend>
      <div class="opciones"><label v-for="x in TIPOS" :key="x"><input v-model="tipo" type="radio" name="tipo" :value="x" required><span>{{ t(`cotizador.tipos.${x}`) }}</span></label></div>
      <p v-if="muestra('tipo')" id="e-tipo" class="error">{{ t('cotizador.falta.tipo') }}</p>
    </fieldset>
    <div>
      <label for="c-factura">{{ t('cotizador.factura') }}</label>
      <input id="c-factura" :value="factura" class="campo" inputmode="numeric" autocomplete="off" placeholder="$450.000" aria-describedby="a-factura" @input="alEscribir">
      <p id="a-factura" class="ayuda">{{ t('cotizador.facturaAyuda') }}</p>
    </div>
    <div class="par">
      <div>
        <label for="c-depto">{{ t('cotizador.departamento') }}</label>
        <select id="c-depto" v-model="depto" class="campo" required :aria-invalid="muestra('departamento')" :aria-describedby="muestra('departamento') ? 'e-depto' : undefined"><option value="" disabled>{{ t('contacto.elige') }}</option><option v-for="d in DEPARTAMENTOS" :key="d">{{ d }}</option></select>
        <p v-if="muestra('departamento')" id="e-depto" class="error">{{ t('cotizador.falta.departamento') }}</p>
      </div>
      <div>
        <label for="c-nombre">{{ t('cotizador.nombre') }}</label>
        <input id="c-nombre" v-model="nombre" class="campo" autocomplete="given-name" maxlength="80" required :aria-invalid="muestra('nombre')" :aria-describedby="muestra('nombre') ? 'e-nombre' : undefined">
        <p v-if="muestra('nombre')" id="e-nombre" class="error">{{ t('cotizador.falta.nombre') }}</p>
      </div>
    </div>
    <button type="submit" class="boton" :disabled="!activo">{{ t('cotizador.enviar') }}</button>
    <p v-if="zona" class="llamar" aria-live="polite">{{ t('cotizador.llamar') }} <a class="enlace" :href="telefono(zona.tel)">{{ zona.tel }}</a></p>
  </form>
</template>

<style scoped>
form { display: grid; gap: 1.4rem; padding: clamp(1.5rem, 3vw, 2.5rem); border-radius: 1.25rem; background: #fff; color: var(--color-noche); }
:focus-visible { outline-color: var(--color-cielo) !important; }
label, legend { font-weight: 600; }
.campo { margin-top: 0.35rem; }
.opciones { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr)); gap: 0.5rem; margin-top: 0.5rem; }
.opciones label { position: relative; }
.opciones input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.opciones span { display: grid; place-items: center; min-height: 3rem; border-radius: 0.5rem; box-shadow: inset 0 0 0 1.5px #6b7896; font-weight: 500; }
.opciones input:checked + span { background: var(--color-sol); box-shadow: inset 0 0 0 2px var(--color-noche); font-weight: 650; }
.opciones input:focus-visible + span { outline: 3px solid var(--color-cielo); outline-offset: 2px; }
.mal .opciones span { box-shadow: inset 0 0 0 2px #b3261e; }
.ayuda { margin-top: 0.3rem; font-size: 0.9375rem; }
.error { margin-top: 0.35rem; }
.par { display: grid; gap: 1.4rem; }
.boton { justify-self: start; cursor: pointer; }
.llamar a { font-size: 1.125rem; }
@media (min-width: 40rem) { .par { grid-template-columns: 1fr 1fr; } }
</style>
