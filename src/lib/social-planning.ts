export type EstadoPublicacion = 'pendiente' | 'aprobado' | 'cambios';
export type TipoPublicacion = 'foto' | 'reel' | 'carrusel';

export type SocialPost = {
  id: string;
  slot: number;
  tipo: TipoPublicacion;
  titulo: string;
  caption: string;
  hashtags: string[];
  mediaUrl: string;
  portadaUrl: string;
  color: string;
  estado: EstadoPublicacion;
  fechaSugerida: string;
  feedbackCambio?: string;
  cta?: string;
};

export type SocialProfile = {
  nombre: string;
  usuario: string;
  bio: string;
  logo: string;
  categoria?: string;
  corte?: string;
  metricas: {
    publicaciones: number;
    seguidores: string;
    siguiendo: number;
  };
  highlights: string[];
};

export type SocialAudience = {
  nombre: string;
  prioridad: 'principal' | 'secundaria';
  necesidad: string;
  propuesta: string;
  cta: string;
  porConfirmar: string;
};

export type SocialPrototype = {
  label: string;
  url: string;
};

export type SocialPillar = {
  nombre: string;
  objetivo: string;
  formatos: string[];
};

export type SocialKpi = {
  nombre: string;
  medicion: string;
  lineaBase: string;
  objetivo: string;
};

export type SocialPlanning = {
  projectSlug: string;
  nombreVisible: string;
  perfil: SocialProfile;
  audiencias?: SocialAudience[];
  pilares?: SocialPillar[];
  kpis?: SocialKpi[];
  siguientesAcciones?: string[];
  prototipo: SocialPrototype;
  publicaciones: SocialPost[];
  pautas: SocialPost[];
};

const postsWundeer: SocialPost[] = [
  {
    id: 'w-post-01',
    slot: 1,
    tipo: 'reel',
    titulo: 'Del boceto a la prenda',
    caption: 'Así nace una colección cuando diseño, confección y venta hablan el mismo idioma.',
    hashtags: ['wundeer', 'modacolombiana', 'confeccion'],
    mediaUrl: '/mock/social/wundeer-01.svg',
    portadaUrl: '/mock/social/wundeer-01.svg',
    color: '#be076d',
    estado: 'pendiente',
    fechaSugerida: 'Lunes 9:00 a. m.',
  },
  {
    id: 'w-post-02',
    slot: 2,
    tipo: 'foto',
    titulo: 'Texturas que venden',
    caption: 'Primer plano de materiales para enseñar calidad antes de hablar de precio.',
    hashtags: ['textiles', 'calidad', 'marca'],
    mediaUrl: '/mock/social/wundeer-02.svg',
    portadaUrl: '/mock/social/wundeer-02.svg',
    color: '#ded116',
    estado: 'pendiente',
    fechaSugerida: 'Martes 11:30 a. m.',
  },
  {
    id: 'w-post-03',
    slot: 3,
    tipo: 'carrusel',
    titulo: 'Tres formas de usarlo',
    caption: 'Un mismo producto, tres ocasiones: vitrina, oficina y salida casual.',
    hashtags: ['outfit', 'styling', 'lookbook'],
    mediaUrl: '/mock/social/wundeer-03.svg',
    portadaUrl: '/mock/social/wundeer-03.svg',
    color: '#973d8f',
    estado: 'pendiente',
    fechaSugerida: 'Miercoles 6:00 p. m.',
  },
  {
    id: 'w-post-04',
    slot: 4,
    tipo: 'reel',
    titulo: 'Directo de fabrica',
    caption: 'Mostramos el proceso real para que la marca se sienta cercana y confiable.',
    hashtags: ['fabricacolombiana', 'proceso', 'hechoencolombia'],
    mediaUrl: '/mock/social/wundeer-04.svg',
    portadaUrl: '/mock/social/wundeer-04.svg',
    color: '#f5e6d3',
    estado: 'pendiente',
    fechaSugerida: 'Jueves 10:00 a. m.',
  },
  {
    id: 'w-post-05',
    slot: 5,
    tipo: 'foto',
    titulo: 'Producto estrella',
    caption: 'Una pieza central para fijar recordación visual y empujar conversion.',
    hashtags: ['productoestrella', 'moda', 'ecommerce'],
    mediaUrl: '/mock/social/wundeer-05.svg',
    portadaUrl: '/mock/social/wundeer-05.svg',
    color: '#be076d',
    estado: 'pendiente',
    fechaSugerida: 'Viernes 12:00 m.',
  },
  {
    id: 'w-post-06',
    slot: 6,
    tipo: 'carrusel',
    titulo: 'Guia de tallas simple',
    caption: 'Menos preguntas repetidas, mas confianza al comprar desde el sitio.',
    hashtags: ['tallas', 'comprasonline', 'confianza'],
    mediaUrl: '/mock/social/wundeer-06.svg',
    portadaUrl: '/mock/social/wundeer-06.svg',
    color: '#ded116',
    estado: 'pendiente',
    fechaSugerida: 'Sabado 9:30 a. m.',
  },
  {
    id: 'w-post-07',
    slot: 7,
    tipo: 'reel',
    titulo: 'Empaque y envio',
    caption: 'La experiencia no termina en la compra: tambien se ve en la entrega.',
    hashtags: ['unboxing', 'envios', 'experiencia'],
    mediaUrl: '/mock/social/wundeer-07.svg',
    portadaUrl: '/mock/social/wundeer-07.svg',
    color: '#973d8f',
    estado: 'pendiente',
    fechaSugerida: 'Domingo 5:00 p. m.',
  },
  {
    id: 'w-post-08',
    slot: 8,
    tipo: 'foto',
    titulo: 'Cliente ideal',
    caption: 'Contenido aspiracional para que la audiencia se vea usando la marca.',
    hashtags: ['comunidad', 'estilo', 'clienteideal'],
    mediaUrl: '/mock/social/wundeer-08.svg',
    portadaUrl: '/mock/social/wundeer-08.svg',
    color: '#f5e6d3',
    estado: 'pendiente',
    fechaSugerida: 'Lunes 7:00 p. m.',
  },
  {
    id: 'w-post-09',
    slot: 9,
    tipo: 'carrusel',
    titulo: 'Del feed a la tienda',
    caption: 'Cierre de parrilla conectando contenido, producto y compra en la web.',
    hashtags: ['tiendaonline', 'conversion', 'wundeer'],
    mediaUrl: '/mock/social/wundeer-09.svg',
    portadaUrl: '/mock/social/wundeer-09.svg',
    color: '#be076d',
    estado: 'pendiente',
    fechaSugerida: 'Martes 8:30 a. m.',
  },
];

