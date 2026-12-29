// ============================================================
// Radio Elástica — Constantes del proyecto
// ============================================================

// ------------------------------------------------------------
// Mixcloud
// ------------------------------------------------------------

export const MIXCLOUD_USER = import.meta.env.PUBLIC_MIXCLOUD_USER ?? 'radioelastica'
export const MIXCLOUD_BASE = 'https://api.mixcloud.com'
export const MIXCLOUD_WIDGET_SCRIPT = 'https://widget.mixcloud.com/media/js/widgetApi.js'

export const CACHE = {
  CLOUDCASTS: 600,
  PROFILE:    3600,
  STATIC:     86400,
} as const

// ------------------------------------------------------------
// Horario de emisión
// ------------------------------------------------------------

export const EMISSION = {
  DAY:        3,
  START_H:    11,
  START_M:    11,
  END_H:      13,
  END_M:      13,
  START_MINS: 11 * 60 + 11,
  END_MINS:   13 * 60 + 13,
} as const

// ------------------------------------------------------------
// Textos del reproductor por estado
// ------------------------------------------------------------

export const PLAYER_COPY = {
  live: {
    badge:    'EN VIVO',
    title:    'Radio Elástica',
    subtitle: 'Emitiendo ahora',
  },
  soon: {
    badge:    'HOY 11:11',
    title:    'Próxima emisión',
    subtitle: (countdown: string) => `En ${countdown}`,
  },
  offline: {
    badge:    'OFFLINE',
    title:    'Sin emisión ahora',
    subtitle: (date: string) => `Vuelve el ${date}`,
  },
} as const

// ------------------------------------------------------------
// Tags de Mixcloud — NOMENCLATURA OFICIAL DEFINITIVA
//
// CRÍTICO: no cambiar una vez que empecéis a subir episodios.
// Si cambiáis un tag, hay que re-etiquetar todos los episodios
// anteriores en Mixcloud manualmente.
//
// REGLA GENERAL — cada episodio lleva:
//   1. programa-{slug}        SIEMPRE — identifica el show
//   2. residente-{slug}       si lo conduce una residente fija (o como invitada)
//   3. género musical         techno, ambient, pop, etc.
//   4. temporada-1            para filtrar por temporada en el futuro
//
// POR QUÉ dos tags separados:
//   - programa-{slug}  → la página del SHOW muestra SOLO episodios de ese show
//   - residente-{slug} → la página de la RESIDENTE reúne TODOS sus episodios,
//                        incluyendo sus participaciones como invitada en otros
//                        shows (sección "Otras participaciones")
//
//   Ej: Cati Kate invitada en Una Mañana Elástica lleva:
//       programa-manana-elastica + residente-cati-kate + guest + temporada-1
//       → aparece en la página de Una Mañana Elástica (por el programa)
//       → y en la de Cati Kate como "Otra participación" (por la residente)
// ------------------------------------------------------------

// Residentes — identifican a la PERSONA (para su página de residente).
// No basta para identificar el show: usar siempre también el tag de programa.
export const TAGS_RESIDENTES = {
  draga:          'residente-draga',
  juliKova:       'residente-juli-kova',
  catiKate:       'residente-cati-kate',
  lafatBordieu:   'residente-lafat-bordieu',
  mil919:         'residente-1919',
  isovel:         'residente-isovel',
  valenMiau:      'residente-valen-miau',
  petraAshasha:   'residente-petra-y-ashasha',
  francoD:        'residente-franco-d',
  rai:            'residente-rai',
  marielYCecile:  'residente-mariel-mariel-y-cecile-mar',
  spiceYAleta:    'residente-spice-y-aleta-aydarti',
  micaAgosteguis: 'residente-mica-agosteguis',
} as const

// Programas — identifican cada SHOW (uno por show, SIEMPRE).
// La página de cada show filtra los episodios por este tag.
export const TAGS_PROGRAMAS = {
  // Shows con residente fija
  sentimientosEncontrados:  'programa-sentimientos-encontrados',
  sesionesMultipotenciales: 'programa-sesiones-multipotenciales',
  losFantasmasDeMiVida:     'programa-los-fantasmas-de-mi-vida',
  metalicoEspejado:         'programa-metalico-espejado',
  notasDeVoz:               'programa-notas-de-voz',
  peajeAlParaiso:           'programa-peaje-al-paraiso',
  sientoEsto:               'programa-siento-esto',
  tanteBuoneCose:           'programa-tante-buone-cose',
  sintoniaVariable:         'programa-sintonia-variable',
  laPanarquia:              'programa-la-panarquia',
  archivoEmocional:         'programa-archivo-emocional',
  communityResearch:        'programa-community-research',
  extranoRadar:             'programa-extrano-radar',
  // Shows de formato rotativo (el conductor cambia cada episodio)
  fantasiasGraficas:        'programa-fantasias-graficas',
  unaMananaElastica:        'programa-manana-elastica',
  unLugarLlamado:           'programa-un-lugar-llamado',
} as const

