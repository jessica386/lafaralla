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
  document.addEventListener('DOMContentLoaded', () => {
    aplicarPreciosYMapa();
    activarEstiloBarraAlHacerScroll();
    activarVisorDeFotos();
    activarCambioDeIdioma();
  });
})();
