/* =============================================================================
   config.js — DATOS DEL NEGOCIO (¡edita aquí primero!)
   -----------------------------------------------------------------------------
   Esta es la "fuente única de verdad": teléfono, horario, precios y mapa.
   Lo usan main.js (enlaces y precios de la página) y bogi.js (respuestas del
   chat), así que cambias el dato UNA vez y se actualiza en todo el sitio.

   NOTA: los textos largos del HTML que mencionan el horario
   ("Todos los días, 8:00 a.m. – 8:00 p.m.") siguen escritos a mano en
   index.html; si cambias el horario, cámbialo también allí (2 lugares).
   ============================================================================= */

const SITIO = Object.freeze({
  nombre: 'Mirador La Faralla',

  whatsapp: Object.freeze({
    numeroInternacional: '50683811803',   // Sin "+" ni espacios (formato wa.me)
    numeroVisible: '+506 8381 1803',      // Como se muestra al público
    mensajeInicial: Object.freeze({       // Texto que aparece al abrir WhatsApp
      es: 'Hola, quiero consultar sobre el Mirador La Faralla',
      en: 'Hi, I would like to ask about Mirador La Faralla'
    })
  }),

  horario: Object.freeze({ apertura: '8:00 a.m.', cierre: '8:00 p.m.' }),

  // Montos en colones (números, sin símbolo). Se formatean con formatearColones().
  precios: Object.freeze({
    entradaPorPersona: 1500,
    campingPorPersonaPorNoche: 3500
  }),

  urlGoogleMaps:
    'https://www.google.com/maps/search/?api=1&query=Mirador+La+Faralla+San+Antonio+de+la+Amistad+Perez+Zeledon'
});

/** Devuelve el enlace de WhatsApp con un mensaje precargado.
 *  @param {string} mensaje Texto que aparecerá escrito en el chat. */
function construirUrlWhatsapp(mensaje) {
  return 'https://wa.me/' + SITIO.whatsapp.numeroInternacional +
         '?text=' + encodeURIComponent(mensaje);
}

/** Da formato de colones a un número. Ej.: 1500 → "₡1,500". */
function formatearColones(monto) {
  return '₡' + monto.toLocaleString('en-US');
}