// Tag para guests (no residentes fijas)
export const TAG_GUEST = 'guest'

// Temporada actual
export const TAG_TEMPORADA = 'temporada-1'

// ------------------------------------------------------------
// Diseño — identidad visual
// ------------------------------------------------------------

export const COLORS = {
  primary:      '#0E76FF   ',
  logoWhite:    '#FFFFFF',
  playerBg:     '#1a1a2e',
  playerBorder: '#3878F533',  // primary con opacidad
  inkBlue:      '#1B3FAB',
} as const

export const ASSETS = {
  logoTransparent: '/assets/logo-sin-fondo.png',
  logoSquare:      '/assets/logo-square-reducido.jpg',
  logoWide:        '/assets/logo-wide.jpg',
} as const

// ------------------------------------------------------------
// Programas — Temporada 1
//
// tags: array de tags que identifican este programa en Mixcloud
//       Al subir un episodio, poned TODOS los tags de su programa.
// tipo: 'residente' = conductor fijo | 'rotativo' = cambia
// ------------------------------------------------------------

export const PROGRAMAS = [
  {
    slug:           'sentimientos-encontrados',
    titulo:         'Sentimientos Encontrados w/ Draga',
    programa:       'Sentimientos Encontrados',
    residente:      'Draga',
    tipo:           'residente' as const,
    tags:           [TAGS_RESIDENTES.draga, TAGS_PROGRAMAS.sentimientosEncontrados, TAG_TEMPORADA],
    descripcion:    'El crossover entre literatura y música. Palabra hablada, análisis de lyrics, salseo. Entrevistas a artistas que han indagado este cruce. Poesía, joyas ocultas y temazos.',
    temporada:      1,
  },
  {
    slug:           'sesiones-multipotenciales',
    titulo:         'Sesiones Multipotenciales w/ Juli Kova',
    programa:       'Sesiones Multipotenciales',
    residente:      'Juli Kova',
    tipo:           'residente' as const,
    tags:           [TAGS_RESIDENTES.juliKova, TAGS_PROGRAMAS.sesionesMultipotenciales, TAG_TEMPORADA],
    descripcion:    'En tiempos de extremismos, celebremos el eclecticismo. Un espacio sonoro para viajar por líneas de bajo hipnóticas, girls to the front, post-punk, dub, indie, pop, géneros híbridos, oldies y rarezas.',
    temporada:      1,
  },
  {
    slug:           'los-fantasmas-de-mi-vida',
    titulo:         'Los Fantasmas de Mi Vida w/ Cati Kate',
    programa:       'Los Fantasmas de Mi Vida',
    residente:      'Cati Kate',
    tipo:           'residente' as const,
    tags:           [TAGS_RESIDENTES.catiKate, TAGS_PROGRAMAS.losFantasmasDeMiVida, TAG_TEMPORADA],
    descripcion:    'Canciones que no suenan, aparecen. La música como duelo compartido y celebración extraña. El mapa de un presente que mira hacia atrás. Y ahí, entre los fantasmas, también se baila.',
    temporada:      1,
  },
  {
    slug:           'metalico-espejado',
    titulo:         'Metálico Espejado w/ Lafat Bordieu',
    programa:       'Metálico Espejado',
    residente:      'Lafat Bordieu',
    tipo:           'residente' as const,
    // Dos tags: residente + programa — para distinguirlo de Fantasías Gráficas
    tags:           [TAGS_RESIDENTES.lafatBordieu, TAGS_PROGRAMAS.metalicoEspejado, TAG_TEMPORADA],
    descripcion:    'Musicalizado solo con CDs. Un tributo al increíble talismán tornasol y al concepto de crear discos como una experiencia. Fragmentos de álbumes, historias, curiosidades y algún que otro chisme.',
    temporada:      1,
  },
  {
    slug:           'notas-de-voz',
    titulo:         'Notas de Voz w/ 1919',
    programa:       'Notas de Voz',
    residente:      '1919',
    tipo:           'residente' as const,
    tags:           [TAGS_RESIDENTES.mil919, TAGS_PROGRAMAS.notasDeVoz, TAG_TEMPORADA],
    descripcion:    'Un viaje poco lineal de notas de audio, shitposting narrado, canciones y sentimentalismo. De la imagen a la voz, contenido extraído de archivos de internet y lo que pasa a través de un móvil.',
    temporada:      1,
  },
  {
    slug:           'fantasias-graficas',
    titulo:         'Fantasías Gráficas',
    programa:       'Fantasías Gráficas',
    residente:      'Lafat Bordieu',   // conductora actual — puede cambiar
    tipo:           'rotativo' as const,
    // Solo tag del programa — así si cambia de conductora no hay que retocar
    tags:           [TAGS_PROGRAMAS.fantasiasGraficas, TAG_TEMPORADA],
    descripcion:    'Un colectivo de amigas que fomenta el arte gráfico, el fanzine, la ilustración y la autopublicación. Con enfoque migrante, queer y experimental. Entrevistas donde cada invitadx cuenta su trabajo y la música que les inspira.',
    temporada:      1,
  },
  {
    slug:        'una-manana-elastica',
    titulo:      'Una Mañana Elástica',
    programa:    'Una Mañana Elástica',
    residente:   'Varios',
    tipo:        'rotativo' as const,
    tags:        [TAGS_PROGRAMAS.unaMananaElastica, TAG_TEMPORADA],
    descripcion: 'Show libre donde cada episodio tiene unx anfitrión diferente que deleita con una hora de su selección musical para amenizar la mañana. Un espacio flexible para nuestras amigas.',
    temporada:   1,
  },
  {
    slug:        'peaje-al-paraiso',
    titulo:      'Peaje al Paraíso w/ Isovel',
    programa:    'Peaje al Paraíso',
    residente:   'Isovel',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.isovel, TAGS_PROGRAMAS.peajeAlParaiso, TAG_TEMPORADA],
    descripcion: 'Estamos yendo, sí, ya casi llegamos. Ese lugar que nos fue prohibido tiene una puerta, yo lo sé. Soy otra pagando el precio de estar viva, cada vez más cerca de lo divino. Mezcla música con literatura, palabras que son rezos (paganos, claro).',
    temporada:   1,
  },
  {
    slug:        'siento-esto',
    titulo:      'Siento Esto w/ Valen Miau',
    programa:    'Siento Esto',
    residente:   'Valen Miau',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.valenMiau, TAGS_PROGRAMAS.sientoEsto, TAG_TEMPORADA],
    descripcion: 'Un recorrido por las entradas de diarios íntimos escritos durante los años de migración. De manera oracular y azarosa, se comparten algunos procesos de sensaciones vividas proponiendo a la escritura como catarsis. Entre vómitos viscerales, recuerdos y confesiones, la idea es expandir el relato junto a la música, conectándola con sus historias y sentimientos.',
    temporada:   1,
  },
  {
    slug:        'tante-buone-cose',
    titulo:      'Tante Buone Cose w/ Petra y Ashasha',
    programa:    'Tante Buone Cose',
    residente:   'Petra y Ashasha',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.petraAshasha, TAGS_PROGRAMAS.tanteBuoneCose, TAG_TEMPORADA],
    descripcion: 'Queremos escuchar música juntis, imaginarnos escenarios. Que pase el frío, que pase el calor. Que pasen los minutos, las horas, los programas en la radio. Queremos hablar de música para no hablar de gatitos. Hablar de música para hablar del fin del mundo. Compartir una hora con alguien que no vemos. Agradecerle a la tecnología y después arrepentirnos. Desear la espera y después arrepentirnos. Elegir canciones, que sean tantas y que sean buenas y que seamos felices.',
    temporada:   1,
  },
  {
    slug:        'un-lugar-llamado',
    titulo:      'Un Lugar Llamado…',
    programa:    'Un Lugar Llamado…',
    residente:   'Varios',
    tipo:        'rotativo' as const,
    tags:        [TAGS_PROGRAMAS.unLugarLlamado, TAG_TEMPORADA],
    descripcion: 'En cada episodio, una persona invitada nos mostrará música de un lugar en específico, ya sea un país, un territorio, un paisaje o un espacio. Así, cada capítulo se transformará en un viaje sonoro por ese lugar, casi como un soundtrack ambiental de ese sitio.',
    temporada:   1,
  },
  {
    slug:        'sintonia-variable',
    titulo:      "Sintonía Variable w/ Franco D'",
    programa:    'Sintonía Variable',
    residente:   "Franco D'",
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.francoD, TAGS_PROGRAMAS.sintoniaVariable, TAG_TEMPORADA],
    descripcion: "Desde Buenos Aires (Argentina) Lacura crew lleva su imaginario a la radio. Sintonía Variable es un programa para construir y compartir mundos sonoros. Comandado por Franco D' con invitados especiales en un espacio abierto de emisiones eclécticas, afectivas y experimentales. Un viaje a través de los sonidos que más atesoramos ahí donde podemos perdernos y encontrarnos.",
    temporada:   1,
  },
  {
    slug:        'la-panarquia',
    titulo:      'La Panarquia w/ Rai',
    programa:    'La Panarquia',
    residente:   'Rai',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.rai, TAGS_PROGRAMAS.laPanarquia, TAG_TEMPORADA],
    descripcion: 'Somos sistemas complejos y adaptativos. Lo grande condiciona e inspira a lo pequeño, y lo pequeño alimenta y desborda a lo grande. Los sistemas brotan, se estabilizan, colapsan y se reorganizan. Así es la panarquia. En esta trinchera radial hacemos catarsis sobre estas dinámicas de nuestro hábitat y nuestro habitar desde la ecología, la política, las artes, los pulsos de resiliencia, la destrucción creativa y las redes colectivas. No venimos a ordenar el caos: sino a observarlo y navegar en sus corrientes.',
    temporada:   1,
  },
  {
    slug:        'archivo-emocional',
    titulo:      'Archivo Emocional w/ Mariel Mariel y Cecile Mar',
    programa:    'Archivo Emocional',
    residente:   'Mariel Mariel y Cecile Mar',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.marielYCecile, TAGS_PROGRAMAS.archivoEmocional, TAG_TEMPORADA],
    descripcion: '',   // pendiente: aún no hay descripción (ni banner en desc/)
    temporada:   1,
  },
  {
    slug:        'community-research',
    titulo:      'Community Research w/ SP.ICE y Aleta Aydárti',
    programa:    'Community Research',
    residente:   'SP.ICE y Aleta Aydárti',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.spiceYAleta, TAGS_PROGRAMAS.communityResearch, TAG_TEMPORADA],
    descripcion: 'ZNAK Community on community, culture and everything in between. There’s no particular format, just pure improvisation: conversations, interviews, performances, essays, gossip - everything that connects us and moves us.',
    temporada:   1,
  },
  {
    slug:        'extrano-radar',
    titulo:      'Extraño Radar w/ Mica Agosteguis',
    programa:    'Extraño Radar',
    residente:   'Mica Agosteguis',
    tipo:        'residente' as const,
    tags:        [TAGS_RESIDENTES.micaAgosteguis, TAGS_PROGRAMAS.extranoRadar, TAG_TEMPORADA],
    descripcion: '“Extraño Radar” es un programa de música ecléctica construido con esas dos capas de escucha: por un lado, la música que fui recopilando en años de trabajo como dj y musicalizadora y que encontró o no lugar en algún local comercial; por otro, las canciones que me fueron recomendando —o simplemente dejando, sin querer— las personas con las que compartí algún momento. No hay un género que lo defina: lo que atraviesa cada episodio es el criterio de curaduría y el hilo personal detrás de cada tema. El nombre es una derivación incorrecta del hit de los Dj Pareja, “Perfecto Radar”, de quien tengo gran influencia, así como de toda la escena electrónica queer de Buenos Aires, sus fiestas y su manera de entender la música, donde caben todas las formas de ser. Me gusta la palabra “extraño” como aquello que se desvía, que queda en las frecuencias que nadie busca, que tiene fallas e interferencias y está en una búsqueda no muy precisa o definida, en la que encuentra cosas que de otra forma no aparecerían. La palabra extraño hace referencia a lo que se corre del centro, lo que no encaja en un género, en una playlist o algoritmo. Hacer de lo extraño un lugar o búsqueda propia.',
    temporada:   1,
  },
] as const

// Helper — genera el título en formato canónico
export function tituloPrograma(programa: string, residente: string): string {
  return `${programa} w/ ${residente}`
}

// Helper — convierte un nombre a slug URL-safe
export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')  // quitar acentos
    .replace(/[^a-z0-9\s-]/g, '')                       // quitar ap\u00f3strofes y otros no url-safe
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')                               // colapsar guiones repetidos
}

// ------------------------------------------------------------
// Layout
// ------------------------------------------------------------

export const LAYOUT = {
  navHeight:    96,
  playerHeight: 72,
} as const
