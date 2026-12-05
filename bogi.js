/* =============================================================================
   bogi.js — BOGI, EL ASISTENTE DE PREGUNTAS FRECUENTES
   -----------------------------------------------------------------------------
   Bogi es un chat SIN servidor: busca palabras clave en lo que escribe la
   persona y responde con textos prefabricados. Si no entiende, la envía a
   WhatsApp.

   CÓMO EDITARLO (lo más común):
     • Cambiar una respuesta ........ edita PREGUNTAS_FRECUENTES (sección 3).
     • Agregar una pregunta ......... copia un bloque de PREGUNTAS_FRECUENTES.
     • Cambiar textos del chat ...... edita TEXTOS_INTERFAZ (sección 2).
     • Cambiar precios/horario/tel .. NO aquí: edita config.js. En las
       respuestas se escriben como marcadores: {precioEntrada}, {precioCamping},
       {apertura}, {cierre}, {telefono}.

   Depende de: config.js (datos del negocio) y del idioma en <html lang>.
   Estilos: bogi.css.
   ============================================================================= */
(function () {
  'use strict';

  /* ===========================================================================
     1. CONSTANTES
     =========================================================================== */
  const RETRASO_ESCRIBIENDO_MS = 500;       // Cuánto "escribe" Bogi antes de responder
  const RETRASO_AVISO_MS = 4000;            // Cuánto tarda en aparecer el globito "¿Dudas?"
  const RETRASO_ENFOQUE_CAMPO_MS = 50;      // Espera para enfocar el campo tras abrir el panel
  const LARGO_MAXIMO_PREGUNTA = 140;        // Caracteres permitidos en el campo de texto
  const LARGO_MINIMO_PARA_PREFIJO = 5;      // Claves de ≥5 letras coinciden por prefijo ("reserv" → "reservar")
  const PUNTOS_POR_COINCIDENCIA = 100;      // Peso de cada palabra clave encontrada (el desempate usa su largo)

  // Palabras que, si son TODO el mensaje, cuentan como un simple saludo.
  const PALABRAS_DE_SALUDO = new Set([
    'hola', 'buenas', 'buenos', 'dias', 'tardes', 'noches', 'bogi',
    'hello', 'hi', 'hey', 'good', 'morning', 'afternoon', 'evening', 'night'
  ]);
  const PALABRAS_DE_AGRADECIMIENTO = new Set(['gracias', 'thanks', 'thank']);
  const PALABRAS_DE_DESPEDIDA = new Set(['adios', 'chao', 'chau', 'bye', 'goodbye', 'nos', 'vemos', 'despido', 'salir', 'close']);
  const FRASES_DE_DESPEDIDA = ['adios', 'chao', 'chau', 'hasta luego', 'hasta pronto', 'nos vemos', 'me voy', 'me despido', 'goodbye', 'good bye', 'bye', 'see you', 'see ya', 'take care', 'cerrar chat', 'close chat'];

  // Iconos (SVG en texto). #wa viene del <symbol id="wa"> de index.html.
  const ICONO_WHATSAPP_SVG = '<svg><use href="#wa"/></svg>';
  const ICONO_CARA_BOGI_SVG =
    '<svg viewBox="0 0 32 32">' +
      '<path d="M16 4C9 4 4 8.5 4 14c0 3 1.5 5.5 4 7.2L7 27l5.5-3.2c1 .2 2.2.3 3.5.3 7 0 12-4.5 12-10S23 4 16 4z" fill="currentColor"/>' +
      '<circle cx="12" cy="14" r="1.7" style="fill:var(--forest)"/>' +
      '<circle cx="20" cy="14" r="1.7" style="fill:var(--forest)"/>' +
      '<path d="M12 18q4 3.5 8 0" style="stroke:var(--forest)" fill="none" stroke-width="1.6" stroke-linecap="round"/>' +
    '</svg>';

  /* ===========================================================================
     2. TEXTOS DEL CHAT (interfaz y mensajes automáticos), por idioma
     =========================================================================== */
  const TEXTOS_INTERFAZ = {
    es: {
      subtituloPanel: 'Asistente del mirador',
      saludoInicial: '¡Hola! Soy Bogi, el asistente de La Faralla. Puedo contarte sobre horarios, precios, sendero y más. ¿Qué quieres saber?',
      marcadorCampo: 'Escribe tu pregunta…',
      botonEnviar: 'Enviar',
      avisoFlotante: '¿Necesitas ayuda?',
      preguntaSeguimiento: '¿Quieres saber algo más?',
      botonWhatsapp: 'WhatsApp',
      botonMapa: 'Abrir en Google Maps',
      sinRespuesta: 'Eso lo resuelve mejor nuestro equipo, que te responde directamente por WhatsApp.',
      agradecimiento: '¡Con gusto! Aquí estaré si necesitas algo más.',
      despedida: '¡Hasta luego!',
      saludoCorto: '¡Hola! ¿En qué te puedo ayudar?',
      mensajeWhatsappConsulta: 'Hola, tengo una consulta: ',
      etiquetaBotonAbierto: 'Cerrar'
    },
    en: {
      subtituloPanel: 'Lookout assistant',
      saludoInicial: "Hi! I'm Bogi, La Faralla's assistant. I can tell you about hours, prices, the trail and more. What would you like to know?",
      marcadorCampo: 'Type your question…',
      botonEnviar: 'Send',
      avisoFlotante: 'Need help?',
      preguntaSeguimiento: 'Anything else?',
      botonWhatsapp: 'WhatsApp',
      botonMapa: 'Open in Google Maps',
      sinRespuesta: 'Our team can answer that best, and they reply directly on WhatsApp.',
      agradecimiento: "You're welcome! I'm here if you need anything else.",
      despedida: 'Goodbye!',
      saludoCorto: 'Hi! How can I help you?',
      mensajeWhatsappConsulta: 'Hi, I have a question: ',
      etiquetaBotonAbierto: 'Close'
    }
  };

  /* ===========================================================================
     3. PREGUNTAS FRECUENTES (los datos que Bogi conoce)
     ---------------------------------------------------------------------------
     Cada pregunta tiene:
       palabrasClave : palabras (sin tildes, minúsculas) que activan la respuesta.
       pregunta      : texto del botón-sugerencia {es, en}.
       respuesta     : texto de Bogi {es, en}. "\n" = salto de línea.
                       Admite marcadores {…} que se rellenan desde config.js.
       acciones      : (opcional) botones extra bajo la respuesta:
                         { tipo: 'mapa' }                         → abre Google Maps
                         { tipo: 'whatsapp', mensaje: {es, en} }  → abre WhatsApp con ese texto
     ========================================================================= */
  const PREGUNTAS_FRECUENTES = [
    {
      palabrasClave: ['horario', 'hora', 'horas', 'abren', 'abierto', 'cierran', 'cierra', 'hours', 'open', 'close', 'when'],
      pregunta: { es: 'Horario', en: 'Opening hours' },
      respuesta: {
        es: 'Abrimos todos los días de {apertura} a {cierre}.',
        en: 'We are open every day from {apertura} to {cierre}.'
      }
    },
    {
      palabrasClave: ['precio', 'cuesta', 'cuanto', 'costo', 'entrada', 'tarifa', 'cobran', 'pagar', 'price', 'cost', 'how much', 'fee', 'ticket'],
      pregunta: { es: 'Precios', en: 'Prices' },
      respuesta: {
        es: 'Entrada general: {precioEntrada} por persona (incluye mirador, senderos y puntos de vista).\nCamping: {precioCamping} por persona por noche.\nRanchos: el precio se consulta con el equipo.',
        en: 'General entrance: {precioEntrada} per person (lookout, trails and viewpoints).\nCamping: {precioCamping} per person per night.\nHuts: ask our team for the price.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: {
        es: 'Hola, quiero consultar precios del Mirador La Faralla',
        en: 'Hi, I would like to ask about prices at Mirador La Faralla' } }]
    },
    {
      palabrasClave: ['reserv', 'apart', 'book', 'reservation', 'grupo', 'group', 'anticip', 'minimo', 'disponibilidad', 'tiempo'],
      pregunta: { es: '¿Necesito reservar?', en: 'Do I need to book?' },
      respuesta: {
        es: 'No es necesario reservar para visitar. No existe un tiempo mínimo de anticipación para reservar. Se recomienda consultar disponibilidad con anticipación antes de realizar la visita.\nSolo te pedimos coordinar si vienes en un grupo grande o si vas a acampar.',
        en: 'No booking is required to visit. There is no minimum advance time to reserve. We recommend checking availability in advance before visiting.\nWe only ask you to coordinate if you come with a large group or plan to camp.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: {
        es: 'Hola, quiero reservar en el Mirador La Faralla',
        en: 'Hi, I would like to book at Mirador La Faralla' } }]
    },
    {
      palabrasClave: ['sinpe', 'pago', 'pagar', 'pagos', 'tarjeta', 'efectivo', 'movil', 'metodo', 'metodos', 'payment', 'pay'],
      pregunta: { es: 'Pago y SINPE Móvil', en: 'Payment and SINPE Móvil' },
      respuesta: {
        es: 'Se acepta pago mediante SINPE Móvil.',
        en: 'SINPE Móvil payment is accepted.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: {
        es: 'Hola, quiero consultar sobre pago con SINPE Móvil',
        en: 'Hi, I would like to ask about SINPE Móvil payment' } }]
    },
    {
      palabrasClave: ['rancho', 'rancha', 'parrilla', 'mesa', 'mesas', 'hamaca', 'asado', 'hut', 'grill', 'bbq', 'table'],
      pregunta: { es: 'Ranchos y parrillas', en: 'Huts and grills' },
      respuesta: {
        es: 'Los ranchos tienen techo de teja, mesas, hamacas y parrilla, con vista al valle. Reserva solo si son muchos. Para precio y disponibilidad escríbenos.',
        en: 'Our huts have tiled roofs, tables, hammocks and a grill, with valley views. Book only for large groups. For price and availability, message us.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: {
        es: 'Hola, quiero consultar por un rancho en el Mirador La Faralla',
        en: 'Hi, I would like to ask about a hut at Mirador La Faralla' } }]
    },
    {
      palabrasClave: ['camping', 'acampar', 'campar', 'carpa', 'tienda', 'dormir', 'noche', 'camp', 'tent', 'sleep', 'overnight', 'salida', 'checkout', 'check', 'anticip', 'disponibilidad'],
      pregunta: { es: 'Camping', en: 'Camping' },
      respuesta: {
        es: 'Puedes acampar rodeado de bosque nuboso por {precioCamping} por persona por noche. Coordina con nosotros antes de llegar.\nHora de salida (check-out): 10:00 a.m.\nSi los visitantes desean permanecer después de las 10:00 a.m., se cobrará un monto adicional de ₡1.500 por persona.\nSe recomienda consultar disponibilidad con anticipación.',
        en: 'You can camp surrounded by cloud forest for {precioCamping} per person per night. Please coordinate with us before arriving.\nCheck-out time: 10:00 a.m.\nIf visitors wish to stay after 10:00 a.m., an additional ₡1,500 per person will be charged.\nWe recommend checking availability in advance.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: {
        es: 'Hola, quiero coordinar una noche de camping en el Mirador La Faralla',
        en: 'Hi, I would like to arrange a camping night at Mirador La Faralla' } }]
    },
    {
      palabrasClave: ['sendero', 'caminata', 'ruta', 'km', 'senderismo', 'caminar', 'quebrada', 'trail', 'hike', 'hiking', 'walk'],
      pregunta: { es: 'Sendero', en: 'Trail' },
      respuesta: {
        es: 'El sendero es circular y mide 2.4 km. Pasa por un bosque cerrado, un túnel de helechos, un mirador secundario con vista al valle y la quebrada El Mirador, donde puedes descansar junto al agua.',
        en: 'The trail is a 2.4 km loop. It goes through dense forest, a fern tunnel, a second lookout over the valley and El Mirador creek, a resting spot by the water.'
      }
    },
    {
      palabrasClave: ['sanitario', 'sanitarios', 'ducha', 'duchas', 'estacionamiento', 'parking', 'bano', 'banos', 'restroom', 'toilet', 'shower', 'showering'],
      pregunta: { es: 'Servicios sanitarios', en: 'Sanitary services' },
      respuesta: {
        es: 'Sí. El lugar también tiene servicios sanitarios, ducha y estacionamiento.',
        en: 'Yes. The place also has sanitary services, showers and parking.'
      }
    },
    {
      palabrasClave: ['mascota', 'perro', 'perros', 'gato', 'pet', 'dog', 'dogs', 'cat'],
      pregunta: { es: 'Mascotas', en: 'Pets' },
      respuesta: {
        es: '¡Sí! Tu mascota también es bienvenida.',
        en: 'Yes! Your pet is welcome too.'
      }
    },
    {
      palabrasClave: ['donde', 'ubicacion', 'direccion', 'llegar', 'mapa', 'como llego', 'location', 'address', 'where', 'directions', 'map', 'find'],
      pregunta: { es: 'Cómo llegar', en: 'How to get here' },
      respuesta: {
        es: 'Estamos en San Antonio de la Amistad, Pérez Zeledón, Costa Rica.',
        en: 'We are in San Antonio de la Amistad, Pérez Zeledón, Costa Rica.'
      },
      acciones: [{ tipo: 'mapa' }]
    },
    {
      palabrasClave: ['foto', 'fotos', 'atardecer', 'amanecer', 'vista', 'vistas', 'photo', 'sunset', 'sunrise', 'view', 'views'],
      pregunta: { es: 'Atardeceres y fotos', en: 'Sunsets and photos' },
      respuesta: {
        es: 'Tenemos vistas increíbles y varios spots para fotos. El atardecer se disfruta mucho desde los ranchos y al amanecer la niebla sube desde el valle.',
        en: 'We have incredible views and several photo spots. Sunsets are great from the huts, and at dawn the mist rises from the valley.'
      }
    },
    {
      palabrasClave: ['whatsapp', 'telefono', 'llamar', 'contacto', 'numero', 'contact', 'phone', 'call', 'number'],
      pregunta: { es: 'Contacto', en: 'Contact' },
      respuesta: {
        es: 'Puedes escribirnos por WhatsApp al {telefono}.',
        en: 'You can message us on WhatsApp at {telefono}.'
      },
      acciones: [{ tipo: 'whatsapp', mensaje: SITIO.whatsapp.mensajeInicial }]
    }
  ];

  /* ===========================================================================
     4. FUNCIONES DE APOYO (no tocan la pantalla)
     =========================================================================== */

  /** Idioma activo de la página: 'es' o 'en'. */
  function obtenerIdiomaActual() {
    return document.documentElement.lang === 'en' ? 'en' : 'es';
  }

  /** Crea un elemento HTML. El texto se inserta con textContent (seguro: nunca interpreta HTML). */
  function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto != null) elemento.textContent = texto;
    return elemento;
  }

  /** Minúsculas, sin tildes y sin signos: "¿Cuánto cuesta?" → "cuanto cuesta". */
  function normalizarTexto(texto) {
    return texto.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Cambia los marcadores {precioEntrada}, {telefono}… por los datos reales de config.js. */
  function completarMarcadores(texto) {
    const valores = {
      precioEntrada: formatearColones(SITIO.precios.entradaPorPersona),
      precioCamping: formatearColones(SITIO.precios.campingPorPersonaPorNoche),
      apertura: SITIO.horario.apertura,
      cierre: SITIO.horario.cierre,
      telefono: SITIO.whatsapp.numeroVisible
    };
    return texto.replace(/\{(\w+)\}/g, (marcador, nombre) => (nombre in valores ? valores[nombre] : marcador));
  }

  /** ¿Una palabra clave aparece en lo que escribió la persona?
   *  • Clave de varias palabras ("how much") → debe aparecer completa.
   *  • Clave corta (<5 letras)             → debe ser una palabra exacta.
   *  • Clave larga (≥5 letras)             → basta que una palabra EMPIECE así. */
  function coincidePalabraClave(clave, palabrasDelUsuario, textoCompleto) {
    if (clave.includes(' ')) return (' ' + textoCompleto + ' ').includes(' ' + clave + ' ');
    if (clave.length < LARGO_MINIMO_PARA_PREFIJO) return palabrasDelUsuario.includes(clave);
    return palabrasDelUsuario.some((palabra) => palabra.startsWith(clave));
  }

  /** Puntaje de una pregunta frecuente para un mensaje (0 = no coincide).
   *  Más coincidencias gana; si empatan, gana la que acertó con la clave más larga
   *  (más específica: "camping" pesa más que "hora"). */
  function calcularPuntaje(preguntaFrecuente, palabrasDelUsuario, textoCompleto) {
    let coincidencias = 0;
    let claveMasLarga = 0;
    for (const clave of preguntaFrecuente.palabrasClave) {
      if (coincidePalabraClave(clave, palabrasDelUsuario, textoCompleto)) {
        coincidencias += 1;
        claveMasLarga = Math.max(claveMasLarga, clave.length);
      }
    }
    return coincidencias === 0 ? 0 : coincidencias * PUNTOS_POR_COINCIDENCIA + claveMasLarga;
  }

  /** Índice de la mejor pregunta frecuente para el mensaje, o -1 si ninguna coincide. */
  function buscarMejorPregunta(palabrasDelUsuario, textoCompleto) {
    let mejorIndice = -1;
    let mejorPuntaje = 0;
    PREGUNTAS_FRECUENTES.forEach((pregunta, indice) => {
      const puntaje = calcularPuntaje(pregunta, palabrasDelUsuario, textoCompleto);
      if (puntaje > mejorPuntaje) { mejorPuntaje = puntaje; mejorIndice = indice; }
    });
    return mejorIndice;
  }

  /* ===========================================================================
     5. INTERFAZ: construcción de los elementos del chat
     =========================================================================== */
  function construirInterfaz() {
    const botonFlotante = crearElemento('button', 'bogi-btn');
    botonFlotante.type = 'button';
    botonFlotante.innerHTML = ICONO_CARA_BOGI_SVG + '<span class="bogi-lbl">Bogi</span>';
    botonFlotante.setAttribute('aria-label', 'Bogi');

    const avisoFlotante = crearElemento('div', 'bogi-nudge');

    const panel = crearElemento('div', 'bogi-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Bogi');

    // Encabezado: avatar + título + botón cerrar
    const encabezado = crearElemento('div', 'bogi-head');
    const avatar = crearElemento('div', 'av');
    avatar.innerHTML = ICONO_CARA_BOGI_SVG;
    const bloqueTitulo = crearElemento('div');
    bloqueTitulo.append(crearElemento('b', '', 'Bogi'));
    const subtitulo = crearElemento('small');
    bloqueTitulo.append(subtitulo);
    const botonCerrar = crearElemento('button', 'bogi-x', '×');
    botonCerrar.type = 'button';
    botonCerrar.setAttribute('aria-label', 'Cerrar / Close');
    botonCerrar.title = 'Cerrar / Close';
    encabezado.append(avatar, bloqueTitulo, botonCerrar);

    // Zona de mensajes (aria-live: los lectores de pantalla leen lo nuevo)
    const registroMensajes = crearElemento('div', 'bogi-log');
    registroMensajes.setAttribute('aria-live', 'polite');

    // Formulario: campo + botón enviar
    const formulario = crearElemento('form', 'bogi-form');
    const campoTexto = crearElemento('input');
    campoTexto.type = 'text';
    campoTexto.maxLength = LARGO_MAXIMO_PREGUNTA;
    campoTexto.autocomplete = 'off';
    const botonEnviar = crearElemento('button', '', '');
    botonEnviar.type = 'submit';
    formulario.append(campoTexto, botonEnviar);

    panel.append(encabezado, registroMensajes, formulario);
    document.body.append(botonFlotante, avisoFlotante, panel);

    return { botonFlotante, avisoFlotante, panel, subtitulo, botonCerrar,
             registroMensajes, formulario, campoTexto, botonEnviar };
  }

  /* ===========================================================================
     6. ARRANQUE Y LÓGICA DE LA CONVERSACIÓN
     =========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    const ui = construirInterfaz();

    /* ---- Mostrar cosas en el registro ---- */
    const bajarAlUltimoMensaje = () => { ui.registroMensajes.scrollTop = ui.registroMensajes.scrollHeight; };

    /** Agrega una burbuja. autor: 'bot' (Bogi) o 'me' (la persona). */
    function mostrarMensaje(texto, autor) {
      ui.registroMensajes.append(crearElemento('div', 'bogi-m ' + autor, texto));
      bajarAlUltimoMensaje();
    }

    /** Botón-enlace bajo una respuesta (mapa o WhatsApp). */
    function mostrarBotonAccion(url, etiqueta, esWhatsapp) {
      const enlace = crearElemento('a', 'bogi-act' + (esWhatsapp ? ' bogi-wa' : ''));
      enlace.href = url;
      enlace.target = '_blank';
      enlace.rel = 'noopener';
      if (esWhatsapp) enlace.innerHTML = ICONO_WHATSAPP_SVG;
      enlace.append(etiqueta);
      ui.registroMensajes.append(enlace);
      bajarAlUltimoMensaje();
    }

    /** Muestra los tres puntitos "escribiendo…" y, pasado un momento, ejecuta la respuesta. */
    function responderConRetraso(generarRespuesta) {
      const puntitos = crearElemento('div', 'bogi-m bot bogi-dots');
      puntitos.innerHTML = '<i></i><i></i><i></i>';
      ui.registroMensajes.append(puntitos);
      bajarAlUltimoMensaje();
      setTimeout(() => { puntitos.remove(); generarRespuesta(); }, RETRASO_ESCRIBIENDO_MS);
    }

    /* ---- Tipos de respuesta ---- */

    /** Respuesta a una pregunta frecuente: texto + acciones + "¿algo más?". */
    function responderPregunta(indice) {
      responderConRetraso(() => {
        const idioma = obtenerIdiomaActual();
        const pregunta = PREGUNTAS_FRECUENTES[indice];
        mostrarMensaje(completarMarcadores(pregunta.respuesta[idioma]), 'bot');
        (pregunta.acciones || []).forEach((accion) => {
          if (accion.tipo === 'mapa') {
            mostrarBotonAccion(SITIO.urlGoogleMaps, TEXTOS_INTERFAZ[idioma].botonMapa, false);
          } else if (accion.tipo === 'whatsapp') {
            mostrarBotonAccion(construirUrlWhatsapp(accion.mensaje[idioma]), TEXTOS_INTERFAZ[idioma].botonWhatsapp, true);
          }
        });
        mostrarMensaje(TEXTOS_INTERFAZ[idioma].preguntaSeguimiento, 'bot');
      });
    }

    /** Bogi no entendió: deriva al equipo por WhatsApp con la pregunta ya escrita. */
    function responderSinCoincidencia(textoOriginal) {
      responderConRetraso(() => {
        const textos = TEXTOS_INTERFAZ[obtenerIdiomaActual()];
        mostrarMensaje(textos.sinRespuesta, 'bot');
        mostrarBotonAccion(construirUrlWhatsapp(textos.mensajeWhatsappConsulta + textoOriginal), textos.botonWhatsapp, true);
      });
    }

    /** Respuesta corta (saludo o agradecimiento). */
    function responderMensajeCorto(claveTexto) {
      responderConRetraso(() => {
        mostrarMensaje(TEXTOS_INTERFAZ[obtenerIdiomaActual()][claveTexto], 'bot');
      });
    }

    /** Decide qué responder a lo que escribió la persona.
     *  Orden: 1) despedida  2) agradecimiento  3) pregunta frecuente  4) saludo  5) derivar a WhatsApp. */
    function procesarMensajeDelUsuario(textoEscrito) {
      const textoCompleto = normalizarTexto(textoEscrito);
      const palabras = textoCompleto.split(' ').filter(Boolean);

      if (FRASES_DE_DESPEDIDA.some((frase) => textoCompleto.includes(frase)) || palabras.some((palabra) => PALABRAS_DE_DESPEDIDA.has(palabra))) {
        return responderMensajeCorto('despedida');
      }
      if (palabras.some((palabra) => PALABRAS_DE_AGRADECIMIENTO.has(palabra))) {
        return responderMensajeCorto('agradecimiento');
      }
      // Un mensaje hecho SOLO de saludos ("buenas noches") no debe confundirse con la palabra "noche" de camping.
      if (palabras.length > 0 && palabras.every((palabra) => PALABRAS_DE_SALUDO.has(palabra))) {
        return responderMensajeCorto('saludoCorto');
      }
      const indiceMejorPregunta = buscarMejorPregunta(palabras, textoCompleto);
      if (indiceMejorPregunta >= 0) return responderPregunta(indiceMejorPregunta);

      if (palabras.some((palabra) => PALABRAS_DE_SALUDO.has(palabra))) return responderMensajeCorto('saludoCorto');
      return responderSinCoincidencia(textoEscrito);
    }

    /* ---- Textos que dependen del idioma ---- */
    function actualizarTextosDeInterfaz() {
      const textos = TEXTOS_INTERFAZ[obtenerIdiomaActual()];
      ui.subtitulo.textContent = textos.subtituloPanel;
      ui.campoTexto.placeholder = textos.marcadorCampo;
      ui.botonEnviar.textContent = textos.botonEnviar;
      ui.avisoFlotante.textContent = textos.avisoFlotante;
    }

    /** Vacía la conversación y vuelve a saludar. */
    function reiniciarConversacion() {
      ui.registroMensajes.innerHTML = '';
      mostrarMensaje(TEXTOS_INTERFAZ[obtenerIdiomaActual()].saludoInicial, 'bot');
    }

    actualizarTextosDeInterfaz();
    reiniciarConversacion();

    // Si cambia <html lang>, Bogi se traduce solo (y reinicia la conversación).
    new MutationObserver(() => { actualizarTextosDeInterfaz(); reiniciarConversacion(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    /* ---- Abrir y cerrar el panel ---- */
    const panelEstaAbierto = () => ui.panel.classList.contains('on');

    function abrirOCerrarPanel(abrir) {
      ui.panel.classList.toggle('on', abrir);
      ui.botonFlotante.querySelector('.bogi-lbl').textContent =
        abrir ? TEXTOS_INTERFAZ[obtenerIdiomaActual()].etiquetaBotonAbierto : 'Bogi';
      ui.avisoFlotante.remove();                // El globito ya cumplió su función
      if (abrir) setTimeout(() => ui.campoTexto.focus(), RETRASO_ENFOQUE_CAMPO_MS);
    }

    ui.botonFlotante.addEventListener('click', () => abrirOCerrarPanel(!panelEstaAbierto()));
    ui.avisoFlotante.addEventListener('click', () => abrirOCerrarPanel(true));
    ui.botonCerrar.addEventListener('click', () => { abrirOCerrarPanel(false); ui.botonFlotante.focus(); });
    window.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && panelEstaAbierto()) abrirOCerrarPanel(false);
    });

    // El globito "¿Dudas?" empieza oculto y aparece tras unos segundos (si el panel sigue cerrado).
    ui.avisoFlotante.style.display = 'none';
    setTimeout(() => { if (!panelEstaAbierto()) ui.avisoFlotante.style.display = 'block'; }, RETRASO_AVISO_MS);

    /* ---- Envío del formulario ---- */
    ui.formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const textoEscrito = ui.campoTexto.value.trim();
      if (!textoEscrito) return;
      ui.campoTexto.value = '';
      mostrarMensaje(textoEscrito, 'me');
      procesarMensajeDelUsuario(textoEscrito);
    });
  });
})();
