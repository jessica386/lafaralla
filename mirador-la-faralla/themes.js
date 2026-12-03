/* =============================================================================
   themes.js — TEMAS POR CELEBRACIÓN (Navidad, San Valentín, etc.)
   -----------------------------------------------------------------------------
   Qué hace: según la fecha de HOY en Costa Rica, activa un tema que cambia
   la portada: colores, tipografía, decoraciones, partículas y saludos.

   CÓMO PROBARLO:   index.html?tema=navidad   |   index.html?tema=ninguno
   TUS PROPIAS FOTOS: si existe  images/temas/<id>.jpg  se usa como portada.

   DÓNDE SE EDITA CADA COSA:
     • Fechas, textos, efectos de un tema → arreglo TEMAS (sección 4).
     • Colores de cada tema (botones, fondos…) → themes.css  (html[data-tema="<id>"]).
     • Cómo se dibuja cada decoración → sección 3 (funciones crear…).

   Para agregar un tema: copia un bloque de TEMAS, cambia el id, y añade su
   paleta en themes.css con el mismo id.
   ============================================================================= */
(function () {
  'use strict';

  /* ===========================================================================
     1. CONSTANTES
     =========================================================================== */
  const CARPETA_IMAGENES = 'images/';
  const ZONA_HORARIA = 'America/Costa_Rica';          // Para que "hoy" sea la fecha de Costa Rica
  const FUENTE_PREDETERMINADA = 'Cormorant Garamond'; // Ya viene cargada en style.css
  const PRIMER_RETRASO_FUEGOS_MS = 50;                // Espera a que el canvas tenga tamaño real
  const INTERVALO_EXPLOSIONES_MS = 1500;              // Cada cuánto estalla un fuego artificial
  const PARTICULAS_POR_EXPLOSION = 80;
  const ANCHO_LIENZO_GUIRNALDA = 1440;                // Ancho del dibujo SVG de la guirnalda (unidades SVG)
  const COLORES_LUCES_NAVIDAD = ['#ff5a4f', '#ffd45e', '#6be38a', '#6ec6ff'];

  // Corazón en SVG. "COLOR" se reemplaza por el color de cada partícula.
  const CORAZON_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
      '<path fill="COLOR" d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/>' +
    '</svg>';

  /* ===========================================================================
     2. UTILIDADES GENERALES
     =========================================================================== */

  /** Número decimal al azar entre minimo y maximo. */
  const numeroAleatorio = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);

  /** Crea un elemento HTML con clase CSS y estilos en línea opcionales. */
  function crearElemento(etiqueta, clase, estiloCss) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (estiloCss) elemento.style.cssText = estiloCss;
    return elemento;
  }

  /** Envuelve un dibujo SVG dentro de un <div> posicionable con CSS.
   *  @param {string} viewBox        Área del dibujo, ej. "0 0 40 70".
   *  @param {string} contenidoSvg   Formas SVG (texto).
   *  @param {string} estiloCss      Posición y tamaño del <div>.
   *  @param {string} clase          Clase CSS (animaciones en themes.css).
   *  @param {string} [ajuste]       preserveAspectRatio (por defecto "xMidYMid slice"). */
  function crearCapaSvg(viewBox, contenidoSvg, estiloCss, clase, ajuste) {
    const capa = crearElemento('div', clase, estiloCss);
    capa.innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="100%" height="100%" ` +
      `preserveAspectRatio="${ajuste || 'xMidYMid slice'}">${contenidoSvg}</svg>`;
    return capa;
  }

  /** Contenedor vacío que cubre toda la portada; se llena con decoraciones sueltas. */
  function crearGrupoDeDecoraciones() {
    const grupo = crearElemento('div', 'grp');
    grupo.style.inset = '0';
    return grupo;
  }

  /* ===========================================================================
     3. DECORACIONES (cada función devuelve un elemento listo para la portada)
     =========================================================================== */

  /** Guirnalda colgante en la parte alta de la portada.
   *  @param {'luz'|'corazon'|'banderin'} tipo  Qué cuelga del cable.
   *  @param {string[]} colores                  Se reparten en orden entre los adornos. */
  function crearGuirnalda(tipo, colores) {
    const TRAMOS = 4;                                  // Cuántas "U" forma el cable
    const anchoTramo = ANCHO_LIENZO_GUIRNALDA / TRAMOS;
    const alturaAnclaje = 0;                           // Y donde el cable se sujeta
    const caida = 50;                                  // Cuánto cuelga el cable en el centro
    const adornosPorTramo = tipo === 'luz' ? 9 : 8;

    let trazoCable = `M0 ${alturaAnclaje}`;
    let adornos = '';

    for (let tramo = 0; tramo < TRAMOS; tramo++) {
      const xInicio = tramo * anchoTramo;
      const xFin = xInicio + anchoTramo;
      const xControl = xInicio + anchoTramo / 2;             // Punto que curva el cable
      const yControl = alturaAnclaje + caida * 2;
      trazoCable += `Q${xControl} ${yControl} ${xFin} ${alturaAnclaje}`;

      for (let n = 1; n <= adornosPorTramo; n++) {
        // Posición del adorno sobre la curva (curva de Bézier cuadrática), con t entre 0 y 1.
        const t = n / (adornosPorTramo + 1);
        const x = (1 - t) ** 2 * xInicio + 2 * (1 - t) * t * xControl + t * t * xFin;
        const y = (1 - t) ** 2 * alturaAnclaje + 2 * (1 - t) * t * yControl + t * t * alturaAnclaje;
        const color = colores[(tramo * adornosPorTramo + n) % colores.length];

        if (tipo === 'luz') {
          const retrasoParpadeo = ((n * 0.37 + tramo * 0.21) % 2.4).toFixed(2);
          adornos += `<g class="tw" style="animation-delay:${retrasoParpadeo}s">` +
            `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 8}" stroke="#1b1b1b" stroke-width="3"/>` +
            `<ellipse cx="${x}" cy="${y + 17}" rx="13" ry="15" fill="${color}" opacity=".22"/>` +
            `<ellipse cx="${x}" cy="${y + 17}" rx="5.5" ry="9" fill="${color}"/></g>`;
        } else if (tipo === 'corazon') {
          adornos += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 14}" stroke="rgba(255,255,255,.6)"/>` +
            `<g transform="translate(${x - 15} ${y + 12}) scale(1.25)">` +
            `<path class="sw" style="animation-delay:${(n * 0.23).toFixed(2)}s" ` +
            `d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z" fill="${color}"/></g>`;
        } else { // 'banderin'
          adornos += `<path class="sw" style="animation-delay:${(n * 0.23).toFixed(2)}s" ` +
            `d="M${x - 17} ${y}L${x + 17} ${y}L${x} ${y + 46}z" fill="${color}" stroke="rgba(0,0,0,.18)"/>`;
        }
      }
    }
    return crearCapaSvg(
      `0 0 ${ANCHO_LIENZO_GUIRNALDA} 170`,
      `<path d="${trazoCable}" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2.5"/>${adornos}`,
      '', 'tema-top', 'xMidYMin slice');
  }

  /** Lluvia de partículas CSS (nieve, pétalos, destellos…) sobre toda la página.
   *  @param {number} cantidad  Cuántas partículas.
   *  @param {object} opciones
   *    tamanoPx          [min, max]  Tamaño en píxeles.
   *    proporcionAltura  número      Alto = tamaño × esto (opcional; por defecto cuadradas).
   *    colores           string[]    Se reparten en orden.
   *    bordeRedondeado   string      border-radius CSS (si no usa plantillaSvg).
   *    plantillaSvg      string      SVG con la palabra COLOR a reemplazar (opcional).
   *    duracionSeg       [min, max]  Segundos que tarda en caer.
   *    rotar             boolean     Si gira mientras cae.
   *    desenfoquePx      número      Desenfoque (opcional). */
  function crearLluviaDeParticulas(cantidad, opciones) {
    const capa = crearElemento('div', 'tema-fx');
    capa.setAttribute('aria-hidden', 'true');

    for (let i = 0; i < cantidad; i++) {
      const tamano = numeroAleatorio(...opciones.tamanoPx);
      const alto = opciones.proporcionAltura ? tamano * opciones.proporcionAltura : tamano;
      const color = opciones.colores[i % opciones.colores.length];

      const apariencia = opciones.plantillaSvg
        ? `background:url("data:image/svg+xml,${encodeURIComponent(opciones.plantillaSvg.replace('COLOR', color))}") center/contain no-repeat;`
        : `background:${color};border-radius:${opciones.bordeRedondeado};`;

      const particula = crearElemento('i', '',
        `left:${numeroAleatorio(0, 100)}%;width:${tamano}px;height:${alto}px;${apariencia}` +
        `opacity:${numeroAleatorio(0.55, 0.95)};` +
        `animation-duration:${numeroAleatorio(...opciones.duracionSeg)}s;` +
        `animation-delay:-${numeroAleatorio(0, 22)}s;` +                // Negativo: empiezan "ya cayendo"
        `--dx:${numeroAleatorio(-70, 70)}px;` +                         // Desvío lateral (lo usa el keyframe "caer")
        `--rot:${opciones.rotar ? numeroAleatorio(180, 540) : 0}deg;` +
        `${opciones.desenfoquePx ? `filter:blur(${opciones.desenfoquePx}px)` : ''}`);
      capa.appendChild(particula);
    }
    document.body.appendChild(capa);
  }

  /** Silueta de pinos oscuros en la parte baja de la portada (Navidad). */
  function crearSiluetaDePinos() {
    const LIENZO_Y_BASE = 700;
    let trazo = '';
    let x = -20;
    while (x < 1480) {
      const alturaPino = numeroAleatorio(70, 150);
      const anchoBase = alturaPino * 0.36;
      for (let capa = 0; capa < 3; capa++) {                       // Cada pino = 3 triángulos apilados
        const base = LIENZO_Y_BASE - capa * alturaPino * 0.26;
        const punta = base - alturaPino * 0.5;
        const anchoCapa = anchoBase * (1 - capa * 0.22);
        trazo += `M${x - anchoCapa} ${base}L${x} ${punta}L${x + anchoCapa} ${base}Z`;
      }
      trazo += `M${x - 4} ${LIENZO_Y_BASE}h8v-30h-8z`;             // Tronco
      x += numeroAleatorio(26, 50);                                // Separación hasta el siguiente pino
    }
    return crearCapaSvg('0 560 1440 140',
      `<path d="${trazo}M0 700h1440v1H0z" fill="#06180f" opacity=".92"/>`,
      'height:clamp(70px,11vw,150px)', 'tema-low', 'xMidYMax slice');
  }

  /** Rayos de luz que bajan desde arriba (Semana Santa, Virgen de los Ángeles).
   *  @param {string} color         Color CSS de los rayos (con transparencia).
   *  @param {number} posicionXPct  Dónde nace el haz, de 0 a 100 (% del ancho). */
  function crearRayosDeLuz(color, posicionXPct) {
    return crearElemento('div', '',
      `inset:0;background:repeating-conic-gradient(from 168deg at ${posicionXPct}% -12%,${color} 0 3.5deg,transparent 3.5deg 10deg);` +
      '-webkit-mask-image:linear-gradient(#000,transparent 85%);mask-image:linear-gradient(#000,transparent 85%)');
  }

  /** Devuelve el SVG de una flor de 6 pétalos centrada en (x, y). */
  function dibujarFlor(x, y, radio, color) {
    let petalos = '';
    for (let i = 0; i < 6; i++) {
      petalos += `<ellipse cx="0" cy="${-radio * 0.95}" rx="${radio * 0.52}" ry="${radio}" ` +
                 `transform="rotate(${i * 60})" fill="${color}"/>`;
    }
    return `<g transform="translate(${x} ${y})">${petalos}<circle r="${radio * 0.38}" fill="#F6D58A"/></g>`;
  }

  /** Ramo de flores en la esquina inferior derecha (Día de la Madre). */
  function crearRamoDeFlores() {
    let dibujo =
      '<g stroke="#2f6b3a" stroke-width="5" fill="none" stroke-linecap="round">' +
        '<path d="M200 260C190 200 150 150 110 95M200 260C205 190 230 130 262 70M200 260C215 210 290 170 330 140"/></g>' +
      '<g fill="#3d8a4a"><ellipse cx="160" cy="190" rx="26" ry="10" transform="rotate(-35 160 190)"/>' +
        '<ellipse cx="248" cy="175" rx="26" ry="10" transform="rotate(35 248 175)"/></g>';
    dibujo += dibujarFlor(110, 92, 24, '#F2A7C3') + dibujarFlor(262, 68, 28, '#E8668F') +
              dibujarFlor(330, 140, 20, '#F7C6D8') + dibujarFlor(180, 150, 17, '#FFFFFF');
    return crearCapaSvg('0 0 400 260', dibujo,
      'right:2%;bottom:-8px;height:min(260px,48%);width:auto;aspect-ratio:400/260', '', 'xMaxYMax meet');
  }

  /** Faroles flotantes y balanceándose (15 de setiembre). */
  function crearFaroles() {
    const CANTIDAD = 7;
    const COLORES = ['#F2A33A', '#E8663A', '#F4C95D'];
    const grupo = crearGrupoDeDecoraciones();
    for (let i = 0; i < CANTIDAD; i++) {
      const escala = numeroAleatorio(0.8, 1.4);
      const color = COLORES[i % COLORES.length];
      grupo.appendChild(crearCapaSvg('0 0 40 70',
        '<line x1="20" y1="0" x2="20" y2="14" stroke="#ddd"/>' +
        `<ellipse cx="20" cy="40" rx="26" ry="26" fill="${color}" opacity=".28"/>` +
        '<rect x="8" y="14" width="24" height="6" rx="2" fill="#5a3a1a"/>' +
        `<path d="M10 20h20l3 26q-13 8-26 0z" fill="${color}"/>` +
        '<rect x="10" y="46" width="20" height="5" rx="2" fill="#5a3a1a"/>',
        `left:${5 + i * 13 + numeroAleatorio(-3, 3)}%;top:${numeroAleatorio(16, 42)}%;` +
        `width:${40 * escala}px;height:${70 * escala}px;animation-delay:-${numeroAleatorio(0, 5).toFixed(1)}s`,
        'flota', 'xMidYMid meet'));
    }
    return grupo;
  }

  /** Franja con los colores de la bandera de Costa Rica al pie de la portada. */
  function crearFranjaBandera() {
    return crearElemento('div', '',
      'left:0;right:0;bottom:0;height:12px;' +
      'background:linear-gradient(#002B7F 0 33%,#fff 33% 66%,#CE1126 66%)');
  }

  /** Fuegos artificiales dibujados en un <canvas> (Año Nuevo).
   *  Cada explosión crea PARTICULAS_POR_EXPLOSION chispas que caen y se apagan. */
  function crearFuegosArtificiales() {
    const lienzo = crearElemento('canvas');
    // Con "reducir movimiento" activado devolvemos un lienzo vacío (sin animar).
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return lienzo;

    const contexto = lienzo.getContext('2d');
    const COLORES_CHISPAS = ['#F2D27A', '#fff', '#ffb86b', '#9ad0ff'];
    let ancho, alto;
    let chispas = [];                                   // Chispas vivas: {x, y, vx, vy, vida, color}

    const ajustarTamanoDelLienzo = () => {
      ancho = lienzo.width = lienzo.offsetWidth;
      alto = lienzo.height = lienzo.offsetHeight;
    };

    function crearExplosion() {
      if (document.hidden) return;                      // Pestaña oculta: no acumular chispas
      const centroX = numeroAleatorio(0.12, 0.88) * ancho;
      const centroY = numeroAleatorio(0.12, 0.5) * alto;
      const color = COLORES_CHISPAS[Math.floor(numeroAleatorio(0, COLORES_CHISPAS.length))];
      for (let i = 0; i < PARTICULAS_POR_EXPLOSION; i++) {
        const angulo = (i / PARTICULAS_POR_EXPLOSION) * 2 * Math.PI;
        const velocidad = numeroAleatorio(1, 4.2);
        chispas.push({ x: centroX, y: centroY,
                       vx: Math.cos(angulo) * velocidad, vy: Math.sin(angulo) * velocidad,
                       vida: 1, color });
      }
    }

    function dibujarCuadro() {
      // Borra un poco el cuadro anterior para dejar una estela.
      contexto.globalCompositeOperation = 'destination-out';
      contexto.fillStyle = 'rgba(0,0,0,.16)';
      contexto.fillRect(0, 0, ancho, alto);
      contexto.globalCompositeOperation = 'lighter';

      chispas = chispas.filter((chispa) => chispa.vida > 0);
      chispas.forEach((chispa) => {
        chispa.x += chispa.vx;
        chispa.y += chispa.vy;
        chispa.vx *= 0.97;                              // Fricción del aire
        chispa.vy = chispa.vy * 0.97 + 0.045;           // Fricción + gravedad
        chispa.vida -= 0.012;
        contexto.globalAlpha = Math.max(chispa.vida, 0);
        contexto.fillStyle = chispa.color;
        contexto.fillRect(chispa.x, chispa.y, 2.5, 2.5);
      });
      requestAnimationFrame(dibujarCuadro);
    }

    setTimeout(() => {
      ajustarTamanoDelLienzo();
      crearExplosion();
      setInterval(crearExplosion, INTERVALO_EXPLOSIONES_MS);
      window.addEventListener('resize', ajustarTamanoDelLienzo);
      dibujarCuadro();
    }, PRIMER_RETRASO_FUEGOS_MS);

    return lienzo;
  }

  /* ===========================================================================
     4. DATOS DE LOS TEMAS
     ---------------------------------------------------------------------------
     Cada tema tiene:
       id            Nombre interno. Debe coincidir con themes.css y con images/temas/<id>.jpg
       fechas        Rango anual { desdeMes, desdeDia, hastaMes, hastaDia } (puede cruzar de
                     diciembre a enero), o una función (anio) => rango, para fechas móviles.
       prioridad     Si dos temas coinciden en una fecha gana el de mayor número (por defecto 1).
       fuenteTitulos Tipografía de los títulos (Google Fonts).
       imagenesPortada (opcional) Fotos candidatas; se usa la primera que exista.
       nombre        Etiqueta sobre el título {es, en}.
       mensajeFooter Saludo al pie de la página {es, en}.
       degradado     Capa de color sobre la portada (CSS).
       crearDecoraciones()  Devuelve la lista de decoraciones de la portada.
       crearParticulas()    (opcional) Lanza partículas que caen.
     ========================================================================= */
  const TEMAS = [
    {
      id: 'san-valentin',
      fechas: { desdeMes: 2, desdeDia: 12, hastaMes: 2, hastaDia: 14 },
      fuenteTitulos: 'Playfair Display',
      nombre: { es: 'San Valentín', en: "Valentine's Day" },
      mensajeFooter: { es: 'Celebren el amor con un atardecer entre las nubes.', en: 'Celebrate love with a sunset above the clouds.' },
      degradado: 'linear-gradient(180deg,rgba(70,8,30,.6),rgba(180,40,80,.2) 60%,rgba(40,5,20,.55))',
      crearDecoraciones: () => [crearGuirnalda('corazon', ['#E8446F', '#F7A1B8', '#fff', '#B3234F'])],
      crearParticulas: () => crearLluviaDeParticulas(20, {
        tamanoPx: [12, 22], colores: ['#E8446F', '#F7A1B8', '#fff', '#C93A62'],
        plantillaSvg: CORAZON_SVG, duracionSeg: [12, 22], rotar: true })
    },
    {
      id: 'independencia-15',
      fechas: { desdeMes: 9, desdeDia: 15, hastaMes: 9, hastaDia: 15 },
      prioridad: 2,                                       // Gana a "independencia" el día 15
      fuenteTitulos: 'Playfair Display',
      imagenesPortada: [CARPETA_IMAGENES + 'corazon-bandera-dia.jpg', CARPETA_IMAGENES + 'bandera.jpg'],
      nombre: { es: 'Día de la Independencia', en: 'Independence Day' },
      mensajeFooter: { es: 'Hoy celebramos 15 de setiembre con luz, faroles y orgullo costarricense.', en: 'Today we celebrate September 15th with lanterns, light and Costa Rican pride.' },
      degradado: 'linear-gradient(180deg,rgba(11,31,75,.62),rgba(60,40,90,.25) 60%,rgba(120,10,25,.45))',
      crearDecoraciones: () => [crearFaroles(), crearGuirnalda('banderin', ['#0B3AA8', '#fff', '#CE1126', '#fff']), crearFranjaBandera()]
    },
    {
      id: 'anio-nuevo',
      fechas: { desdeMes: 12, desdeDia: 31, hastaMes: 1, hastaDia: 3 },
      prioridad: 2,                                       // Gana a "navidad" del 31 dic al 3 ene
      fuenteTitulos: 'Cinzel',
      imagenesPortada: [CARPETA_IMAGENES + 'noche-luces.jpg'],
      nombre: { es: 'Feliz Año Nuevo', en: 'Happy New Year' },
      mensajeFooter: { es: 'Gracias por ser parte de La Faralla. Que este año esté lleno de buenos atardeceres.', en: 'Thank you for being part of La Faralla. May this year bring many beautiful sunsets.' },
      degradado: 'linear-gradient(180deg,rgba(8,8,28,.82),rgba(20,18,50,.55) 60%,rgba(10,8,25,.6))',
      crearDecoraciones: () => [crearFuegosArtificiales()],
      crearParticulas: () => crearLluviaDeParticulas(26, {
        tamanoPx: [3, 7], colores: ['#F2D27A', '#fff', '#E8B96A'],
        bordeRedondeado: '50%', duracionSeg: [14, 26], desenfoquePx: 0.6 })
    },
    {
      id: 'semana-santa',
      fechas: calcularRangoSemanaSanta,                   // Fecha MÓVIL: cambia cada año
      fuenteTitulos: 'Cinzel',
      nombre: { es: 'Semana Santa', en: 'Holy Week' },
      mensajeFooter: { es: 'Días de recogimiento y descanso frente al bosque.', en: 'Days of reflection and rest in front of the forest.' },
      degradado: 'linear-gradient(180deg,rgba(40,20,60,.7),rgba(60,30,85,.35) 60%,rgba(25,12,40,.55))',
      crearDecoraciones: () => [crearRayosDeLuz('rgba(255,235,190,.2)', 50)]
    },
    {
      id: 'virgen',
      fechas: { desdeMes: 8, desdeDia: 1, hastaMes: 8, hastaDia: 2 },
      fuenteTitulos: 'Cormorant Garamond',
      nombre: { es: 'Virgen de los Ángeles', en: 'Our Lady of the Angels' },
      mensajeFooter: { es: 'Que la paz de la Negrita acompañe a su familia.', en: 'May peace be with you and your family.' },
      degradado: 'linear-gradient(180deg,rgba(40,90,150,.45),rgba(150,200,240,.15) 60%,rgba(20,50,90,.45))',
      crearDecoraciones: () => [crearRayosDeLuz('rgba(255,255,255,.26)', 50)],
      crearParticulas: () => crearLluviaDeParticulas(18, {
        tamanoPx: [3, 6], colores: ['#fff', '#F7E7A9'],
        bordeRedondeado: '50%', duracionSeg: [18, 30], desenfoquePx: 0.8 })
    },
    {
      id: 'madre',
      fechas: { desdeMes: 8, desdeDia: 13, hastaMes: 8, hastaDia: 15 },
      fuenteTitulos: 'Playfair Display',
      imagenesPortada: [CARPETA_IMAGENES + 'flores-corazon.jpg'],
      nombre: { es: 'Día de la Madre', en: "Mother's Day" },
      mensajeFooter: { es: 'Invita a mamá a un atardecer que nunca olvidará.', en: 'Treat mom to a sunset she will never forget.' },
      degradado: 'linear-gradient(180deg,rgba(90,30,55,.45),rgba(200,90,130,.15) 60%,rgba(50,15,30,.5))',
      crearDecoraciones: () => [crearRamoDeFlores()],
      crearParticulas: () => crearLluviaDeParticulas(22, {
        tamanoPx: [9, 16], proporcionAltura: 1.35, colores: ['#F2A7C3', '#E8668F', '#FBD3E1', '#fff'],
        bordeRedondeado: '100% 0 100% 0', duracionSeg: [12, 22], rotar: true })
    },
    {
      id: 'independencia',
      fechas: { desdeMes: 9, desdeDia: 1, hastaMes: 9, hastaDia: 15 },
      fuenteTitulos: 'Playfair Display',
      imagenesPortada: [CARPETA_IMAGENES + 'corazon-bandera-dia.jpg', CARPETA_IMAGENES + 'bandera.jpg'],
      nombre: { es: 'Independencia de Costa Rica', en: 'Costa Rican Independence' },
      mensajeFooter: { es: 'Vive la independencia con vista al valle, en familia.', en: 'Celebrate independence with a valley view, with your family.' },
      degradado: 'linear-gradient(180deg,rgba(11,31,75,.6),rgba(40,60,130,.2) 60%,rgba(120,10,25,.4))',
      crearDecoraciones: () => [crearGuirnalda('banderin', ['#0B3AA8', '#fff', '#CE1126', '#fff']), crearFranjaBandera()]
    },
    {
      id: 'navidad',
      fechas: { desdeMes: 12, desdeDia: 1, hastaMes: 1, hastaDia: 6 },
      fuenteTitulos: 'Playfair Display',
      imagenesPortada: [CARPETA_IMAGENES + 'arco-navideno.jpg'],
      nombre: { es: 'Feliz Navidad', en: 'Merry Christmas' },
      mensajeFooter: { es: 'Les deseamos una Navidad llena de paz y buenos momentos.', en: 'Wishing you a Christmas full of peace and good moments.' },
      degradado: 'linear-gradient(180deg,rgba(6,28,48,.58),rgba(12,50,32,.25) 55%,rgba(6,20,14,.35))',
      crearDecoraciones: () => [crearSiluetaDePinos(), crearGuirnalda('luz', COLORES_LUCES_NAVIDAD)],
      crearParticulas: () => crearLluviaDeParticulas(34, {
        tamanoPx: [3, 8], colores: ['#fff'],
        bordeRedondeado: '50%', duracionSeg: [10, 20], desenfoquePx: 0.5 })
    }
  ];

  /* ===========================================================================
     5. FECHAS: "¿qué día es hoy?" y "¿cae dentro de este rango?"
     =========================================================================== */

  /** Fecha de hoy según Costa Rica (no la del dispositivo). */
  function obtenerFechaDeHoy() {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: ZONA_HORARIA, year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(new Date());
    const valorDe = (tipo) => Number(partes.find((parte) => parte.type === tipo).value);
    return { anio: valorDe('year'), mes: valorDe('month'), dia: valorDe('day') };
  }

  /** Domingo de Pascua de un año (algoritmo de Meeus/Jones/Butcher, calendario gregoriano). */
  function calcularDomingoDePascua(anio) {
    const a = anio % 19;
    const b = Math.floor(anio / 100);
    const c = anio % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(anio, mes - 1, dia));
  }

  /** Semana Santa = desde el Domingo de Ramos (7 días antes) hasta el Domingo de Pascua. */
  function calcularRangoSemanaSanta(anio) {
    const pascua = calcularDomingoDePascua(anio);
    const ramos = new Date(pascua);
    ramos.setUTCDate(pascua.getUTCDate() - 7);
    return {
      desdeMes: ramos.getUTCMonth() + 1, desdeDia: ramos.getUTCDate(),
      hastaMes: pascua.getUTCMonth() + 1, hastaDia: pascua.getUTCDate()
    };
  }

  /** ¿La fecha cae en el rango? Compara números tipo MMDD (12 de feb → 212).
   *  Si el rango cruza de año (31 dic → 3 ene), "desde" es mayor que "hasta". */
  function fechaEstaEnRango(fecha, rango) {
    const hoy = fecha.mes * 100 + fecha.dia;
    const desde = rango.desdeMes * 100 + rango.desdeDia;
    const hasta = rango.hastaMes * 100 + rango.hastaDia;
    return desde <= hasta ? (hoy >= desde && hoy <= hasta) : (hoy >= desde || hoy <= hasta);
  }

  /** Tema que corresponde a la fecha dada (el de mayor prioridad), o undefined. */
  function buscarTemaDeLaFecha(fecha) {
    const temasPorPrioridad = [...TEMAS].sort((a, b) => (b.prioridad ?? 1) - (a.prioridad ?? 1));
    return temasPorPrioridad.find((tema) => {
      const rango = typeof tema.fechas === 'function' ? tema.fechas(fecha.anio) : tema.fechas;
      return fechaEstaEnRango(fecha, rango);
    });
  }

  /** Tema que se mostrará: el pedido en la URL (?tema=…) o el de hoy. null = sin tema. */
  function elegirTemaActivo() {
    const temaPedido = new URLSearchParams(location.search).get('tema');
    if (temaPedido === 'ninguno') return null;
    if (temaPedido) return TEMAS.find((tema) => tema.id === temaPedido);
    return buscarTemaDeLaFecha(obtenerFechaDeHoy());
  }

  /* ===========================================================================
     6. APLICAR EL TEMA A LA PÁGINA
     =========================================================================== */
  const temaActivo = elegirTemaActivo();
  if (!temaActivo) return;                              // Sin tema: la página queda normal

  // 6.1 Se hace de inmediato (antes de pintar) para evitar un parpadeo de colores.
  const raizDocumento = document.documentElement;
  raizDocumento.dataset.tema = temaActivo.id;           // themes.css reacciona a data-tema="<id>"
  raizDocumento.style.setProperty('--disp', `'${temaActivo.fuenteTitulos}'`);
  if (temaActivo.fuenteTitulos !== FUENTE_PREDETERMINADA) {
    const enlaceFuente = crearElemento('link');
    enlaceFuente.rel = 'stylesheet';
    enlaceFuente.href = 'https://fonts.googleapis.com/css2?family=' +
      temaActivo.fuenteTitulos.replace(/ /g, '+') + ':wght@400;500;600;700&display=swap';
    document.head.appendChild(enlaceFuente);
  }

  // 6.2 Se hace cuando el HTML ya existe: escena, etiqueta, saludo y foto de portada.
  document.addEventListener('DOMContentLoaded', () => {
    const portada = document.querySelector('.hero');
    const imagenPortada = portada.querySelector('img');
    const idiomaEsIngles = () => raizDocumento.lang === 'en';

    // Escena: degradado + decoraciones sobre la portada
    const escena = crearElemento('div', 'tema-scene');
    escena.style.background = temaActivo.degradado;
    escena.setAttribute('aria-hidden', 'true');
    temaActivo.crearDecoraciones().forEach((decoracion) => escena.appendChild(decoracion));
    portada.appendChild(escena);

    // Partículas (solo si la persona no pidió reducir el movimiento)
    if (temaActivo.crearParticulas && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      temaActivo.crearParticulas();
    }

    // Etiqueta sobre el título y saludo en el pie de página
    const etiquetaTema = crearElemento('div', 'tema-badge');
    document.querySelector('.hero-in').prepend(etiquetaTema);
    const saludoPie = crearElemento('span', 'tema-saludo');
    document.querySelector('footer .wrap').prepend(saludoPie);

    function actualizarTextosDelTema() {
      const idioma = idiomaEsIngles() ? 'en' : 'es';
      etiquetaTema.textContent = temaActivo.nombre[idioma];
      saludoPie.textContent = temaActivo.mensajeFooter[idioma];
    }
    actualizarTextosDelTema();
    new MutationObserver(actualizarTextosDelTema)
      .observe(raizDocumento, { attributes: true, attributeFilter: ['lang'] });

    // Foto de portada: prueba images/temas/<id>.jpg y luego las del tema; usa la primera que cargue.
    const fotosCandidatas = [CARPETA_IMAGENES + 'temas/' + temaActivo.id + '.jpg', ...(temaActivo.imagenesPortada || [])];
    (function probarFoto(indice) {
      if (indice >= fotosCandidatas.length) return;
      const prueba = new Image();
      prueba.onload = () => { imagenPortada.src = fotosCandidatas[indice]; };
      prueba.onerror = () => probarFoto(indice + 1);
      prueba.src = fotosCandidatas[indice];
    })(0);
  });
})();
