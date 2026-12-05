/* =============================================================================
   traducciones.js — TEXTOS EN INGLÉS DE LA PÁGINA
   -----------------------------------------------------------------------------
   Lo usa main.js para traducir index.html con el botón "EN / ES".

   CÓMO FUNCIONA: cada línea es  ['texto en español', 'texto en inglés'].
   El texto en español debe ser IDÉNTICO al que está en index.html (sin contar
   espacios al inicio o al final del texto). Si cambias una frase en el HTML,
   cambia también aquí su clave, o se quedará sin traducir (la consola del
   navegador avisa de las claves que ya no existen en el HTML).

   Los textos del chat (Bogi) y de los temas NO van aquí: están en bogi.js y
   themes.js, cada uno con su propio {es, en}.
   ============================================================================= */

const TRADUCCIONES_ES_A_EN = new Map([
  ["Servicios", "Services"],
  ["Ranchos", "Huts"],
  ["Sendero", "Trail"],
  ["Galería", "Gallery"],
  ["Ubicación", "Location"],
  ["Contactar", "Contact"],
  ["Un mirador entre las nubes de Pérez Zeledón: atardeceres, sendero de bosque y noches de camping.", "A lookout above the clouds in Pérez Zeledón: sunsets, forest trails and camping nights."],
  ["Reservar por WhatsApp", "Book on WhatsApp"],
  ["Ver precios", "See prices"],
  ["Un balcón sobre el bosque nuboso", "A balcony over the cloud forest"],
  ["La niebla sube desde el valle al amanecer, el rancho se abre al atardecer y los senderos bajan hasta una quebrada escondida entre helechos.", "The mist rises from the valley at dawn, the hut opens to the sunset, and the trails descend to a creek hidden among ferns."],
  ["Pagas una entrada sencilla y usas todas las instalaciones. Solo reserva si vienes en grupo grande o vas a acampar.", "You pay a simple entrance fee and use all the facilities. Only book if you come with a large group or plan to camp."],
  ["Lo que incluye tu visita", "What your visit includes"],
  ["Precios claros, sin sorpresas.", "Clear prices, no surprises."],
  ["Entrada general", "General admission"],
  ["Acceso al mirador, los senderos y todos los puntos de vista.", "Access to the lookout, the trails and all the viewpoints."],
  ["Con parrilla y mesas para ver el atardecer en grupo. Reserva solo si son muchos.", "With grill and tables to watch the sunset as a group. Book only if you are many."],
  ["Consultar", "Ask us"],
  ["Duerme rodeado de bosque nuboso. Coordina con nosotros antes de llegar.", "Sleep surrounded by cloud forest. Contact us before you arrive."],
  ["/ persona", "/ person"],
  ["/ persona · noche", "/ person · night"],
  ["Soda y cocina en el mismo mirador.", "A snack bar and kitchen right at the lookout."],
  ["Tu mascota también es bienvenida.", "Your pet is welcome too."],
  ["Vistas increíbles", "Amazing views"],
  ["Senderos naturales", "Nature trails"],
  ["Zonas para acampar", "Camping areas"],
  ["Ranchitos con parrilla", "Huts with grill"],
  ["Spots para fotos", "Photo spots"],
  ["Acceso para todo tipo de vehículo", "Access for all types of vehicles"],
  ["Servicios sanitarios", "Sanitary services"],
  ["Ducha", "Shower"],
  ["Estacionamiento", "Parking"],
  ["Mesas con vista al valle", "Tables with a valley view"],
  ["Techos de teja, madera, hamacas y parrilla. Llega con tu grupo y quédate hasta que caiga el sol.", "Tile roofs, wood, hammocks and grill. Come with your group and stay until the sun goes down."],
  ["Senderismo", "Hiking"],
  ["2.4 km de bosque y quebrada", "2.4 km of forest and creek"],
  ["Un recorrido circular que baja por el bosque hasta la quebrada y regresa por un mirador secundario.", "A loop that descends through the forest to the creek and returns by a second viewpoint."],
  ["Distancia total", "Total distance"],
  ["Circular", "Loop"],
  ["Tipo de ruta", "Route type"],
  ["Entrada al sendero, entre pinos.", "Trail entrance, among pines."],
  ["Primer descenso hacia el bosque cerrado.", "First descent into the dense forest."],
  ["Túnel de helechos y árboles de dosel alto.", "Tunnel of ferns and tall canopy trees."],
  ["Mirador secundario con vista al valle.", "Second viewpoint overlooking the valley."],
  ["Quebrada El Mirador, punto de descanso junto al agua.", "El Mirador creek, a resting spot by the water."],
  ["Regreso circular hasta la salida.", "Loop back to the exit."],
  ["La Faralla, de día y de noche", "La Faralla, by day and by night"],
  ["Cómo llegar", "Getting here"],
  ["Horario", "Hours"],
  ["Todos los días, 8:00 a.m. – 8:00 p.m.", "Every day, 8:00 a.m. – 8:00 p.m."],
  ["Reservas", "Bookings"],
  ["No es necesario, salvo para grupos grandes o camping", "Not required, except for large groups or camping"],
  ["Abrir en Google Maps", "Open in Google Maps"],
  ["Coordina tu visita", "Plan your visit"],
  ["Escríbenos para reservar rancho, consultar el clima o resolver cualquier duda antes de subir.", "Write to us to book a hut, check the weather or ask anything before you come up."],
  ["Escribir al 8381 1803", "Message us at 8381 1803"],
  ["Desarrollado por Jessica Alvarado", "Developed by Jessica Alvarado"],

  /* Navegación, hero y reseñas de Google */
  ["San Antonio de la Amistad · Pérez Zeledón", "San Antonio de la Amistad · Pérez Zeledón"],
  ["Atardeceres", "Sunsets"],
  ["Sendero de bosque", "Forest trail"],
  ["Camping familiar", "Family camping"],
  ["Ranchos con parrilla", "Huts with grill"],
  ["Destino familiar", "Family destination"],
  ["Vistas al valle, naturaleza y momentos para compartir.", "Valley views, nature and moments to share."],
  ["Entrada sencilla y transparente", "Simple, transparent admission"],
  ["Abierto todos los días, 8:00 a.m. – 8:00 p.m.", "Open every day, 8:00 a.m. – 8:00 p.m."],
  ["Explora", "Explore"],
  ["Reseñas", "Reviews"],
  ["Google Reviews", "Google Reviews"],
  ["Lo que dicen nuestros visitantes", "What our visitors say"],
  ["Reseñas reales publicadas por visitantes en Google.", "Real reviews posted by visitors on Google."],
  ["Aún no se han cargado reseñas de Google todavía. Consulta el perfil oficial o deja una reseña.", "Google reviews haven't loaded yet. Check the official profile or leave a review."],
  ["Ver más", "See more"],
  ["Dejar una reseña", "Leave a review"],

  /* Información clara de ranchos */
  ["Rancho con techo de teja, mesas, hamacas y parrilla con vista al valle. Consulta disponibilidad con anticipación.", "Tiled-roof hut with tables, hammocks and a grill with valley views. Check availability in advance."],
  ["Techo de teja", "Tiled roof"],
  ["Ranchos acogedores con techo de teja entre helechos, pensados para grupos y momentos al aire libre.", "Cozy tiled-roof huts among ferns, designed for groups and outdoor moments."],
  ["Mesas y hamacas", "Tables and hammocks"],
  ["Espacios cómodos para reunirse, descansar, compartir comida y disfrutar la vista sin aglomeración.", "Comfortable spaces to gather, rest, share food and enjoy the view without crowding."],
  ["Parrilla", "Grill"],
  ["Parrilla disponible para preparar momentos especiales; consulta disponibilidad y condiciones con el equipo.", "A grill is available for special moments; check availability and conditions with the team."],
  ["Vista al valle", "Valley view"],
  ["Ubicación con vistas al valle y al atardecer, ideal para fotografías y reuniones al aire libre.", "Valley and sunset views, ideal for photos and outdoor gatherings."],
  ["Consulta disponibilidad con anticipación.", "Check availability in advance."],

  /* Zona de acampar */
  ["Hora de salida (check-out):", "Check-out time:"],
  ["Permanencia adicional:", "Additional stay:"],
  ["Si los visitantes desean permanecer después de las 10:00 a.m., se cobrará un monto adicional de ₡1.500 por persona.", "If visitors wish to stay after 10:00 a.m., an additional ₡1,500 per person will be charged."],
  ["Disponibilidad:", "Availability:"],
  ["Se recomienda consultar disponibilidad con anticipación.", "We recommend checking availability in advance."]
]);

/* Textos de la cabecera del documento y accesibilidad, por idioma.
   (El título y la descripción en español se leen directamente del HTML.) */
const TEXTOS_META = {
  es: { ariaWhatsapp: 'WhatsApp' },
  en: {
    titulo: 'La Faralla Lookout — San Antonio de la Amistad, Pérez Zeledón',
    descripcion: 'La Faralla Lookout: sunset huts, a 2.4 km forest trail and camping in Pérez Zeledón, Costa Rica.',
    ariaWhatsapp: 'WhatsApp'
  }
};
