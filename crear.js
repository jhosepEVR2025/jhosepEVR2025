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

// Mezcla dos colores: 0 es el primero y 1 el segundo
function mezcla(a, b, t) {
  const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
  const [x, y] = [n(a), n(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

const LETRA = `font-family="'Segoe UI',Ubuntu,'Helvetica Neue',Arial,sans-serif" font-weight="700"`

// Teclado: una tecla por lenguaje, en filas de cuatro
function teclado(lista) {
  const ancho = 900, margen = 30, hueco = 18, alto = 100, porFila = 4
  const w = (ancho - margen * 2 - hueco * (porFila - 1)) / porFila
  const filas = []
  for (let i = 0; i < lista.length; i += porFila) filas.push(lista.slice(i, i + porFila))

  // La última fila se completa con teclas vacías a los costados
  const ultima = filas[filas.length - 1]
  while (ultima && ultima.length < porFila) ultima.length % 2 ? ultima.push('') : ultima.unshift('')

  const total = margen * 2 + filas.length * (alto + hueco) - hueco + 8
  const paso = 0.6, ciclo = Math.max(lista.length * paso, 3)
  const p = s => ((s / ciclo) * 100).toFixed(2) + '%'
  const r = azar(41)
  let luces = '', teclas = '', n = 0

  filas.forEach((fila, f) => fila.forEach((nombre, c) => {
    const x = margen + c * (w + hueco), y = margen + f * (alto + hueco)
    const color = mezcla('#4c9bff', '#39e37a', (x + w / 2) / ancho)
    const ola = `style="animation-delay:${(c * 0.28 + f * 0.2 - 5).toFixed(2)}s"`
    const turno = `style="animation-delay:${(n * paso - ciclo).toFixed(2)}s"`
    const golpe = nombre ? ` class="te" ${turno}` : ''
    const caja = (dx, dy, dw, dh, rx) => `x="${x + dx}" y="${y + dy}" width="${w + dw}" height="${alto + dh}" rx="${rx}"`

    // El resplandor son varias capas transparentes, una más grande que la otra
    const capas = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27].map(m => `<rect ${caja(-m, 4 - m, m * 2, m * 2 + 4, 16 + m)}/>`).join('')
    luces += `<g class="ol" ${ola}><g fill="${color}" fill-opacity=".062">${capas}</g></g>`
    teclas += `<g><rect ${caja(0, 10, 0, 0, 16)} fill="${mezcla(color, '#03060d', 0.7)}"/><g${golpe}>` +
      `<rect ${caja(0, 0, 0, 0, 16)} fill="url(#lado)" stroke="${color}" stroke-opacity=".55" stroke-width="1.5"/>` +
      `<rect class="bo" ${ola} ${caja(0, 0, 0, 0, 16)} fill="none" stroke="${mezcla(color, '#ffffff', 0.35)}" stroke-width="2.5"/>` +
      `<rect ${caja(11, 6, -22, -24, 12)} fill="url(#cara)"/>`

    if (nombre) {
      const letra = Math.min(33, (w - 46) / (nombre.length * 0.58))
      teclas += `<rect class="lu" ${turno} ${caja(0, 0, 0, 0, 16)} fill="${color}"/>` +
        `<path d="M${x + 24} ${y + 8}h${w - 48}" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>` +
        `<text x="${x + w / 2}" y="${y + alto / 2 - 5}" ${LETRA} font-size="${letra.toFixed(1)}" fill="#f4f8ff" text-anchor="middle" dominant-baseline="central">${limpio(nombre)}</text></g>`
      for (let k = 0; k < 8; k++) {
        const lado = (5 + r() * 8).toFixed(1)
        teclas += `<rect class="ch" x="${(x + w * (0.1 + r() * 0.8)).toFixed(1)}" y="${y + 6}" width="${lado}" height="${lado}" rx="2" fill="${k % 2 ? '#39d353' : mezcla(color, '#ffffff', 0.3)}" style="--a:${(r() * 80 - 40).toFixed(0)}px;--b:${(-26 - r() * 46).toFixed(0)}px;animation-delay:${(n * paso - ciclo).toFixed(2)}s"/>`
      }
      n++
    } else teclas += '</g>'
    teclas += '</g>\n'
  }))

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${total}" role="img" aria-label="${limpio(lista.filter(Boolean).join(', '))}">
<style>
.ol{opacity:.35;animation:ol 5s ease-in-out infinite}.bo{opacity:0;animation:bo 5s ease-in-out infinite}
.te{animation:te ${ciclo}s infinite}.lu{opacity:0;animation:lu ${ciclo}s infinite}.ch{opacity:0;animation:ch ${ciclo}s infinite}
@keyframes ol{0%,45%,100%{opacity:.35}20%{opacity:1}}
@keyframes bo{0%,45%,100%{opacity:0}20%{opacity:1}}
@keyframes te{0%,${p(0.45)},100%{transform:translateY(0)}${p(0.09)},${p(0.2)}{transform:translateY(9px)}}
@keyframes lu{0%,100%{opacity:0}${p(0.09)}{opacity:.8}${p(1.5)}{opacity:0}}
@keyframes ch{0%{opacity:0;transform:translate(0,0)}${p(0.1)}{opacity:1}${p(1)},100%{opacity:0;transform:translate(var(--a),var(--b)) rotate(50deg)}}
</style>
<defs><linearGradient id="lado" x2="0" y2="1"><stop stop-color="#1b2642"/><stop offset="1" stop-color="#090e1c"/></linearGradient>
<linearGradient id="cara" x2="0" y2="1"><stop stop-color="#33436e"/><stop offset="1" stop-color="#18223e"/></linearGradient>
<linearGradient id="f"><stop stop-color="#06102b"/><stop offset="1" stop-color="#041a11"/></linearGradient>
<clipPath id="c"><rect width="${ancho}" height="${total}" rx="18"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${ancho}" height="${total}" fill="url(#f)"/>
${luces}
${teclas}</g>
</svg>
`
}

// Cuadritos que caen de una sección a la siguiente
function caida(turno) {
  const r = azar(31 + turno * 7)
  let s = ''
  for (let i = 0; i < 20; i++) {
    const x = 60 + r() * 780, lado = 6 + r() * 9, color = ['#26a641', '#39d353', '#7df09a'][Math.floor(r() * 3)]
    const espera = (-(i + r()) * 0.25).toFixed(2)
    s += `<g class="c" style="animation-delay:${espera}s;--g:${(r() * 300 - 150).toFixed(0)}deg"><rect x="${x.toFixed(1)}" y="0" width="${lado.toFixed(1)}" height="${lado.toFixed(1)}" rx="2.5" fill="${color}"/></g>\n`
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

// Cuadritos de contribuciones que escriben una palabra
function cuadritos(palabra) {
  const letras = [...palabra.toUpperCase()].filter(l => PIXEL[l])
  const usados = letras.length * 6 - 1
  const columnas = Math.max(53, usados + 4), filas = 11, paso = 17
  const inicio = Math.floor((columnas - usados) / 2)
  const verdes = ['#26a641', '#39d353', '#39d353', '#6ef08a']
  const r = azar(77)
  let fondo = '', letra = ''

  for (let c = 0; c < columnas; c++) for (let f = 0; f < filas; f++) {
    const k = c - inicio, l = letras[Math.floor(k / 6)]
    const prendido = k >= 0 && l && k % 6 < 5 && f > 1 && f < 9 && PIXEL[l].split(' ')[f - 2][k % 6] === '1'
    const sitio = `x="${c * paso + 14}" y="${f * paso + 14}" width="14" height="14" rx="3"`
    if (prendido) letra += `<rect class="l" ${sitio} fill="${verdes[Math.floor(r() * 4)]}" style="animation-delay:${(c * 0.045 + r() * 0.25 - 7).toFixed(2)}s"/>`
    else if (r() < 0.13) fondo += `<rect class="b" ${sitio} fill="${r() < 0.6 ? '#0e4429' : '#006d32'}" style="animation-delay:${(-r() * 5).toFixed(2)}s"/>`
  }

  const w = columnas * paso + 25, h = filas * paso + 25
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${limpio(palabra)}">
<style>
rect{transform-box:fill-box;transform-origin:center}
.l{animation:l 9s infinite}.b{animation:b 5s ease-in-out infinite}.o{animation:o 9s linear infinite}
@keyframes l{0%,2%{opacity:0;transform:translateY(-46px) scale(.3)}8%{opacity:1;transform:translateY(0) scale(1.25)}11%,44%{opacity:1;transform:none}47%{transform:translateY(-6px) scale(1.15)}50%,84%{opacity:1;transform:none}91%,100%{opacity:0;transform:translateY(34px) scale(.3)}}
@keyframes b{50%{opacity:.25}}
@keyframes o{0%,24%{transform:translateX(-220px)}48%,100%{transform:translateX(${w + 40}px)}}
</style>
<defs><pattern id="p" x="14" y="14" width="${paso}" height="${paso}" patternUnits="userSpaceOnUse"><rect width="14" height="14" rx="3" fill="#161d29"/></pattern>
<linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="c"><rect width="${w}" height="${h}" rx="18"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="#0b111b"/><rect x="14" y="14" width="${columnas * paso - 1}" height="${filas * paso - 1}" fill="url(#p)"/>
${fondo}
${letra}
<rect class="o" width="180" height="${h}" fill="url(#g)"/></g>
</svg>
`
}

// Dibujos de las tarjetas, de 420 x 236. Cada uno trae su color, su estilo y sus formas.
// Un relleno escrito como "vol:#e3a866" se pinta con luz y sombra para que tenga volumen.
const DIBUJOS = {
  patitas: () => ({
    color: '#2f86ff',
    css: `.pt{animation:pt 7s infinite}.pu{opacity:0;animation:pu 7s infinite}.bt{opacity:0;animation:bt 7s infinite}.ca{animation:ca 7s infinite}.cu{opacity:.25;animation:cu 1s steps(1) infinite}
@keyframes pt{0%,14%{transform:none}20%,62%{transform:translateY(-46px)}69%,100%{transform:none}}
@keyframes pu{0%,22%{opacity:0}24%,88%{opacity:1}92%,100%{opacity:0}}
@keyframes bt{0%,68%,88%,100%{opacity:0}72%,84%{opacity:.9}}
@keyframes cu{50%{opacity:1}}
@keyframes ca{0%,68%,86%,100%{transform:none}73%,80%{transform:translateY(-9px)}76%,83%{transform:translateY(0)}}`,
    formas: () => {
      let puntos = ''
      for (let i = 0; i < 8; i++) puntos += `<circle class="pu" cx="${146 + i * 13}" cy="176" r="3.8" fill="#bfe0ff" style="animation-delay:${i * 0.28}s"/>`
      return `<g class="ca"><ellipse cx="210" cy="128" rx="50" ry="26" fill="vol:#c98a4c"/><path d="M164 46q-36-10-42 30-3 36 18 42 18 0 24-36z" fill="vol:#8a4a22"/><path d="M256 46q36-10 42 30 3 36-18 42-18 0-24-36z" fill="vol:#8a4a22"/>
<ellipse cx="210" cy="80" rx="62" ry="58" fill="vol:#e0a05c"/><path d="M210 23q17 26 12 58h-24q-5-32 12-58z" fill="#fff3e0" opacity=".92"/><ellipse cx="210" cy="103" rx="33" ry="25" fill="vol:#fff1dc"/>
<path d="M172 59q10-8 21-3m34 0q11-5 21 3" stroke="#9a5d2c" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="185" cy="78" r="10.5" fill="#1b0f0c"/><circle cx="235" cy="78" r="10.5" fill="#1b0f0c"/><circle cx="188.5" cy="74" r="3.8" fill="#fff"/><circle cx="238.5" cy="74" r="3.8" fill="#fff"/><circle cx="182" cy="82.5" r="2" fill="#7fb6ff"/><circle cx="232" cy="82.5" r="2" fill="#7fb6ff"/>
<ellipse cx="210" cy="93" rx="10.5" ry="7.5" fill="vol:#33201b"/><path d="M210 101v6m0 0q-8 8-15 2m15-2q8 8 15 2" stroke="#33201b" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
<g class="pt"><ellipse cx="185" cy="127" rx="21" ry="25" fill="vol:#f0b878"/><ellipse cx="235" cy="127" rx="21" ry="25" fill="vol:#f0b878"/><path d="M178 107v10m13-10v10m38-10v10m13-10v10" stroke="#a5672f" stroke-width="2.6" stroke-linecap="round"/></g>
<rect x="106" y="126" width="208" height="130" rx="20" fill="url(#vi)" stroke="#8cc2ff" stroke-opacity=".7" stroke-width="1.5"/><path d="M128 127.5h164" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>
<rect x="126" y="139" width="168" height="20" rx="10" fill="#050b1c" opacity=".75"/><rect x="138" y="146.5" width="82" height="5" rx="2.5" fill="#7d9cca"/>
<rect x="126" y="166" width="168" height="20" rx="10" fill="#050b1c" stroke="#4c9bff" stroke-width="2"/>${puntos}<rect class="cu" x="280" y="170" width="2" height="12" fill="#bfe0ff"/>
<rect x="126" y="195" width="168" height="26" rx="13" fill="vol:#22b45f"/><rect class="bt" x="126" y="195" width="168" height="26" rx="13" fill="#a6ffc8"/><text x="210" y="208.5" ${LETRA} font-size="14" fill="#fff" text-anchor="middle" dominant-baseline="central">Entrar</text>`
    }
  }),

  maquina: () => ({
    color: '#8a4dff',
    css: `.ga{animation:ga 8s ease-in-out infinite}.ba{animation:ba 8s ease-in-out infinite}.cb{transform-origin:210px 70px;animation:cb 8s ease-in-out infinite}.pr{animation:pr 8s ease-in-out infinite}.fo{animation:fo 1s steps(1) infinite}.ro{animation:ro 4s ease-in-out infinite}
@keyframes ga{0%,100%{transform:translateX(-52px)}22%,48%{transform:translateX(34px)}70%,90%{transform:translateX(-52px)}}
@keyframes ba{0%,24%,46%,100%{transform:none}33%,38%{transform:translateY(46px)}}
@keyframes cb{0%,24%,46%,100%{transform:scaleY(1)}33%,38%{transform:scaleY(2.35)}}
@keyframes pr{0%,38%{transform:translate(34px,46px)}46%,48%{transform:translate(34px,0)}70%,74%{transform:translate(-52px,0);opacity:1}84%{transform:translate(-52px,88px);opacity:1}88%,97%{transform:translate(-52px,88px);opacity:0}100%{transform:translate(34px,46px);opacity:1}}
@keyframes fo{50%{opacity:.25}}@keyframes ro{50%{opacity:.45}}`,
    formas: () => {
      const r = azar(9), tonos = ['#ff4d5e', '#ffb92e', '#2fd67c', '#3ba7ff', '#ff6cc6']
      const capsula = (x, y, t) => `<g transform="translate(${x} ${y})"><circle r="11" fill="vol:${t}"/><path d="M-10.4-1a10.5 10.5 0 0 1 20.8 0z" fill="#fff" opacity=".42"/><ellipse cx="-4" cy="-5.5" rx="3" ry="1.8" fill="#fff" opacity=".9"/></g>`
      let focos = '', bolas = ''
      for (let i = 0; i < 11; i++) focos += `<g class="fo" style="animation-delay:${(i % 2) * 0.5}s"><circle cx="${128 + i * 16.4}" cy="18" r="7" fill="#ffd76a" opacity=".28"/><circle cx="${128 + i * 16.4}" cy="18" r="3.4" fill="#fff0b8"/></g>`
      for (let i = 0; i < 25; i++) {
        const fila = i < 9 ? 0 : i < 17 ? 1 : 2, x = 139 + (fila ? i - (fila === 1 ? 9 : 17) : i) * 18 + (fila === 1 ? 9 : 0)
        if (fila && x < 166) continue
        if (fila === 2 && (x < 200 || x > 290)) continue
        bolas = capsula(x, 168 - fila * 14, tonos[Math.floor(r() * 5)]) + bolas
      }
      return `<path d="M308 20l20 12v186l-20 10z" fill="#5c0f22"/><rect x="112" y="6" width="196" height="224" rx="16" fill="url(#mu)"/><rect x="112" y="6" width="196" height="50" rx="16" fill="vol:#ff4f4a"/>${focos}
<text x="210" y="41" ${LETRA} font-size="27" fill="#ffd76a" opacity=".5" text-anchor="middle" dominant-baseline="central">404</text><text class="ro" x="210" y="40" ${LETRA} font-size="27" fill="#fff" text-anchor="middle" dominant-baseline="central">404</text>
<rect x="124" y="57" width="172" height="125" rx="8" fill="#3b0718"/><svg x="127" y="60" width="166" height="119" viewBox="127 60 166 119"><rect x="126" y="58" width="168" height="122" fill="url(#in)"/><path d="M126 66h168" stroke="#dfe5ff" stroke-width="4"/>${bolas}
<g class="ga"><rect x="196" y="60" width="28" height="12" rx="4" fill="vol:#dfe5ff"/><rect class="cb" x="208.5" y="70" width="3" height="34" fill="#dfe5ff"/><g class="ba"><circle cx="210" cy="106" r="7" fill="vol:#dfe5ff"/><path d="M206 109q-15 7-9 24m17-24q15 7 9 24" stroke="#dfe5ff" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>
<g class="pr">${capsula(210, 125, '#ffb92e')}</g><path d="M146 58l-26 124h22l26-124zM178 58l-26 124h8l26-124z" fill="#fff" opacity=".08"/></svg>
<rect x="132" y="191" width="52" height="30" rx="6" fill="#22040d"/><path d="M134 193h48" stroke="#000" stroke-width="3" opacity=".6"/><rect x="198" y="193" width="96" height="30" rx="10" fill="#7a4a00"/><rect x="198" y="190" width="96" height="29" rx="10" fill="vol:#ffc23a"/><text x="246" y="205" ${LETRA} font-size="15" fill="#4f1408" text-anchor="middle" dominant-baseline="central">Atrapa</text>`
    }
  }),

  robot: () => {
    const partes = [['pi', 0, 110, 0], ['to', -260, 0, 0.35], ['bi', -230, -40, 0.7], ['bd', 250, -40, 0.95], ['cz', 0, -170, 1.25]]
    return {
      color: '#ff6a3d',
      css: partes.map(([n, x, y, d]) => `.${n}{animation:${n} 8s ${(d - 3.2).toFixed(2)}s infinite}@keyframes ${n}{0%{transform:translate(${x}px,${y}px) rotate(${(x / 6).toFixed(0)}deg)}9%{transform:translate(${-x / 40}px,${(-y / 30).toFixed(1)}px)}12%,78%{transform:none}90%,100%{transform:translate(${x / 5}px,260px) rotate(${x / 5 + 12}deg)}}`).join('\n') +
        `\n.pi,.to,.bi,.bd,.cz{transform-origin:210px 120px}.oj{animation:oj 8s -3.2s infinite}.an{transform-origin:210px 121px;animation:an 3s linear infinite}.sa{transform-origin:263px 102px;animation:sa 8s -3.2s infinite}.nu{animation:nu 2s ease-in-out infinite}.a1{transform-origin:210px 120px;animation:an 26s linear infinite}
@keyframes oj{0%,28%,80%,100%{opacity:.12}32%,34%,37%,76%{opacity:1}35.5%{opacity:.12}}@keyframes an{to{transform:rotate(360deg)}}@keyframes nu{50%{opacity:.35}}
@keyframes sa{0%,38%,66%,100%{transform:none}43%,51%,59%{transform:rotate(-128deg)}47%,55%{transform:rotate(-102deg)}}`,
      formas: () => `<g fill="none" stroke="#ffb08a"><circle class="a1" cx="210" cy="120" r="104" stroke-width="2" stroke-dasharray="90 26 8 26" opacity=".55"/><circle cx="210" cy="120" r="93" stroke-width="1" opacity=".3"/></g>
<g class="pi"><rect x="176" y="156" width="26" height="46" rx="9" fill="vol:#dfe5f5"/><rect x="218" y="156" width="26" height="46" rx="9" fill="vol:#dfe5f5"/><path d="M177 176h24m18 0h24" stroke="#5f6c92" stroke-width="2.5"/><rect x="166" y="194" width="40" height="27" rx="11" fill="vol:#6a3df0"/><rect x="214" y="194" width="40" height="27" rx="11" fill="vol:#6a3df0"/></g>
<g class="to"><rect x="163" y="84" width="94" height="82" rx="21" fill="vol:#6a3df0"/><rect x="178" y="148" width="64" height="9" rx="4.5" fill="#1d0d5c"/><rect x="182" y="150.5" width="36" height="4" rx="2" fill="#39e37a"/><circle class="nu" cx="210" cy="119" r="28" fill="#57dcff" opacity=".35"/><circle cx="210" cy="119" r="22" fill="#12083f" stroke="#a88bff" stroke-width="2"/><g class="an" fill="none" stroke="#7df3ff" stroke-width="2.4"><ellipse cx="210" cy="121" rx="17" ry="7"/><ellipse cx="210" cy="121" rx="17" ry="7" transform="rotate(60 210 121)"/><ellipse cx="210" cy="121" rx="17" ry="7" transform="rotate(120 210 121)"/></g><circle cx="210" cy="121" r="4.5" fill="#eaffff"/></g>
<g class="bi"><rect x="146" y="108" width="22" height="48" rx="10" fill="vol:#6a3df0"/><circle cx="157" cy="102" r="16" fill="vol:#dfe5f5"/><circle cx="157" cy="161" r="13" fill="vol:#ffb92e"/></g>
<g class="bd"><g class="sa"><rect x="252" y="108" width="22" height="48" rx="10" fill="vol:#6a3df0"/><circle cx="263" cy="161" r="13" fill="vol:#ffb92e"/></g><circle cx="263" cy="102" r="16" fill="vol:#dfe5f5"/></g>
<g class="cz"><path d="M210 34V20" stroke="#aab4d0" stroke-width="4"/><circle class="nu" cx="210" cy="16" r="11" fill="#ff4d5e" opacity=".4"/><circle cx="210" cy="16" r="6.5" fill="vol:#ff4d5e"/><rect x="161" y="48" width="98" height="18" rx="9" fill="vol:#8d98ba"/><rect x="169" y="29" width="82" height="56" rx="19" fill="vol:#e8edfb"/><rect x="178" y="39" width="64" height="36" rx="13" fill="#060a1c"/><g class="oj"><circle cx="196" cy="57" r="12" fill="#57dcff" opacity=".3"/><circle cx="224" cy="57" r="12" fill="#57dcff" opacity=".3"/><circle cx="196" cy="57" r="7" fill="#8df5ff"/><circle cx="224" cy="57" r="7" fill="#8df5ff"/></g><path d="M184 44q10-4 24-3" stroke="#fff" stroke-width="2.5" opacity=".35" fill="none" stroke-linecap="round"/></g>`
    }
  },

  valle: () => ({
    color: '#1fb5a5',
    escena: true,
    css: `.gi{transform-origin:210px 200px;animation:gi 16s linear infinite}.ta{opacity:0;animation:ta 16s linear infinite}.es{animation:es 16s linear infinite}.ve{animation:ve 16s linear infinite}.au{animation:au 7s ease-in-out infinite alternate}.a2{animation:au 9s ease-in-out infinite alternate-reverse}.gl{animation:gl 6s ease-in-out infinite alternate}.g2{animation:gl 5s ease-in-out infinite alternate-reverse}.ll{animation:ll .7s ease-in-out infinite alternate}.ag{animation:ag 3s ease-in-out infinite alternate}.ne{animation:ne 14s ease-in-out infinite alternate}.fu{opacity:0;animation:fu 8s linear infinite}.hu{opacity:0;animation:hu 4s linear infinite}
@keyframes gi{to{transform:rotate(360deg)}}@keyframes ta{0%,27%,73%,100%{opacity:0}42%,58%{opacity:1}}@keyframes es{0%,27%,73%,100%{opacity:1}42%,58%{opacity:.1}}@keyframes ve{0%,30%,70%,100%{opacity:1}44%,56%{opacity:.25}}
@keyframes au{from{transform:translateX(-26px) skewX(-7deg)}to{transform:translateX(26px) skewX(8deg)}}@keyframes gl{from{transform:translate(-6px,7px)}to{transform:translate(8px,-9px)}}@keyframes ll{to{opacity:.45}}@keyframes ag{from{transform:translateX(-10px)}to{transform:translateX(10px)}}@keyframes ne{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
@keyframes fu{0%,10%{opacity:0;transform:none}11%{opacity:1}16%,100%{opacity:0;transform:translate(-120px,48px)}}@keyframes hu{0%{opacity:0;transform:none}25%{opacity:.4}100%{opacity:0;transform:translate(10px,-26px) scale(1.06)}}`,
    formas: () => {
      const r = azar(23)
      let estrellas = '', pinos = ''
      for (let i = 0; i < 60; i++) estrellas += `<circle cx="${(r() * 420).toFixed(0)}" cy="${(r() * 120).toFixed(0)}" r="${(0.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(1)}"/>`
      for (let i = 0; i < 24; i++) {
        const x = i < 12 ? i * 12 - 4 : 284 + (i - 12) * 13, h = 28 + r() * 22, y = 190 + r() * 12
        const piso = (k, a) => `M${x.toFixed(0)} ${(y - h * k).toFixed(0)}l${a} ${(h * 0.5).toFixed(0)}h-${a * 2}z`
        pinos += `<path d="${piso(1, 7)}${piso(0.75, 10)}${piso(0.5, 12)}" fill="url(#pi)"/>`
      }
      return `<rect width="420" height="236" fill="url(#no)"/><g class="es">${estrellas}<path class="fu" d="M330 24l34-14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<path class="au" d="M-90 110q110-74 210-48t140-14 280-28v-50q-170 14-270 30t-150 10T-90 50z" fill="url(#au)"/><path class="a2" d="M-90 66q130 20 230-14t400 4v-44q-190-26-360 4T-90 8z" fill="url(#a2)"/></g><rect class="ta" width="420" height="236" fill="url(#am)"/>
<g class="gi"><circle cx="210" cy="40" r="44" fill="url(#lu)"/><circle cx="210" cy="40" r="19" fill="vol:#f1f5ff"/><circle cx="204" cy="36" r="3.5" fill="#b9c6e6" opacity=".7"/><circle cx="215" cy="45" r="2.6" fill="#b9c6e6" opacity=".7"/><circle cx="210" cy="318" r="62" fill="url(#so)"/><circle cx="210" cy="318" r="22" fill="#fff0c2"/></g>
<path d="M-10 170l58-62 40 34 60-70 54 62 42-36 64 60 48-44 84 66v60H-10z" fill="url(#m1)"/><path d="M-10 196L66 92l48 62 62-96 70 104 44-58 62 66 40-34 58 72z" fill="url(#m2)"/><path d="M176 58l-27 42 14-5 11 11 13-12 17 8zM66 92l-22 30 13-4 10 8 13-10 9 6z" fill="#dce9ff" opacity=".9"/><path d="M176 58l28 44-17-8-11-20z" fill="#7f97c9" opacity=".6"/>
<g class="ne"><ellipse cx="120" cy="172" rx="170" ry="13" fill="#a9d8ff" opacity=".16"/><ellipse cx="330" cy="164" rx="130" ry="10" fill="#a9d8ff" opacity=".13"/></g>
<path d="M-10 204q90-46 190-20t250-16v80H-10z" fill="url(#pr)"/><ellipse cx="218" cy="215" rx="112" ry="25" fill="url(#la)"/><g class="es"><path d="M199 199h22m-27 6h31m-24 6h19m-26 6h33m-25 6h18" stroke="#eef5ff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g><g class="ag" stroke="#dff6ff" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M138 207h34m70 9h46m-118 10h-24"/></g>
${pinos}<g class="ve"><ellipse cx="322" cy="208" rx="48" ry="18" fill="url(#so)"/></g><circle class="hu" cx="334" cy="164" r="5" fill="#cfe0ff"/><rect x="330" y="166" width="7" height="14" fill="#3a2118"/><path d="M302 210v-22l20-15 20 15v22z" fill="vol:#7d4526"/><path d="M295 191l27-23 27 23-4 3-23-19-23 19z" fill="#dce9ff"/><rect x="315" y="191" width="14" height="12" rx="1.5" fill="#2b3557"/><g class="ve"><rect x="315" y="191" width="14" height="12" rx="1.5" fill="#ffd36b"/></g><path d="M322 191v12m-7-6h14" stroke="#4b2a18" stroke-width="1.5"/>
<g class="gl"><circle cx="287" cy="86" r="48" fill="url(#so)" opacity=".55"/><path d="M260 84a27 27 0 1 1 54 0q0 16-18 31h-18q-18-15-18-31z" fill="vol:#ff5247"/><path d="M278 59q-7 27 2 56h14q9-29 2-56-9-3-18 0z" fill="vol:#ffe9c4"/><path d="M280 115l2 11m12-11l-2 11" stroke="#d9b48a" stroke-width="1.5"/><path class="ll" d="M287 112q7 7 0 13-7-6 0-13z" fill="#ffe27a"/><rect x="279" y="125" width="16" height="11" rx="3" fill="vol:#8a5632"/></g>
<g class="g2"><path d="M98 50a16 16 0 1 1 32 0q0 10-11 19h-10q-11-9-11-19z" fill="vol:#ffb92e"/><path d="M110 69l1 6m7-6l-1 6" stroke="#d9b48a"/><rect x="109" y="74" width="10" height="7" rx="2" fill="vol:#8a5632"/></g>`
    }
  }),

  // Para los proyectos que todavía no tienen dibujo propio
  normal: () => ({
    color: '#22b45f',
    css: `.q{transform-box:fill-box;transform-origin:center;animation:q 6s infinite}@keyframes q{0%{opacity:0;transform:translateY(-70px) scale(.3)}12%,80%{opacity:1;transform:none}92%,100%{opacity:0;transform:scale(.2)}}`,
    formas: () => {
      const mapa = ['000100000001000', '001000000100100', '010000001000010', '100000010000001', '010000100000010', '001001000000100', '000100000001000']
      const r = azar(5)
      let s = ''
      mapa.forEach((fila, f) => [...fila].forEach((v, c) => {
        if (v === '1') s += `<g class="q" style="animation-delay:${(c * 0.07 - 2.5).toFixed(2)}s"><rect x="${76 + c * 18}" y="${58 + f * 18}" width="15.5" height="16" rx="3.5" fill="#06401f"/><rect x="${76 + c * 18}" y="${54 + f * 18}" width="15.5" height="15.5" rx="3.5" fill="vol:${r() < 0.5 ? '#39d353' : '#7df09a'}"/></g>`
      }))
      return s
    }
  })
}

// La noche de fondo que comparten todas las tarjetas
function noche() {
  const r = azar(64)
  let s = '<rect width="420" height="236" fill="url(#p)"/>'
  for (let i = 0; i < 26; i++) s += `<rect class="tw" x="${Math.floor(r() * 30) * 14 + 2}" y="${Math.floor(r() * 14) * 14 + 2}" width="11" height="11" rx="2.5" fill="${r() < 0.6 ? '#0e6b35' : '#2fc455'}" style="animation-delay:${(-r() * 4).toFixed(1)}s"/>`
  return s + `<circle class="lz" cx="210" cy="112" r="190" fill="url(#luz)"/><path d="M150-10h120l90 226H60z" fill="url(#foco)"/><rect y="200" width="420" height="36" fill="url(#sue)"/><ellipse cx="210" cy="221" rx="170" ry="17" fill="url(#luz)"/><ellipse cx="210" cy="223" rx="104" ry="8" fill="#000" opacity=".5"/>`
}

// Cuadritos grandes que flotan por delante
function delante() {
  const r = azar(12)
  return [[26, 176, 26], [60, 52, 13], [374, 150, 20], [352, 34, 11], [392, 84, 9], [34, 112, 9]].map(([x, y, l]) =>
    `<g class="fl" style="animation-delay:${(-r() * 6).toFixed(1)}s"><rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" rx="${l / 5}" fill="vol:${r() < 0.5 ? '#26a641' : '#39d353'}" opacity="${l > 15 ? 0.55 : 0.8}" transform="rotate(${Math.round(r() * 60 - 30)} ${x} ${y})"/></g>`).join('')
}

function tarjeta(proyecto) {
  const d = (DIBUJOS[proyecto.dibujo] || DIBUJOS.normal)()
  const colores = new Set()
  const formas = ((d.escena ? '' : noche()) + d.formas() + (d.escena ? '' : delante())).replace(/vol:(#[0-9a-f]{6})/g, (_, c) => {
    colores.add(c)
    return `url(#v${c.slice(1)})`
  })
  const volumen = [...colores].map(c => `<radialGradient id="v${c.slice(1)}" cx=".34" cy=".22" r=".92"><stop stop-color="${mezcla(c, '#ffffff', 0.5)}"/><stop offset=".38" stop-color="${c}"/><stop offset="1" stop-color="${mezcla(c, '#0a0830', 0.68)}"/></radialGradient>`).join('\n')
  const baja = (id, ...c) => `<linearGradient id="${id}" x2="0" y2="1">${c.map(([t, color, o = 1]) => `<stop offset="${t}" stop-color="${color}" stop-opacity="${o}"/>`).join('')}</linearGradient>`
  const halo = (id, color, o) => `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${o}"/><stop offset=".45" stop-color="${color}" stop-opacity="${o * 0.35}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

  const fondos = d.escena
    ? [baja('no', [0, '#040823'], [0.55, '#12305f'], [1, '#2b6f8a']), baja('am', [0, '#3a2a78'], [0.45, '#c2557a'], [0.8, '#ffb066']),
      baja('au', [0, '#39e37a', 0], [0.55, '#39e37a', 0.6], [1, '#2fd6c0', 0]), baja('a2', [0, '#7b5cff', 0], [0.6, '#4fb8ff', 0.4], [1, '#39e37a', 0]),
      baja('m1', [0, '#4d6aa8'], [1, '#1b3a63']), baja('m2', [0, '#33508c'], [1, '#0c2344']), baja('pr', [0, '#1d6b4c'], [1, '#06251d']), baja('la', [0, '#7cc8ea'], [1, '#123f6e']),
      baja('pi', [0, '#2c8a60'], [1, '#062219']), halo('lu', '#dbe8ff', 0.6), halo('so', '#ffc45e', 0.75)]
    : [`<linearGradient id="f" x2="1" y2="1"><stop stop-color="#081634"/><stop offset=".55" stop-color="#050b18"/><stop offset="1" stop-color="#05231a"/></linearGradient>`,
      `<pattern id="p" x="2" y="2" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="11" height="11" rx="2.5" fill="#8fc7ff" opacity=".045"/></pattern>`,
      halo('luz', d.color, 0.85), baja('foco', [0, '#ffffff', 0.13], [1, d.color, 0]), baja('sue', [0, '#02050c', 0], [1, '#02050c', 0.75]),
      baja('vi', [0, '#2a4f93', 0.96], [1, '#0a1634', 0.98]), baja('mu', [0, '#e0323f'], [1, '#6e0f26']), baja('in', [0, '#3a2a94'], [1, '#0d0733'])]

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 236" role="img" aria-label="${limpio(proyecto.nombre)}">
<style>
${d.css}
.tw{animation:tw 4s ease-in-out infinite}.lz{animation:lz 5s ease-in-out infinite}.fl{animation:fl 6s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.1}50%{opacity:.75}}@keyframes lz{50%{opacity:.72}}@keyframes fl{50%{transform:translateY(-12px)}}
</style>
<defs>${fondos.join('\n')}
${volumen}
<clipPath id="m"><rect width="420" height="236" rx="14"/></clipPath></defs>
<g clip-path="url(#m)">${d.escena ? '' : '<rect width="420" height="236" fill="url(#f)"/>'}
${formas}</g><rect x=".75" y=".75" width="418.5" height="234.5" rx="13.5" fill="none" stroke="${d.color}" stroke-opacity=".45" stroke-width="1.5"/>
</svg>
`
}

// README
const enlace = repo => `https://github.com/${USUARIO}/${repo}`

function celda(p) {
  return `    <td width="50%" valign="top">
      <a href="${enlace(p.repo)}"><img src="imagenes/${archivo(p)}" width="100%" alt="${limpio(p.nombre)}"></a>
      <h3><a href="${enlace(p.repo)}">${limpio(p.nombre)}</a></h3>
      ${limpio(p.texto)}
    </td>`
}

const archivo = p => `proyecto-${p.repo.replace(/^-+/, '')}.svg`

function readme() {
  const filas = []
  for (let i = 0; i < datos.proyectos.length; i += 2) {
    filas.push(`  <tr>\n${datos.proyectos.slice(i, i + 2).map(celda).join('\n')}\n  </tr>`)
  }
  const cierre = `<img src="imagenes/cierre.svg" width="100%" alt="${limpio(datos.cierre)}">`

  const cae = n => `<img src="imagenes/caida-${n}.svg" width="100%" alt="">`

  return `<img src="imagenes/banner.gif" width="100%" alt="Una persona programa y los cuadritos verdes de sus commits forman el nombre JHOSEP">

${cae(1)}

# ${datos.saludo}

${datos.presentacion}

## Proyectos

<table>
${filas.join('\n')}
</table>

${cae(2)}

## Más proyectos

| Proyecto | Qué es |
|---|---|
${datos.demos.map(d => `| [${d.repo}](${enlace(d.repo)}) | ${d.texto} |`).join('\n')}

${cae(3)}

## Con qué trabajo

<img src="imagenes/lenguajes.svg" width="100%" alt="${limpio(datos.lenguajes.join(', '))}">

${cae(4)}

## Contacto

${datos.linkedin ? `<a href="${datos.linkedin}">${cierre}</a>\n\n[Escríbeme por LinkedIn](${datos.linkedin})` : cierre}
`
}

for (const a of fs.readdirSync(carpeta)) if (/^proyecto-.*\.svg$/.test(a)) fs.unlinkSync(path.join(carpeta, a))
datos.proyectos.forEach(p => guardar(archivo(p), tarjeta(p)))
guardar('lenguajes.svg', teclado(datos.lenguajes))
for (const n of [1, 2, 3, 4]) guardar(`caida-${n}.svg`, caida(n))
guardar('cierre.svg', cuadritos(datos.cierre))
fs.writeFileSync(path.join(__dirname, 'README.md'), readme())
console.log(`Listo: ${datos.proyectos.length} proyectos y ${datos.lenguajes.length} lenguajes`)