const pautasWundeer: SocialPost[] = [
  {
    id: 'w-ad-01',
    slot: 1,
    tipo: 'reel',
    titulo: 'Coleccion lista para vender',
    caption: 'Conoce prendas colombianas listas para impulsar tu vitrina y vender mejor desde la primera colección.',
    hashtags: ['wundeer', 'modacolombiana', 'comprar'],
    mediaUrl: '/mock/social/wundeer-05.svg',
    portadaUrl: '/mock/social/wundeer-05.svg',
    color: '#be076d',
    estado: 'pendiente',
    fechaSugerida: 'Campaña · Semana 1',
    cta: 'Comprar ahora',
  },
  {
    id: 'w-ad-02',
    slot: 2,
    tipo: 'carrusel',
    titulo: 'Calidad directa de fabrica',
    caption: 'Mira texturas, terminaciones y referencias disponibles para tu próxima colección.',
    hashtags: ['textiles', 'fabricacolombiana', 'mayoristas'],
    mediaUrl: '/mock/social/wundeer-02.svg',
    portadaUrl: '/mock/social/wundeer-02.svg',
    color: '#ded116',
    estado: 'pendiente',
    fechaSugerida: 'Campaña · Semana 2',
    cta: 'Ver colección',
  },
  {
    id: 'w-ad-03',
    slot: 3,
    tipo: 'foto',
    titulo: 'Visita la tienda Wundeer',
    caption: 'Encuentra la prenda que completa tu vitrina y recibe acompañamiento para elegir referencias.',
    hashtags: ['wundeer', 'tiendaonline', 'coleccion'],
    mediaUrl: '/mock/social/wundeer-08.svg',
    portadaUrl: '/mock/social/wundeer-08.svg',
    color: '#973d8f',
    estado: 'pendiente',
    fechaSugerida: 'Campaña · Siempre activa',
    cta: 'Más información',
  },
];

