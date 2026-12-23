<script setup lang="ts">
import { SERVICIOS_FORM, esquemaContacto } from '#shared/contacto'

const { t } = useI18n()
const localePath = useLocalePath()
const idioma = useIdioma()
const { estatico } = useRuntimeConfig().public
const vacio = () => ({ nombre: '', telefono: '', email: '', servicio: '', acepta: false, sitio_web: '' })
const datos = reactive(vacio())
const errores = ref<Record<string, string>>({})
const estado = ref<'listo' | 'enviando' | 'enviado'>('listo')
const aviso = ref('')
const formulario = useTemplateRef('formulario')
const gracias = useTemplateRef('gracias')
let inicio = 0
// Sin esto, un envío antes de cargar el código mandaría los datos en la dirección de la página.
const activo = ref(false)
onMounted(() => { inicio = Date.now(); activo.value = true })

function validar() {
  const r = esquemaContacto.safeParse(datos)
  errores.value = r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]).reverse())
  return r.success
}
const revisar = (k: string) => { if (errores.value[k]) validar() }
async function marcar() {
  aviso.value = t('contacto.revisa')
  await nextTick()
  formulario.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}
async function enviar() {
  aviso.value = ''
  if (!validar()) return marcar()
  // Sin servidor no hay correo: el mensaje queda escrito en WhatsApp y la persona lo envía.
  if (estatico) {
    const { nombre, telefono, email, servicio } = datos
    window.open(whatsapp(t('contacto.mensaje', { nombre: nombre.trim(), servicio: t(`formServicios.${servicio}`), telefono: telefono.trim(), email: email.trim() })), '_blank', 'noopener')
    return
  }
  estado.value = 'enviando'
  try {
    await $fetch('/api/contacto', { method: 'POST', body: { ...datos, duracion: Date.now() - inicio } })
    estado.value = 'enviado'
    Object.assign(datos, vacio())
    await nextTick(); gracias.value?.focus()
  } catch (e: any) {
    estado.value = 'listo'
    if (e?.statusCode === 422 && e.data?.data) { errores.value = e.data.data; return marcar() }
    aviso.value = t(e?.statusCode === 429 ? 'errores.limite' : 'errores.envio')
  }
}
const campos = [['nombre', 'text', 'name'], ['telefono', 'tel', 'tel'], ['email', 'email', 'email']] as const
const terminos = computed(() => (idioma.value === 'en' ? '/en/terms-and-conditions' : '/terminos-y-condiciones'))
</script>

<template>
  <div v-if="estado === 'enviado'" ref="gracias" class="gracias" tabindex="-1">
    <h2>{{ t('contacto.enviado') }}</h2>
    <p>{{ t('contacto.enviadoTexto') }}</p>
    <button type="button" class="enlace" @click="estado = 'listo'">{{ t('contacto.otro') }}</button>
  </div>
  <form v-else ref="formulario" method="post" novalidate @submit.prevent="enviar">
    <div v-for="[k, tipo, auto] in campos" :key="k">
      <label :for="`f-${k}`">{{ t(`contacto.${k}`) }}</label>
      <input :id="`f-${k}`" v-model="datos[k]" class="campo" :type="tipo" :name="k" :autocomplete="auto" required :aria-invalid="!!errores[k]" :aria-describedby="errores[k] ? `e-${k}` : undefined" @input="revisar(k)">
      <p v-if="errores[k]" :id="`e-${k}`" class="error">{{ t(errores[k]!) }}</p>
    </div>
    <div>
      <label for="f-servicio">{{ t('contacto.servicio') }}</label>
      <select id="f-servicio" v-model="datos.servicio" class="campo" name="servicio" required :aria-invalid="!!errores.servicio" :aria-describedby="errores.servicio ? 'e-servicio' : undefined" @change="revisar('servicio')">
        <option value="" disabled>{{ t('contacto.elige') }}</option><option v-for="s in SERVICIOS_FORM" :key="s" :value="s">{{ t(`formServicios.${s}`) }}</option>
      </select>
      <p v-if="errores.servicio" id="e-servicio" class="error">{{ t(errores.servicio) }}</p>
    </div>
    <!-- Trampa para robots: las personas no lo ven ni lo alcanzan con el teclado. -->
    <div class="trampa" aria-hidden="true"><label for="f-web">Sitio web</label><input id="f-web" v-model="datos.sitio_web" name="sitio_web" tabindex="-1" autocomplete="off"></div>
    <div>
      <div class="acepta">
        <input id="f-acepta" v-model="datos.acepta" type="checkbox" name="acepta" required :aria-invalid="!!errores.acepta" :aria-describedby="errores.acepta ? 'e-acepta' : undefined" @change="revisar('acepta')">
        <label for="f-acepta">{{ t('contacto.acepto') }} <NuxtLink class="enlace" :to="terminos" target="_blank">{{ t('contacto.terminos') }}</NuxtLink></label>
      </div>
      <p v-if="errores.acepta" id="e-acepta" class="error">{{ t(errores.acepta) }}</p>
    </div>
    <p role="alert" class="error">{{ aviso }}</p>
    <button type="submit" class="boton" :disabled="!activo || estado === 'enviando'">{{ estado === 'enviando' ? t('contacto.enviando') : t(estatico ? 'contacto.enviarWhatsapp' : 'contacto.enviar') }}</button>
  </form>
</template>

<style scoped>
form { display: grid; gap: 1.4rem; }
label { font-weight: 600; }
.campo { margin-top: 0.35rem; }
.acepta { display: flex; gap: 0.75rem; align-items: start; }
.acepta label { font-weight: 400; }
.acepta input { width: 1.5rem; height: 1.5rem; flex: none; accent-color: var(--color-noche); }
.acepta input[aria-invalid="true"] { outline: 2px solid #b3261e; outline-offset: 2px; }
.error { margin-top: 0.35rem; }
[role="alert"]:empty { display: none; }
.boton { justify-self: start; cursor: pointer; }
.boton:disabled { opacity: 0.7; cursor: progress; }
.trampa { position: absolute; left: -200vw; }
.gracias { padding: 2rem; background: var(--color-bruma); }
.gracias p { margin: 0.75rem 0 1.25rem; } .gracias button { cursor: pointer; }
</style>
