/* =============================================================================
   main.js — COMPORTAMIENTO GENERAL DE LA PÁGINA
   -----------------------------------------------------------------------------
   Qué hace:
     1. Rellena enlaces/precios con los datos de config.js.
     2. Cambia el estilo de la barra de navegación al hacer scroll.
     3. Abre las fotos de la galería en un visor (lightbox).
     4. Traduce la página español ⇄ inglés (usa traducciones.js).

   CONTRATO DE IDIOMA: el idioma activo vive SOLO en <html lang="es|en">.
   themes.js y bogi.js lo leen y vigilan ese atributo, no necesitan más.

   IMPORTANTE: este archivo debe cargarse ANTES que themes.js y bogi.js, para
   recoger los textos de la página antes de que ellos agreguen los suyos.
   ============================================================================= */
(function () {
  'use strict';

  /* ---------- Constantes ---------- */
  const UMBRAL_SCROLL_BARRA_PX = 40;          // Scroll desde el que la barra cambia de estilo
  const CLAVE_IDIOMA_GUARDADO = 'lang';       // Nombre bajo el que se guarda en localStorage
  const IDIOMA_ESPANOL = 'es';
  const IDIOMA_INGLES = 'en';

  /* ---------- 1. Datos del negocio (config.js) ---------- */

  /** Pone el enlace de WhatsApp correcto (según idioma) en todos los
   *  elementos marcados con data-whatsapp, y el número visible donde diga
   *  data-whatsapp-numero. */
  function aplicarDatosWhatsapp(idioma) {
    const url = construirUrlWhatsapp(SITIO.whatsapp.mensajeInicial[idioma]);
    document.querySelectorAll('[data-whatsapp]').forEach((enlace) => { enlace.href = url; });
    document.querySelectorAll('[data-whatsapp-numero]').forEach((el) => {
      el.textContent = SITIO.whatsapp.numeroVisible;
    });
  }

  /** Rellena los precios (data-precio="entradaPorPersona", etc.) y el enlace de mapas. */
  function aplicarPreciosYMapa() {
    document.querySelectorAll('[data-precio]').forEach((el) => {
      const monto = SITIO.precios[el.dataset.precio];
      if (monto !== undefined) el.textContent = formatearColones(monto);
    });
    document.querySelectorAll('[data-mapa]').forEach((enlace) => { enlace.href = SITIO.urlGoogleMaps; });
  }

  /* ---------- 2. Barra de navegación ---------- */

  /** Agrega la clase "scrolled" a la barra cuando se baja la página. */
  function activarEstiloBarraAlHacerScroll() {
    const barraNavegacion = document.getElementById('nav');
    const actualizar = () =>
      barraNavegacion.classList.toggle('scrolled', window.scrollY > UMBRAL_SCROLL_BARRA_PX);
    window.addEventListener('scroll', actualizar, { passive: true });
    actualizar();
  }

  /** Menú hamburguesa accesible para móvil: abre/cierra con animación, Escape, resize y clic en enlaces. */
  function activarMenuMovil() {
    const nav = document.getElementById('nav');
    const boton = document.getElementById('nav-toggle');
    const lista = document.getElementById('nav-links');
    if (!nav || !boton || !lista) return;

    const cerrarMenu = () => {
      lista.classList.remove('open');
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir menú');
      document.body.classList.remove('menu-open');
    };

    const abrirMenu = () => {
      lista.classList.add('open');
      boton.setAttribute('aria-expanded', 'true');
      boton.setAttribute('aria-label', 'Cerrar menú');
      document.body.classList.add('menu-open');
    };

    boton.addEventListener('click', () => {
      if (lista.classList.contains('open')) cerrarMenu();
      else abrirMenu();
    });

    lista.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', cerrarMenu));

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && lista.classList.contains('open')) cerrarMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) cerrarMenu();
    }, { passive: true });
  }

  /* ---------- Reseñas de Google (integración opcional segura) ---------- */

  const RUTA_ESTRELLA_GOOGLE = 'M12 2.2l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.27l-5.9 3.1 1.13-6.57L2.45 9.14l6.6-.96L12 2.2z';

  /** Idioma activo de la página, compatible con el sistema EN/ES de main.js. */
  function obtenerIdiomaActivo() {
    return document.documentElement.lang === 'en' ? 'en' : 'es';
  }

  /** Número seguro para calificaciones y totales. */
  function numeroSeguro(valor, porDefecto = null) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : porDefecto;
  }

  /** Devuelve una etiqueta de estrellas sin interpretar texto de la API. */
  function crearEstrellas(calificacion, total = 5) {
    const valor = Math.max(0, Math.min(total, numeroSeguro(calificacion, 0) || 0));
    const redondeado = Math.round(valor);
    const idioma = obtenerIdiomaActivo();
    const etiqueta = idioma === 'en'
      ? `${valor} out of ${total} stars`
      : `${valor} de ${total} estrellas`;

    let estrellas = `<span class="stars" role="img" aria-label="${etiqueta}">`;
    for (let i = 1; i <= total; i += 1) {
      const llena = i <= redondeado;
      estrellas += `<svg class="star${llena ? '' : ' star-empty'}" viewBox="0 0 24 24" aria-hidden="true"><path d="${RUTA_ESTRELLA_GOOGLE}"/></svg>`;
    }
    estrellas += '</span>';
    return estrellas;
  }

  /** Normaliza tanto una respuesta de Google Places como un JSON propio de /api/google-reviews. */
  function normalizarResenasGoogle(datos) {
    const resultado = datos && datos.result ? datos.result : datos;
    const lista = Array.isArray(resultado && resultado.reviews)
      ? resultado.reviews
      : (Array.isArray(resultado && resultado.items) ? resultado.items : []);

    return {
      rating: numeroSeguro(resultado && (resultado.rating ?? resultado.ratingValue), null),
      totalReviews: numeroSeguro(resultado && (resultado.user_ratings_total ?? resultado.totalReviews ?? resultado.reviewCount), null),
      reviews: lista.map((resena) => ({
        author: resena.author_name || resena.author || resena.authorName || 'Visitante',
        rating: numeroSeguro(resena.rating ?? resena.ratingValue, 5),
        text: resena.text || resena.comment || resena.reviewText || '',
        relativeTime: resena.relative_time_description || resena.relativeTime || resena.publishedAt || '',
        profilePhotoUrl: resena.profile_photo_url || resena.profilePhotoUrl || '',
        authorUrl: resena.author_url || resena.authorUrl || '',
        reviewUrl: resena.url || resena.reviewUrl || ''
      })).filter((resena) => resena.text && resena.text.trim())
    };
  }

  /** Últimas reseñas normalizadas, para re-renderizar al cambiar idioma. */
  let ultimasResenasGoogle = null;

  /** Pinta calificación promedio, estrellas y tarjetas de reseñas reales. No inventa datos. */
  function renderGoogleReviews(datos) {
    const seccion = document.getElementById('resenas');
    if (!seccion) return;

    const normalizadas = datos || { rating: null, totalReviews: null, reviews: [] };
    ultimasResenasGoogle = normalizadas;

    const idioma = obtenerIdiomaActivo();
    const configuracion = (typeof SITIO !== 'undefined' && SITIO.googleReviews) ? SITIO.googleReviews : {};
    const maxResenas = numeroSeguro(configuracion.maxReviews, 6) || 6;
    const resenas = (normalizadas.reviews || []).slice(0, maxResenas);
    const resumen = seccion.querySelector('[data-google-reviews-summary]');
    const lista = seccion.querySelector('[data-google-reviews]');
    const aviso = seccion.querySelector('[data-google-reviews-fallback]');

    if (resumen) {
      const rating = numeroSeguro(normalizadas.rating, null);
      const total = numeroSeguro(normalizadas.totalReviews, null);
      const hayRating = rating !== null && rating > 0;

      resumen.hidden = !hayRating;
      if (hayRating) {
        const score = seccion.querySelector('[data-google-rating]');
        const stars = seccion.querySelector('[data-google-stars]');
        const totalEl = seccion.querySelector('[data-google-total]');
        const labelEl = seccion.querySelector('[data-google-reviews-count-label]');

        if (score) score.textContent = rating.toFixed(1);
        if (stars) stars.innerHTML = crearEstrellas(rating);
        if (totalEl) totalEl.textContent = total !== null ? String(total) : '';
        if (labelEl) labelEl.textContent = idioma === 'en' ? 'reviews on Google' : 'reseñas en Google';
      }
    }

    if (lista) lista.replaceChildren();

    if (!lista || resenas.length === 0) {
      if (aviso) aviso.hidden = false;
      return;
    }

    if (aviso) aviso.hidden = true;

    resenas.forEach((resena) => {
      const articulo = document.createElement('article');
      articulo.className = 'review-card';

      const encabezado = document.createElement('header');
      encabezado.className = 'review-head';

      const avatar = document.createElement('div');
      avatar.className = 'review-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      if (resena.profilePhotoUrl) {
        const img = document.createElement('img');
        img.src = resena.profilePhotoUrl;
        img.alt = '';
        img.loading = 'lazy';
        avatar.append(img);
      } else {
        avatar.textContent = (resena.author || 'V').trim().charAt(0).toUpperCase() || 'V';
      }

      const datosAutor = document.createElement('div');
      const nombre = document.createElement('h3');
      nombre.textContent = resena.author || (idioma === 'en' ? 'Visitor' : 'Visitante');
      datosAutor.append(nombre);

      if (resena.relativeTime) {
        const tiempo = document.createElement('p');
        tiempo.textContent = resena.relativeTime;
        datosAutor.append(tiempo);
      }

      const fuente = document.createElement('span');
      fuente.className = 'review-source';
      fuente.textContent = 'Google';

      encabezado.append(avatar, datosAutor, fuente);

      const estrellas = document.createElement('div');
      estrellas.innerHTML = crearEstrellas(resena.rating);

      const texto = document.createElement('p');
      texto.className = 'review-text';
      texto.textContent = resena.text.trim();

      articulo.append(encabezado, estrellas, texto);

      if (resena.reviewUrl || resena.authorUrl) {
        const pie = document.createElement('footer');
        const enlace = document.createElement('a');
        enlace.className = 'review-source';
        enlace.href = resena.reviewUrl || resena.authorUrl;
        enlace.target = '_blank';
        enlace.rel = 'noopener';
        enlace.textContent = idioma === 'en' ? 'View on Google' : 'Ver en Google';
        pie.append(enlace);
        articulo.append(pie);
      }

      lista.append(articulo);
    });
  }

  /**
   * Carga reseñas sin exponer claves de Google en el navegador.
   * Si SITIO.googleReviews.apiEndpoint está configurado, llama a un proxy seguro propio.
   * Ese endpoint puede devolver JSON de Google Places o {rating,totalReviews,reviews:[...]}.
   * Si no hay endpoint, usa datos reales añadidos manualmente en config.js.
   */
  async function cargarResenasGoogle() {
    const seccion = document.getElementById('resenas');
    if (!seccion) return;

    const configuracion = (typeof SITIO !== 'undefined' && SITIO.googleReviews) ? SITIO.googleReviews : {};
    const enlaceGoogle = seccion.querySelector('[data-google-reviews-link]');
    const enlaceResena = seccion.querySelector('[data-google-reviews-write]');

    if (enlaceGoogle && configuracion.profileUrl) enlaceGoogle.href = configuracion.profileUrl;
    if (enlaceResena && (configuracion.writeReviewUrl || configuracion.profileUrl)) {
      enlaceResena.href = configuracion.writeReviewUrl || configuracion.profileUrl;
    }

    const manuales = {
      rating: numeroSeguro(configuracion.rating, null),
      totalReviews: numeroSeguro(configuracion.totalReviews, null),
      reviews: Array.isArray(configuracion.reviews) ? configuracion.reviews : []
    };

    if (configuracion.apiEndpoint) {
      try {
        const url = new URL(configuracion.apiEndpoint, window.location.origin);
        if (configuracion.placeId && !url.searchParams.has('placeId')) url.searchParams.set('placeId', configuracion.placeId);
        const respuesta = await fetch(url.toString(), { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
        if (respuesta.ok) {
          const datos = await respuesta.json();
          renderGoogleReviews(normalizarResenasGoogle(datos));
          return;
        }
      } catch (error) {
        /* Fallback silencioso a datos manuales/perfil oficial; no rompemos la página. */
      }
    }

    renderGoogleReviews(normalizarResenasGoogle(manuales));
  }

  /* Re-renderiza reseñas dinámicas si cambia idioma, sin traducir textos originales de usuarios. */
  document.addEventListener('DOMContentLoaded', () => {
    if (document.documentElement && window.MutationObserver) {
      new MutationObserver(() => {
        if (ultimasResenasGoogle) renderGoogleReviews(ultimasResenasGoogle);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  });

  /* ---------- 3. Visor de fotos (lightbox) ---------- */

  /** Al pulsar una foto de la galería se abre en grande dentro del <dialog id="lb">. */
  function activarVisorDeFotos() {
    const dialogoVisor = document.getElementById('lb');
    const imagenGrande = dialogoVisor.querySelector('img');
    document.querySelectorAll('.masonry button').forEach((botonFoto) => {
      botonFoto.addEventListener('click', () => {
        const miniatura = botonFoto.querySelector('img');
        imagenGrande.src = miniatura.src;
        imagenGrande.alt = miniatura.alt;
        dialogoVisor.showModal();
      });
    });
    dialogoVisor.addEventListener('click', () => dialogoVisor.close()); // clic en cualquier parte cierra
  }

  /* ---------- 4. Traducción español ⇄ inglés ---------- */

  /** Busca en toda la página los nodos de texto cuyo contenido (sin espacios
   *  de los extremos) está en TRADUCCIONES_ES_A_EN.
   *  @returns {{nodo: Text, textoOriginal: string, textoEspanol: string}[]} */
  function recolectarTextosTraducibles() {
    const registros = [];
    const recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (recorrido.nextNode()) {
      const nodo = recorrido.currentNode;
      const textoEspanol = nodo.nodeValue.trim();
      if (textoEspanol && TRADUCCIONES_ES_A_EN.has(textoEspanol)) {
        registros.push({ nodo, textoOriginal: nodo.nodeValue, textoEspanol });
      }
    }
    return registros;
  }

  /** Aviso para desarrolladores: frases del diccionario que ya no existen en el HTML. */
  function avisarTraduccionesSinUso(registros) {
    const usadas = new Set(registros.map((r) => r.textoEspanol));
    const sinUso = [...TRADUCCIONES_ES_A_EN.keys()].filter((clave) => !usadas.has(clave));
    if (sinUso.length) console.warn('[traducciones] Frases sin usar en el HTML:', sinUso);
  }

  function activarCambioDeIdioma() {
    const raiz = document.documentElement;
    const botonIdioma = document.getElementById('lang');
    const etiquetaMeta = document.querySelector('meta[name="description"]');
    const enlaceWhatsappFlotante = document.querySelector('.wa');

    // Textos en español tal como vienen en el HTML (para poder volver a ellos).
    const tituloEspanol = document.title;
    const descripcionEspanol = etiquetaMeta ? etiquetaMeta.content : '';
    const registrosTraducibles = recolectarTextosTraducibles();
    avisarTraduccionesSinUso(registrosTraducibles);

    function aplicarIdioma(idioma) {
      const esIngles = idioma === IDIOMA_INGLES;
      raiz.lang = idioma;                       // ← themes.js y bogi.js reaccionan a este cambio

      registrosTraducibles.forEach((registro) => {
        const traduccion = TRADUCCIONES_ES_A_EN.get(registro.textoEspanol);
        // Se usa una función para que símbolos como "$" en la traducción no se interpreten.
        registro.nodo.nodeValue = esIngles
          ? registro.textoOriginal.replace(registro.textoEspanol, () => traduccion)
          : registro.textoOriginal;
      });

      document.title = esIngles ? TEXTOS_META.en.titulo : tituloEspanol;
      if (etiquetaMeta) etiquetaMeta.content = esIngles ? TEXTOS_META.en.descripcion : descripcionEspanol;
      if (enlaceWhatsappFlotante) enlaceWhatsappFlotante.setAttribute('aria-label', TEXTOS_META[idioma].ariaWhatsapp);
      botonIdioma.textContent = esIngles ? 'ES' : 'EN';   // el botón ofrece el OTRO idioma

      aplicarDatosWhatsapp(idioma);
      try { localStorage.setItem(CLAVE_IDIOMA_GUARDADO, idioma); } catch (error) { /* modo privado: se ignora */ }
    }

    botonIdioma.addEventListener('click', () =>
      aplicarIdioma(raiz.lang === IDIOMA_ESPANOL ? IDIOMA_INGLES : IDIOMA_ESPANOL));

    // Idioma inicial: el guardado por la persona (si existe), si no, el del HTML.
    let idiomaGuardado = null;
    try { idiomaGuardado = localStorage.getItem(CLAVE_IDIOMA_GUARDADO); } catch (error) { /* se ignora */ }
    aplicarIdioma(idiomaGuardado === IDIOMA_INGLES ? IDIOMA_INGLES : IDIOMA_ESPANOL);
  }

  /* ---------- Arranque ---------- */
  document.addEventListener('DOMContentLoaded', async () => {
    aplicarPreciosYMapa();
    activarEstiloBarraAlHacerScroll();
    activarMenuMovil();
    activarVisorDeFotos();
    activarCambioDeIdioma();
    await cargarResenasGoogle();
  });
})();
