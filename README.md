# Sitio web de Soinsolar

Nuxt 4 con el contenido en archivos Markdown. Las páginas se generan como HTML estático; solo el formulario de contacto y las fotos que se piden al navegar usan el servidor.

## Ver el sitio en tu computador

Necesitas [Node.js](https://nodejs.org) 22.18 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Los cambios en `content/` se ven al guardar.

## Agregar un proyecto

1. Guarda las fotos en `public/media/proyectos/nombre-del-proyecto/`, en JPG y de hasta 2.000 px de ancho. Usa nombres sin espacios ni tildes.
2. Crea `content/es/proyectos/nombre-del-proyecto.md`:

```markdown
---
titulo: Proyecto Solar Ejemplo
slug: nombre-del-proyecto
url: /proyectos/nombre-del-proyecto
orden: 0
categorias:
  - inyeccion-a-la-red
ciudad: Pereira
departamento: Risaralda
kwp: 72.89
paneles: 113
panel_w: 645
ahorro_mensual_cop: 8000000
imagen: /media/proyectos/nombre-del-proyecto/01.jpg
galeria:
  - /media/proyectos/nombre-del-proyecto/01.jpg
  - /media/proyectos/nombre-del-proyecto/02.jpg
seo_descripcion: Una frase que resuma el proyecto para Google.
---

Texto del proyecto. Se pueden usar **negritas**, listas y enlaces.
```

- **Si no tienes un dato, borra esa línea.** No escribas 0: el sitio lo rechaza y lo que falta no se muestra.
- Los números van sin puntos de miles y con punto decimal: `72.89`, `8000000`.
- `orden`: el número menor sale primero. Para poner uno antes que todos, usa `0`, luego `-1`, y así.
- `categorias`: `inyeccion-a-la-red`, `autonomos`, `hibridos`, `bombeo`, `iluminacion`, `electricos`, `estaciones-de-carga`.
- También puedes usar `lugar`, `cliente`, `aliado`, `baterias_kwh` y `co2_toneladas`.

**Versión en inglés (opcional):** crea el archivo en `content/en/proyectos/`, con `url: /en/projects/...`, y enlaza las dos: en cada archivo, `traduccion:` lleva el `slug` del otro.

El listado, los filtros y el mapa del sitio se actualizan solos al compilar.

## Agregar una noticia

Crea `content/es/noticias/titulo-de-la-noticia.md`:

```markdown
---
titulo: Título de la noticia
slug: titulo-de-la-noticia
url: /noticias/titulo-de-la-noticia
orden: 0
fecha: "2027-01-15"
imagen: /media/noticias/foto.jpg
seo_descripcion: Una frase que resuma la noticia.
---

Texto de la noticia.
```

En inglés: `content/en/noticias/`, con `url: /en/blog/...`.

## Otros textos

| Qué | Dónde |
|---|---|
| Menú, botones, portada, formulario | `i18n/locales/es.json` y `en.json` |
| Misión, visión y valores | `content/es/nosotros.yml` y `content/en/nosotros.yml` |
| Equipo | `content/es/equipo.yml` |
| Fotos y paneles de movilidad eléctrica | `app/components/movilidad/`; los textos, en `movilidad` dentro de `i18n/locales/` |
| Paneles interactivos de los demás servicios | `app/components/servicios/`; qué panel va en cada página, en `app/utils/panelesServicio.ts`; los textos, en `i18n/locales/servicios.es.json` y `servicios.en.json` |
| Guía de cada servicio (qué es, cuándo sirve, pasos y palabras) | `guia`, al inicio de cada archivo de `content/es/servicios` y `content/en/servicios` |
| Clientes | `content/clientes.yml` |
| Teléfonos por zona y WhatsApp | `app/utils/contacto.ts` |
| Proyectos destacados de la portada | `app/components/ProyectosEscala.vue` |

### Fotos del equipo

Usa fotos con fondo gris claro y liso, en `public/media/paginas/equipo-de-trabajo/`. Después de agregar o cambiar una, ejecuta `npm run siluetas`: crea la silueta que permite pintar de amarillo solo el fondo al pasar el mouse.

## Correo del formulario

Copia `.env.example` como `.env` y complétalo. En el servidor, define esas mismas variables en el panel del alojamiento. **Nunca subas `.env` a un repositorio.**

| Variable | Qué es |
|---|---|
| `NUXT_CORREO_HOST` | Servidor SMTP de tu proveedor de correo |
| `NUXT_CORREO_PUERTO` | 587, o 465 con SSL |
| `NUXT_CORREO_USUARIO` y `NUXT_CORREO_CLAVE` | Cuenta que envía. En Gmail, una contraseña de aplicación |
| `NUXT_CORREO_REMITENTE` | Dirección que aparece como remitente; normalmente la misma cuenta |
| `NUXT_CORREO_DESTINO` | Dónde llegan los mensajes |

Si faltan, el formulario avisa a la persona y le ofrece WhatsApp.

## Publicar

El alojamiento debe poder ejecutar **Node.js 22.18 o superior**; uno que solo sirva archivos no alcanza para el formulario ni para las fotos.

```bash
npm ci
npm run build
npm run probar
node --env-file=.env .output/server/index.mjs
```

`npm run probar` revisa que cada dirección del sitio anterior siga funcionando o redirija. No publiques si termina con fallos.

El sitio queda en el puerto 3000 (se cambia con la variable `PORT`). Delante va un proxy con HTTPS, como Nginx, Caddy o el del alojamiento, que debe enviar las cabeceras `X-Forwarded-For`, `X-Forwarded-Proto` y `X-Forwarded-Host` con los valores reales y no con los que mande el visitante: el límite de envíos del formulario depende de ellas. Ese límite vive en memoria, así que usa un solo proceso.

**Orden sugerido para el cambio:**

1. Publica en una dirección de prueba y prueba el formulario con el correo real.
2. Ejecuta `node scripts/probar-direcciones.ts https://direccion-de-prueba`.
3. Guarda una copia del sitio anterior y no lo borres todavía.
4. Cambia el DNS de `soinsolar.com`.
5. En Google Search Console, envía `https://soinsolar.com/sitemap.xml`.

Para publicar un cambio de contenido, repite `npm run build` y reinicia el servidor.

## Versión en GitHub Pages

Cada `git push` a `main` publica una copia en https://easilvab06.github.io/soinsolar-web/ (`.github/workflows/paginas.yml`). Para compilarla en tu computador, `npm run paginas`: queda en `dist/public`.

Es una versión sin servidor: el formulario de contacto abre WhatsApp con el mensaje escrito y no hay redirecciones de direcciones antiguas. Si cambias el nombre del repositorio, cambia `BASE` en `nuxt.config.ts`.

## Direcciones del sitio anterior

`redirecciones.json` tiene las que cambiaron (301). Puedes agregar líneas a mano. `npm run redirecciones` lo reescribe desde la migración.

## Migración

> **Cuidado:** `npm run migrar` y `node scripts/migrar.ts extraer` **borran y vuelven a crear** los proyectos, noticias, servicios y páginas de `content/`. No los uses después de editar contenido a mano.

`migracion/informe.csv` tiene una fila por cada dirección encontrada en el sitio anterior.