const pesqueraPublicaciones: SocialPost[] = [
  {
    id: 'oro-post-01', slot: 1, tipo: 'foto', titulo: 'Disponibilidad real del día',
    caption: 'Especie, presentación y peso disponibles hoy. Confirmá precio y existencia antes de pedir.',
    hashtags: ['pescado', 'medellín', 'disponibilidad'], mediaUrl: '', portadaUrl: '', color: '#0f5664', estado: 'pendiente', fechaSugerida: 'Semana 1 · por definir',
  },
  {
    id: 'oro-post-02', slot: 2, tipo: 'carrusel', titulo: 'Cómo elegir tu presentación',
    caption: 'Entero, corte o filete: una guía breve para comprar según la receta y la cantidad que necesitás.',
    hashtags: ['pescadoencasa', 'guía', 'cocina'], mediaUrl: '', portadaUrl: '', color: '#1e7780', estado: 'pendiente', fechaSugerida: 'Semana 1 · por definir',
  },
  {
    id: 'oro-post-03', slot: 3, tipo: 'reel', titulo: 'Del producto al corte',
    caption: 'Mostramos el corte y el empaque reales, sin prometer una presentación que no esté disponible.',
    hashtags: ['producto', 'corte', 'confianza'], mediaUrl: '', portadaUrl: '', color: '#be076d', estado: 'pendiente', fechaSugerida: 'Semana 1 · por definir',
  },
  {
    id: 'oro-post-04', slot: 4, tipo: 'carrusel', titulo: 'Compra mayorista sin vueltas',
    caption: 'Qué necesitamos para cotizar: producto, presentación, cantidad y fecha de despacho.',
    hashtags: ['mayoristas', 'restaurantes', 'hoteles'], mediaUrl: '', portadaUrl: '', color: '#ded116', estado: 'pendiente', fechaSugerida: 'Semana 2 · por definir',
  },
  {
    id: 'oro-post-05', slot: 5, tipo: 'foto', titulo: 'Así se prepara un pedido',
    caption: 'Báscula, empaque y mostrador: operación real para explicar cómo se arma cada pedido.',
    hashtags: ['operación', 'pedido', 'pescadería'], mediaUrl: '', portadaUrl: '', color: '#973d8f', estado: 'pendiente', fechaSugerida: 'Semana 2 · por definir',
  },
  {
    id: 'oro-post-06', slot: 6, tipo: 'reel', titulo: 'Listo para la olla',
    caption: 'Una preparación corta con producto real y una indicación clara de qué presentación pedir.',
    hashtags: ['recetas', 'listoparalaolla', 'cocinaencasa'], mediaUrl: '', portadaUrl: '', color: '#0f5664', estado: 'pendiente', fechaSugerida: 'Semana 2 · por definir',
  },
  {
    id: 'oro-post-07', slot: 7, tipo: 'carrusel', titulo: 'Preguntas antes de pedir',
    caption: 'Disponibilidad, conservación, recogida y domicilio: lo que hay que confirmar antes de publicar.',
    hashtags: ['preguntasfrecuentes', 'compra', 'servicio'], mediaUrl: '', portadaUrl: '', color: '#ded116', estado: 'pendiente', fechaSugerida: 'Semana 3 · por definir',
  },
  {
    id: 'oro-post-08', slot: 8, tipo: 'reel', titulo: 'Cómo llegar a la pesquera',
    caption: 'Recorrido desde una entrada reconocible de la plaza, cuando el sector y el local estén confirmados.',
    hashtags: ['plazaminorista', 'cómo llegar', 'medellín'], mediaUrl: '', portadaUrl: '', color: '#be076d', estado: 'pendiente', fechaSugerida: 'Semana 3 · pendiente de confirmar ubicación',
  },
  {
    id: 'oro-post-09', slot: 9, tipo: 'foto', titulo: 'Producto, dato y siguiente paso',
    caption: 'Cada pieza debe responder qué hay, cómo se presenta, cuánto pesa o cómo se pide hoy.',
    hashtags: ['catálogo', 'claridad', 'pedidos'], mediaUrl: '', portadaUrl: '', color: '#973d8f', estado: 'pendiente', fechaSugerida: 'Semana 3 · por definir',
  },
];

const pesqueraPautas: SocialPost[] = [
  {
    id: 'oro-ad-01', slot: 1, tipo: 'reel', titulo: 'Lista mayorista',
    caption: '¿Comprás para restaurante, hotel o cevichería? Consultá disponibilidad, presentación y cantidad mínima.',
    hashtags: ['mayoristas', 'restaurantes', 'pescado'], mediaUrl: '', portadaUrl: '', color: '#0f5664', estado: 'pendiente', fechaSugerida: 'Prueba · audiencia mayorista', cta: 'Solicitar lista mayorista',
  },
  {
    id: 'oro-ad-02', slot: 2, tipo: 'carrusel', titulo: 'Disponibilidad para tu semana',
    caption: 'Producto real, información clara y una ruta sencilla para confirmar el pedido.',
    hashtags: ['pescado', 'medellín', 'compra'], mediaUrl: '', portadaUrl: '', color: '#ded116', estado: 'pendiente', fechaSugerida: 'Prueba · hogares de Medellín', cta: 'Consultar disponibilidad',
  },
  {
    id: 'oro-ad-03', slot: 3, tipo: 'foto', titulo: 'Compra para el hogar',
    caption: 'Elegí la presentación que necesitás y confirmá precio y existencia antes de desplazarte.',
    hashtags: ['hogar', 'receta', 'pescadería'], mediaUrl: '', portadaUrl: '', color: '#be076d', estado: 'pendiente', fechaSugerida: 'Prueba · ubicación por confirmar', cta: 'Ver disponibilidad',
  },
];

