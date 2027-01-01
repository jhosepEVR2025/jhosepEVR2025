// Lee datos.json y vuelve a crear los dibujos y el README.
// Se usa así: node crear.js
const fs = require('fs')
const path = require('path')

const USUARIO = 'jhosepEVR2025'
const datos = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos.json'), 'utf8'))
const carpeta = path.join(__dirname, 'imagenes')

const limpio = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const guardar = (nombre, svg) => fs.writeFileSync(path.join(carpeta, nombre), svg)

// Números al azar que siempre salen iguales
function azar(semilla) {
  let s = semilla
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

// Los tres colores del banner: cuarto dorado, commits verdes y pantalla azul.
// El segundo de cada par es su versión más clara.
const COLORES = [['#ffae3b', '#ffe0a0'], ['#39d353', '#9df5b4'], ['#6d97ff', '#c9d6ff']]

// Mezcla dos colores: 0 es el primero y 1 el segundo
function mezcla(a, b, t) {
  const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
  const [x, y] = [n(a), n(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

// Color según la posición: 0 es dorado, 0.5 es verde y 1 es azul. Devuelve el normal y el claro.
function color(p) {
  const q = Math.min(0.9999, Math.max(0, p)) * 2, i = Math.floor(q)
  return [0, 1].map(k => mezcla(COLORES[i][k], COLORES[i + 1][k], q - i))
}

const LETRA = `font-family="'Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif" font-weight="700"`

// Lenguajes como cuadritos de contribuciones: cada fila se estira para quedar completa
function lenguajes(lista) {
  const ancho = 900, hueco = 10, alto = 70
  const largo = t => t.length * 17 + 62
  const total = lista.reduce((s, t) => s + largo(t) + hueco, 0)
  const cuantas = Math.max(1, Math.ceil(total / (ancho + hueco)))
  const filas = [[]]
  let usado = 0
  for (const t of lista) {
    if (usado + largo(t) / 2 > total / cuantas && filas.length < cuantas) { filas.push([]); usado = 0 }
    filas[filas.length - 1].push(t)
    usado += largo(t) + hueco
  }

  const tonos = [0.20, 0.41, 0.29, 0.51]
  const h = filas.length * (alto + hueco) - hueco
  let s = '', n = 0
  filas.forEach((fila, f) => {
    const extra = (ancho - hueco * (fila.length - 1) - fila.reduce((a, t) => a + largo(t), 0)) / fila.length
    let x = 0
    for (const t of fila) {
      const w = largo(t) + extra, y = f * (alto + hueco), espera = ((x + w / 2) / ancho * 1.6 + f * 0.25 - 8).toFixed(2), [tono] = color((x + w / 2) / ancho)
      const caja = `x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${alto}" rx="12"`
      s += `<rect ${caja} fill="#0c141d"/><rect ${caja} fill="${tono}" fill-opacity="${tonos[n++ % 4]}" stroke="${tono}" stroke-opacity=".5" stroke-width="1.5"/><rect class="b" style="animation-delay:${espera}s" ${caja} fill="${tono}" fill-opacity=".42"/>` +
        `<text x="${(x + w / 2).toFixed(1)}" y="${y + alto / 2 + 1}" ${LETRA} font-size="${Math.min(30, (w - 24) / (t.length * 0.58)).toFixed(1)}" fill="#fff" text-anchor="middle" dominant-baseline="central">${limpio(t)}</text>\n`
      x += w + hueco
    }
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${ancho + 2} ${h + 2}" role="img" aria-label="${limpio(lista.join(', '))}">
<style>
.b{opacity:0;animation:b 8s ease-in-out infinite}@keyframes b{0%,22%,100%{opacity:0}9%{opacity:1}}</style>
${s}</svg>
`
}

// Cuadritos que caen de una sección a la siguiente
function caida(turno) {
  const r = azar(31 + turno * 7)
  let s = ''
  for (let i = 0; i < 20; i++) {
    const x = 60 + r() * 780, lado = 6 + r() * 9, tono = color(x / 900)[r() < 0.33 ? 1 : 0]
    const espera = (-(i + r()) * 0.25).toFixed(2)
    s += `<g class="c" style="animation-delay:${espera}s;--g:${(r() * 300 - 150).toFixed(0)}deg"><rect x="${x.toFixed(1)}" y="0" width="${lado.toFixed(1)}" height="${lado.toFixed(1)}" rx="2.5" fill="${tono}"/></g>\n`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 64">
<style>
.c{opacity:0;animation:c 5s cubic-bezier(.45,.1,.75,.7) infinite}.c rect{transform-box:fill-box;transform-origin:center;animation:g 5s linear infinite}
@keyframes c{0%{opacity:0;transform:translateY(-16px)}8%{opacity:1}32%{opacity:1}42%,100%{opacity:0;transform:translateY(66px)}}
@keyframes g{to{transform:rotate(360deg)}}
</style>
${s}</svg>
`
}

// Letras de 5 x 7 cuadritos
const PIXEL = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '11111 00100 00100 00100 00100 00100 11111', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  ' ': '00000 00000 00000 00000 00000 00000 00000'
}

// Cuadritos de contribuciones que escriben una palabra, con el personaje saludando al costado.
// saludo.webp es una tira de 32 dibujos que se pasan uno por uno.
function cuadritos(palabra) {
  const letras = [...palabra.toUpperCase()].filter(l => PIXEL[l])
  const usados = letras.length * 6 - 1
  const columnas = Math.max(47, usados) + 19, filas = 11, paso = 17, sube = 44
  const inicio = Math.max(2, Math.floor((columnas - 17 - usados) / 2))
  const pinta = (c, t) => t ? `fill="${color((c - inicio) / usados)[t > 2 ? 1 : 0]}"` : `fill="${color((c - inicio) / usados)[0]}" fill-opacity=".68"`
  const r = azar(77)
  let fondo = '', letra = ''

  for (let c = 0; c < columnas; c++) for (let f = 0; f < filas; f++) {
    const k = c - inicio, l = letras[Math.floor(k / 6)]
    const prendido = k >= 0 && l && k % 6 < 5 && f > 1 && f < 9 && PIXEL[l].split(' ')[f - 2][k % 6] === '1'
    const sitio = `x="${c * paso + 14}" y="${f * paso + 14}" width="14" height="14" rx="3"`
    if (prendido) letra += `<rect class="l" ${sitio} ${pinta(c, Math.floor(r() * 4))} style="animation-delay:${(c * 0.045 + r() * 0.25 - 7).toFixed(2)}s"/>`
    else if (r() < 0.13) fondo += `<rect class="b" ${sitio} fill="${color((c - inicio) / usados)[0]}" fill-opacity="${r() < 0.6 ? 0.28 : 0.45}" style="animation-delay:${(-r() * 5).toFixed(2)}s"/>`
  }

  const w = columnas * paso + 25, h = filas * paso + 25
  const alto = h + sube - 2, largo = alto * 390 / 360
  const tira = fs.readFileSync(path.join(carpeta, 'saludo.webp')).toString('base64')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-sube} ${w} ${h + sube}" role="img" aria-label="${limpio(palabra)}">
<style>
rect{transform-box:fill-box;transform-origin:center}
.l{animation:l 9s infinite}.b{animation:b 5s ease-in-out infinite}.o{animation:o 9s linear infinite}
@keyframes l{0%,2%{opacity:0;transform:translateY(-46px) scale(.3)}8%{opacity:1;transform:translateY(0) scale(1.25)}11%,44%{opacity:1;transform:none}47%{transform:translateY(-6px) scale(1.15)}50%,84%{opacity:1;transform:none}91%,100%{opacity:0;transform:translateY(34px) scale(.3)}}
@keyframes b{50%{opacity:.25}}
.s{animation:s 3.2s steps(32) infinite}
@keyframes s{to{transform:translateX(${(-largo * 32).toFixed(1)}px)}}
@keyframes o{0%,24%{transform:translateX(-220px)}48%,100%{transform:translateX(${w + 40}px)}}
</style>
<defs><pattern id="p" x="14" y="14" width="${paso}" height="${paso}" patternUnits="userSpaceOnUse"><rect width="14" height="14" rx="3" fill="#161d29"/></pattern>
<linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="c"><rect width="${w}" height="${h}" rx="18"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="#0b111b"/><rect x="14" y="14" width="${columnas * paso - 1}" height="${filas * paso - 1}" fill="url(#p)"/>
${fondo}
${letra}
<rect class="o" width="180" height="${h}" fill="url(#g)"/></g>
<svg x="${(w - largo - 8).toFixed(1)}" y="${-sube}" width="${largo.toFixed(1)}" height="${alto}"><image class="s" width="${(largo * 32).toFixed(1)}" height="${alto}" href="data:image/webp;base64,${tira}"/></svg>
</svg>
`
}

// Número que sale del nombre: el mismo nombre siempre da el mismo dibujo
function semilla(nombre) {
  let n = 7
  for (const l of nombre) n = (n * 31 + l.codePointAt(0)) % 2147483647
  return n || 7
}

// Sello de un proyecto: cuadritos que se reflejan a los dos lados
function sello(repo, [tono, claro]) {
  const r = azar(semilla(repo))
  for (let i = 0; i < 5; i++) r()
  const lado = 7, paso = 15, tonos = [`fill="${tono}" fill-opacity=".68"`, `fill="${tono}"`, `fill="${claro}"`]
  let s = ''
  for (let f = 0; f < lado; f++) for (let c = 0; c < 4; c++) {
    const prendido = r() < 0.3 + c * 0.12, color = prendido ? tonos[Math.floor(r() * 3)] : `fill="${tono}" fill-opacity=".1"`
    for (const x of new Set([c, lado - 1 - c])) s += `<rect x="${13 + x * paso}" y="${13 + f * paso}" width="12.5" height="12.5" rx="3" ${color}/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
<rect width="128" height="128" rx="24" fill="#0c1422"/><rect width="128" height="128" rx="24" fill="${tono}" fill-opacity=".09"/>${s}
</svg>
`
}

// Ciudad de cubos al costado de la lista: cada proyecto es una torre
function ciudad(proyectos) {
  const ancho = 180, alto = Math.max(proyectos.length * 64 + 38, 240)
  const lado = Math.max(4, Math.ceil(Math.sqrt(proyectos.length + 3)))
  const l = 172 / (lado * 1.732), a = l * 0.866
  const maximo = Math.max(3, Math.min(9, Math.floor((alto * 0.76 - lado * l) / l)))
  const r = azar(19)
  const sitios = []
  for (let i = 0; i < lado; i++) for (let j = 0; j < lado; j++) sitios.push({ i, j, pisos: r() < 0.45 ? 1 : 0, orden: r() })
  const torres = [...sitios].sort((p, q) => p.orden - q.orden)
  proyectos.forEach((p, n) => { torres[n].pisos = 2 + semilla(p.repo) % (maximo - 1); torres[n].tono = COLORES[n % 3] })

  const P = (...v) => v.map(([x, y]) => `${(x * a).toFixed(1)} ${(y * l).toFixed(1)}`).join('L')
  const cubo = `<path d="M${P([0, 0], [-1, -0.5], [-1, -1.5], [0, -1])}z" fill="currentColor"/><path d="M${P([0, 0], [-1, -0.5], [-1, -1.5], [0, -1])}z" fill="#050a14" opacity=".42"/>` +
    `<path d="M${P([0, 0], [1, -0.5], [1, -1.5], [0, -1])}z" fill="currentColor"/><path d="M${P([0, 0], [1, -0.5], [1, -1.5], [0, -1])}z" fill="#050a14" opacity=".7"/>` +
    `<path d="M${P([0, -1], [-1, -1.5], [0, -2], [1, -1.5])}z"/>`

  let s = ''
  for (let n = 0; n < 13; n++) {
    const t = 5 + r() * 7
    s += `<g class="ll" style="animation-delay:${(-r() * 9).toFixed(2)}s"><rect x="${(8 + r() * 156).toFixed(1)}" y="0" width="${t.toFixed(1)}" height="${t.toFixed(1)}" rx="2" fill="${COLORES[n % 3][r() < 0.4 ? 1 : 0]}"/></g>\n`
  }
  sitios.sort((p, q) => p.i + p.j - q.i - q.j).forEach(({ i, j, pisos, tono }) => {
    const x = (ancho / 2 + (i - j) * a).toFixed(1), y = alto - 4 - (2 * lado - 2 - i - j) * l / 2
    const espera = (-r() * 10).toFixed(2), [base, claro] = tono || ['#2b3a5c', '#3d5080']
    s += `<g color="${base}" fill="${claro}">`
    s += `<path transform="translate(${x} ${y.toFixed(1)})" d="M${P([0, 0], [-1, -0.5], [0, -1], [1, -0.5])}z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-opacity=".3"/>`
    for (let k = 0; k < pisos; k++) {
      const clase = tono && k === pisos - 1 ? 'u2' : tono && k === pisos - 2 ? 'u1' : ''
      const pieza = `<use href="#q" x="${x}" y="${(y - k * l).toFixed(1)}"/>`
      s += clase ? `<g class="${clase}" style="animation-delay:${espera}s">${pieza}</g>` : pieza
    }
    s += '</g>\n'
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}">
<style>
.ll{opacity:0;animation:ll 9s linear infinite}.ll rect{transform-box:fill-box;transform-origin:center;animation:g 6s linear infinite}
.u1{animation:u1 10s cubic-bezier(.5,0,.8,.6) infinite}.u2{animation:u2 10s cubic-bezier(.5,0,.8,.6) infinite}
@keyframes g{to{transform:rotate(360deg)}}
@keyframes ll{0%{opacity:0;transform:translateY(-14px)}8%{opacity:.9}70%{opacity:.7}90%,100%{opacity:0;transform:translateY(${alto - 60}px)}}
@keyframes u1{0%{opacity:0;transform:translateY(-190px)}3%{opacity:1}8%,92%{opacity:1;transform:none}99%,100%{opacity:0;transform:translateY(-40px)}}
@keyframes u2{0%,7%{opacity:0;transform:translateY(-190px)}10%{opacity:1}16%,82%{opacity:1;transform:none}89%,100%{opacity:0;transform:translateY(-40px)}}
</style>
<defs><g id="q">${cubo}</g></defs>
${s}</svg>
`
}

// README
const enlace = repo => `https://github.com/${USUARIO}/${repo}`

const archivo = p => `proyecto-${p.repo.replace(/^-+/, '')}.svg`

function renglon(p) {
  return `<p><a href="${enlace(p.repo)}"><img src="imagenes/${archivo(p)}" width="52" align="left" alt=""></a>
<b><a href="${enlace(p.repo)}">${limpio(p.nombre)}</a></b><br>
${limpio(p.texto)}</p>`
}

function readme() {
  const cae = n => `<img src="imagenes/caida-${n}.svg" width="100%" alt="">`
  const cierre = `<img src="imagenes/cierre.svg" width="100%" alt="${limpio(datos.cierre)}">`

  return `<img src="imagenes/banner.webp" width="100%" alt="Tres escenas de una persona programando, y en cada una aparece el nombre JHOSEP">

${cae(1)}

# ${datos.saludo}

${datos.presentacion}

<picture><source media="(max-width: 1000px)" srcset="imagenes/vacio.svg"><img src="imagenes/ciudad.svg" width="180" align="right" alt=""></picture>

## Proyectos

${datos.proyectos.map(renglon).join('\n\n')}

## Con qué trabajo

<img src="imagenes/lenguajes.svg" width="100%" alt="${limpio(datos.lenguajes.join(', '))}">

${cae(2)}

## Contacto

${datos.linkedin ? `<a href="${datos.linkedin}">${cierre}</a>\n\n[Escríbeme por LinkedIn](${datos.linkedin})` : cierre}
`
}

for (const a of fs.readdirSync(carpeta)) if (/^(proyecto|caida)-.*\.svg$/.test(a)) fs.unlinkSync(path.join(carpeta, a))
datos.proyectos.forEach((p, n) => guardar(archivo(p), sello(p.repo, COLORES[n % 3])))
guardar('lenguajes.svg', lenguajes(datos.lenguajes))
for (const n of [1, 2]) guardar(`caida-${n}.svg`, caida(n))
guardar('ciudad.svg', ciudad(datos.proyectos))
// En el celular no hay espacio al costado, así que ahí va una imagen vacía
guardar('vacio.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 1"/>\n')
guardar('cierre.svg', cuadritos(datos.cierre))
fs.writeFileSync(path.join(__dirname, 'README.md'), readme())
console.log(`Listo: ${datos.proyectos.length} proyectos y ${datos.lenguajes.length} lenguajes`)
