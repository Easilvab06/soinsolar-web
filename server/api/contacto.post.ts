import nodemailer from 'nodemailer'
import { esquemaContacto } from '#shared/contacto'

const MINIMO_MS = 3000 // nadie llena el formulario en menos de 3 segundos

export default defineEventHandler(async (event) => {
  const origen = getHeader(event, 'origin')
  if (origen && new URL(origen).host !== getRequestURL(event, { xForwardedHost: true }).host) throw createError({ statusCode: 403, message: 'Origen no permitido' })

  const cuerpo = await readBody(event).catch(() => null)
  if (!cuerpo || typeof cuerpo !== 'object') throw createError({ statusCode: 400, message: 'Solicitud no válida' })

  // Trampas para robots: responden igual que un envío correcto, para no darles pistas.
  if (cuerpo.sitio_web || !(Number(cuerpo.duracion) >= MINIMO_MS)) return { ok: true }

  const datos = esquemaContacto.safeParse(cuerpo)
  if (!datos.success) {
    throw createError({ statusCode: 422, message: 'Datos no válidos', data: Object.fromEntries(datos.error.issues.map((i) => [String(i.path[0]), i.message])) })
  }
  if (superaLimite(getRequestIP(event, { xForwardedFor: true }) ?? 'desconocida')) throw createError({ statusCode: 429, message: 'Demasiados envíos' })

  const { correo } = useRuntimeConfig(event)
  if (!correo.host || !correo.destino || !correo.remitente) {
    console.error('Contacto: faltan variables NUXT_CORREO_HOST, NUXT_CORREO_DESTINO o NUXT_CORREO_REMITENTE')
    throw createError({ statusCode: 503, message: 'Correo sin configurar' })
  }
  const puerto = Number(correo.puerto) || 587
  const envio = nodemailer.createTransport({
    host: correo.host, port: puerto, secure: puerto === 465,
    auth: correo.usuario ? { user: correo.usuario, pass: correo.clave } : undefined,
    connectionTimeout: 10_000, socketTimeout: 15_000,
  })
  const { nombre, telefono, email, servicio } = datos.data
  try {
    await envio.sendMail({
      from: { name: 'Sitio web Soinsolar', address: correo.remitente },
      to: correo.destino,
      replyTo: { name: nombre, address: email },
      subject: `Contacto web: ${servicio}`,
      text: `Nombre: ${nombre}\nTeléfono: ${telefono}\nCorreo: ${email}\nServicio: ${servicio}\nAceptó los términos: sí`,
    })
  } catch (e) {
    console.error('Contacto: no se pudo enviar el correo:', (e as Error).message)
    throw createError({ statusCode: 502, message: 'No se pudo enviar' })
  }
  return { ok: true }
})