const pesqueraPlan: SocialPlanning = {
  projectSlug: 'pesquera-oro-del-mar',
  nombreVisible: 'Perfil y plan de contenido',
  perfil: {
    nombre: 'Pesquera Oro del Mar',
    usuario: 'pesquera.orodelmar',
    bio: 'Pescado al por mayor y al detal. Producto listo para la olla.',
    logo: '',
    categoria: 'Pesquera · perfil de trabajo',
    corte: '2026-11-09',
    metricas: { publicaciones: 9, seguidores: '44', siguiendo: 10 },
    highlights: ['Producto', 'Mayoristas', 'Recetas', 'Pedidos', 'Ubicación'],
  },
  audiencias: [
    {
      nombre: 'Mayoristas', prioridad: 'principal',
      necesidad: 'Restaurantes, hoteles, cevicherías y compradores recurrentes necesitan disponibilidad, presentación, cantidad y despacho claros.',
      propuesta: 'Catálogo comunicable + cotización ordenada + conversación medible, sin publicar inventario o precio no confirmado.',
      cta: 'Solicitar lista mayorista',
      porConfirmar: 'Mínimos, volumen, margen, cobertura, despacho y canal comercial vigente.',
    },
    {
      nombre: 'Hogares de Medellín', prioridad: 'secundaria',
      necesidad: 'Comprar para una receta o una ocasión con información de especie, corte, peso, precio vigente y forma de recoger o recibir.',
      propuesta: 'Producto listo para la olla + guía de compra + disponibilidad del día + siguiente paso claro.',
      cta: 'Consultar disponibilidad',
      porConfirmar: 'Ubicación actual, horario, domicilio, costo de entrega y catálogo real.',
    },
  ],
  pilares: [
    { nombre: 'Producto y disponibilidad', objetivo: 'Hacer visible qué hay, en qué presentación y qué debe confirmarse antes de pedir.', formatos: ['Foto de producto', 'Carrusel', 'Stories'] },
    { nombre: 'Confianza operativa', objetivo: 'Mostrar operación real sin claims de frescura, origen o sanidad que no estén documentados.', formatos: ['Reel', 'Foto', 'Stories'] },
    { nombre: 'Educación y recetas', objetivo: 'Reducir fricción de compra explicando cortes, conservación y preparación.', formatos: ['Reel', 'Carrusel'] },
    { nombre: 'Venta mayorista', objetivo: 'Ordenar la conversación de restaurantes, hoteles, cevicherías y compradores recurrentes.', formatos: ['Carrusel', 'Reel', 'Stories'] },
    { nombre: 'Ubicación y pedido', objetivo: 'Conectar contenido con recogida o domicilio solo después de confirmar operación y canal.', formatos: ['Reel', 'Stories', 'Highlight'] },
  ],
  kpis: [
    { nombre: 'Conversaciones calificadas', medicion: 'Chats con producto, presentación e intención de compra.', lineaBase: 'Levantar en semana 1.', objetivo: 'Definir meta después de observar 14 días.' },
    { nombre: 'Pedidos atribuibles', medicion: 'Pedido con etiqueta o código de campaña.', lineaBase: 'Desconocida.', objetivo: 'Trazabilidad completa antes de prometer volumen.' },
    { nombre: 'Conversión conversación → pedido', medicion: 'Pedidos / conversaciones calificadas, separado mayorista y detal.', lineaBase: 'Desconocida.', objetivo: 'Comparar después del primer mes.' },
    { nombre: 'Disponibilidad publicada correcta', medicion: 'Auditoría semanal de especie, presentación, precio y vigencia.', lineaBase: 'No levantada.', objetivo: 'Cero publicaciones con datos vencidos.' },
  ],
  siguientesAcciones: [
    'Confirmar ubicación actual, sector, horario y canal comercial vigente.',
    'Levantar 10–15 productos prioritarios con presentación, peso, estado, precio y disponibilidad.',
    'Definir mínimos, cobertura, despacho, márgenes y quién aprueba precios y contenido.',
    'Producir la primera sesión de catálogo: producto entero, corte, empaque, báscula, mostrador y equipo autorizado.',
    'Configurar etiquetas de atención: Mayorista, Restaurante, Hogar, Domicilio, Recogida.',
  ],
  prototipo: { label: 'Perfil público de Oro del Mar', url: 'https://www.instagram.com/pesquera.orodelmar/' },
  publicaciones: pesqueraPublicaciones,
  pautas: pesqueraPautas,
};

