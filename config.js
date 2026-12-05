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
    'https://www.google.com/maps/search/?api=1&query=Mirador+La+Faralla+San+Antonio+de+la+Amistad+Perez+Zeledon',

  // Reseñas de Google. No pongas API keys privadas en este archivo público.
  // Para producción, configura apiEndpoint hacia un proxy seguro (ej. /api/google-reviews)
  // que llame a Google Places API con la key en el servidor. También se pueden añadir
  // reseñas reales verificadas manualmente en "reviews" si no hay endpoint.
  googleReviews: Object.freeze({
    profileUrl: 'https://www.google.com/search?sa=X&sca_esv=b14145b1dd5e55f5&sxsrf=AKL5yDjsxOmN8-vARFS8CquqyirLjM5FkQ:1796397344192&q=Mirador+La+Faralla&si=AE1YtOqiKPb2pdLXAi8quZ9vbH4aVq_aX8-3H9iFBLpRNK95c4c_GkKcUMrSx7OfQkh4V5Pc1PxMcmHRoaIlwiGdCBZyoCJF3FQBjmp9P9SObgGcPPwNKW7cOh3bQt2bOK4RkWqTNAy3Cqrd7-q6TDe-nDJNInAKjw%3D%3D&ved=2ahUKEwjoss3MhbqYAxXUJNAFHarHLu8QmJ0LegQILxAA&biw=980&bih=663&dpr=1.25',
    writeReviewUrl: 'https://www.google.com/maps/place/Mirador+La+Faralla',
    apiEndpoint: '',                 // ej. '/api/google-reviews'; NO Google API key directa
    placeId: '',                     // informativo para tu proxy seguro
    rating: null,                    // ej. 4.9 si viene verificado
    totalReviews: null,              // ej. 128 si viene verificado
    maxReviews: 4,                   // mostrar hasta 4 reseñas; "Ver más" abre Google
    reviews: Object.freeze([])       // array de reseñas reales verificadas; no inventar
  })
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
