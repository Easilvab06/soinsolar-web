// Reilumina la foto de portada según la hora: cielo, luz sobre el terreno y paneles encendidos.
// Dibuja solo cuando algo cambia; no hay bucle de animación permanente.

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 uRes, uSol;
uniform vec4 uFoto, uUv;
uniform float uHor, uAlt, uPot;
uniform sampler2D uImg, uMask;

float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y);
}
float nubes(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*ruido(p); p=p*2.03+7.1; a*=.5; } return s; }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float dia = smoothstep(0., .6, uAlt);
  float alba = exp(-pow(uAlt/.34, 2.));
  float dx = (p.x - uSol.x) / uRes.x;
  float lado = exp(-abs(dx) * 1.7);
  float k = clamp(p.y / uHor, 0., 1.);

  // Cielo
  vec3 cenit = mix(vec3(.10,.145,.30), vec3(.105,.305,.60), dia);
  vec3 bajoAlba = mix(vec3(.42,.36,.50), vec3(.98,.60,.32), lado);
  vec3 bajo = mix(bajoAlba, vec3(.60,.79,.93), smoothstep(.10,.75,uAlt));
  vec3 cielo = mix(cenit, bajo, pow(k, mix(3.2, 8., dia)));
  // Las nubes son lo más costoso: solo se calculan donde hay cielo.
  float n = p.y < uHor*1.08 ? nubes(vec2(p.x/uHor*1.5, p.y/uHor*5.5) + 3.) : 0.;
  float velo = smoothstep(.50,.80,n) * smoothstep(.72,.98,k);
  cielo = mix(cielo, mix(mix(vec3(.50,.38,.48), vec3(1.,.70,.46), lado), vec3(.95,.97,1.), dia), velo * .42);
  float d = distance(p, uSol) / uHor;
  cielo += mix(vec3(1.,.50,.18), vec3(1.,.86,.55), dia) * (exp(-d*7.5)*.30 + exp(-d*15.)*.40);

  // Foto, en luz lineal
  vec2 q = (p - uFoto.xy) / uFoto.zw;
  vec2 uv = uUv.xy + clamp(q, 0., 1.) * uUv.zw;
  vec3 c = pow(texture2D(uImg, uv).rgb, vec3(2.2));
  float lum = dot(c, vec3(.2126,.7152,.0722));
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  float techo = smoothstep(.22,.55,lum) * (1. - smoothstep(.12,.42,(mx-mn)/max(mx,.001)));

  vec3 ambiente = mix(vec3(.10,.14,.30), vec3(.40,.45,.54), dia);
  vec3 directa = mix(vec3(1.,.44,.15), vec3(1.,.96,.88), smoothstep(.05,.65,uAlt)) * smoothstep(-.03,.55,uAlt) * .66;
  c *= ambiente + directa * mix(.55 + 1.5*lado, 1., dia);
  c += techo * vec3(1.,.46,.17) * alba * lado*lado * smoothstep(0.,.22,uAlt) * .42;

  // Los paneles se encienden según la potencia
  vec4 m = texture2D(uMask, uv);
  // Con brillo suave: son grandes y deben seguir viéndose sus celdas.
  c = mix(c, c*1.15 + vec3(.95,.58,.02) * (.004 + lum*.3) * uPot, m.r);
  c += vec3(.95,.55,.05) * m.g * (1. - m.r) * uPot * uPot * .06;

  c = pow(clamp(c, 0., 1.), vec3(1./2.2));
  // Bruma del horizonte: une el terreno lejano con el cielo
  float lejos = 1. - smoothstep(0., .17, q.y);
  c = mix(c, bajo, lejos*lejos*.82);
  float enFoto = smoothstep(0., .035, q.y);
  vec3 col = mix(cielo, c, enFoto);
  gl_FragColor = vec4(col + (azar(p) - .5) / 128., 1.);
}`

// Filas de paneles visibles en la foto (medidas sobre 1260 × 709 px).
const PANELES = [
  [[564, 243], [590, 237], [1008, 508], [985, 522]],
  [[338, 38], [355, 35], [492, 132], [475, 140]],
  [[170, 52], [190, 48], [242, 105], [222, 112]],
  [[237, 122], [257, 118], [295, 155], [270, 163]],
] as const

function mascara() {
  const cv = document.createElement('canvas')
  // A un cuarto del tamaño: la máscara es difusa y así cuesta 16 veces menos.
  cv.width = 360; cv.height = 203
  const x = cv.getContext('2d')!
  x.fillStyle = '#000'; x.fillRect(0, 0, 360, 203)
  x.scale(360 / 1260, 203 / 709)
  x.globalCompositeOperation = 'lighter'
  const trazar = () => PANELES.forEach((g) => { x.beginPath(); g.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill() })
  x.fillStyle = '#f00'; trazar()
  // Resplandor alrededor, en el canal verde. Con sombra porque Safari no tiene ctx.filter.
  x.shadowColor = '#0f0'; x.shadowBlur = 11.5; x.shadowOffsetX = 3000 * 360 / 1260 // las sombras ignoran la escala
  x.translate(-3000, 0); x.fillStyle = '#0f0'; trazar()
  return cv
}

export interface Escena { cielo: number; foto: { y: number; alto: number }; ancho: number; alto: number; posX: number; posY: number; sol: { x: number; y: number }; altura: number; potencia: number }

/** Cede el hilo principal para que la página siga respondiendo mientras se prepara el efecto. */
const ceder = () => new Promise<void>((listo) => { setTimeout(listo, 0) })

export async function crearLuz(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const compilar = (tipo: number, src: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  // La tarjeta compila en segundo plano; preguntar antes de tiempo bloquearía la página.
  const paralelo = gl.getExtension('KHR_parallel_shader_compile')
  for (let i = 0; paralelo && i < 200 && !gl.getProgramParameter(prog, paralelo.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 25))
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('Luz solar:', gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)

  const textura = (unidad: number, fuente: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unidad)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v)
  }
  const razon = img.naturalWidth / img.naturalHeight
  // La foto se decodifica fuera del hilo principal.
  const mapa = await createImageBitmap(img).catch(() => img)
  await ceder()
  textura(0, mapa)
  if ('close' in mapa) mapa.close()
  await ceder()
  textura(1, mascara())
  await ceder()
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const L = { res: u('uRes'), sol: u('uSol'), foto: u('uFoto'), uv: u('uUv'), hor: u('uHor'), alt: u('uAlt'), pot: u('uPot') }
  gl.uniform1i(u('uImg'), 0); gl.uniform1i(u('uMask'), 1)

  return {
    dibujar(e: Escena) {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      const w = Math.round(e.ancho * dpr); const h = Math.round(e.alto * dpr)
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
      // Mismo encuadre que object-fit: cover; object-position: posX posY
      const caja = e.ancho / e.foto.alto
      const du = Math.min(1, caja / razon); const dv = Math.min(1, razon / caja)
      gl.uniform2f(L.res, w, h)
      gl.uniform2f(L.sol, e.sol.x * dpr, e.sol.y * dpr)
      gl.uniform4f(L.foto, 0, e.foto.y * dpr, w, e.foto.alto * dpr)
      gl.uniform4f(L.uv, (1 - du) * e.posX, (1 - dv) * e.posY, du, dv)
      gl.uniform1f(L.hor, e.cielo * dpr); gl.uniform1f(L.alt, e.altura); gl.uniform1f(L.pot, e.potencia)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    soltar() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