const wundeerPlan: SocialPlanning = {
  projectSlug: 'wundeer',
  nombreVisible: 'Plan de publicación',
  perfil: {
    nombre: 'Wundeer',
    usuario: 'wundeer.co',
    bio: 'Confección colombiana directa de fábrica. Prendas listas para vender mejor.',
    logo: '/mock/social/wundeer-logo.svg',
    metricas: {
      publicaciones: 9,
      seguidores: '12.4K',
      siguiendo: 138,
    },
    highlights: ['Catalogo', 'Proceso', 'Tallas', 'Envios', 'Clientes'],
  },
  prototipo: {
    label: 'Prototipo ecommerce Wundeer',
    url: 'https://commerce-wundeer-beta.up.railway.app/',
  },
  publicaciones: postsWundeer,
  pautas: pautasWundeer,
};

function clonarPlan(plan: SocialPlanning): SocialPlanning {
  return {
    ...plan,
    publicaciones: plan.publicaciones.map((post) => ({ ...post, hashtags: [...post.hashtags] })),
    pautas: plan.pautas.map((post) => ({ ...post, hashtags: [...post.hashtags] })),
    perfil: {
      ...plan.perfil,
      metricas: { ...plan.perfil.metricas },
      highlights: [...plan.perfil.highlights],
    },
    audiencias: plan.audiencias?.map((audiencia) => ({ ...audiencia })),
    pilares: plan.pilares?.map((pilar) => ({ ...pilar, formatos: [...pilar.formatos] })),
    kpis: plan.kpis?.map((kpi) => ({ ...kpi })),
    siguientesAcciones: plan.siguientesAcciones ? [...plan.siguientesAcciones] : undefined,
    prototipo: { ...plan.prototipo },
  };
}

export function planPublicacionDe(slug?: string | null): SocialPlanning | null {
  if (slug === 'wundeer') return clonarPlan(wundeerPlan);
  if (slug === 'pesquera-oro-del-mar') return clonarPlan(pesqueraPlan);
  return null;
}

export function publicacionesOrdenadas(publicaciones: SocialPost[]): SocialPost[] {
  return [...publicaciones].sort((a, b) => a.slot - b.slot);
}

export function reordenarPublicaciones(publicaciones: SocialPost[], postId: string, destinoSlot: number): SocialPost[] {
  const ordenadas = publicacionesOrdenadas(publicaciones);
  const origen = ordenadas.findIndex((post) => post.id === postId);
  const destino = Math.max(0, Math.min(ordenadas.length - 1, destinoSlot - 1));
  if (origen < 0) return ordenadas;

  const [movida] = ordenadas.splice(origen, 1);
  ordenadas.splice(destino, 0, movida);

  return ordenadas.map((post, index) => ({ ...post, slot: index + 1 }));
}

export function moverPublicacion(publicaciones: SocialPost[], postId: string, direccion: 'atras' | 'adelante'): SocialPost[] {
  const actual = publicaciones.find((post) => post.id === postId);
  if (!actual) return publicacionesOrdenadas(publicaciones);
  const destino = actual.slot + (direccion === 'adelante' ? 1 : -1);
  return reordenarPublicaciones(publicaciones, postId, destino);
}

export function aprobarPublicacion(publicaciones: SocialPost[], postId: string, estado: EstadoPublicacion): SocialPost[] {
  return publicacionesOrdenadas(publicaciones).map((post) => (
    post.id === postId ? { ...post, estado } : { ...post }
  ));
}

export function portadaDePublicacion(post: SocialPost): string {
  return post.portadaUrl.trim() || post.mediaUrl.trim();
}

export function solicitarCambios(publicaciones: SocialPost[], postId: string, comentario: string): SocialPost[] {
  const feedbackCambio = comentario.trim();
  if (!feedbackCambio) throw new Error('Escribe un comentario con el cambio solicitado.');
  return publicacionesOrdenadas(publicaciones).map((post) => (
    post.id === postId ? { ...post, estado: 'cambios', feedbackCambio } : { ...post }
  ));
}
