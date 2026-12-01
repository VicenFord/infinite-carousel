import type { Messages } from './en'

const plural = (count: number, one: string, other: string) =>
  new Intl.PluralRules('es-AR').select(count) === 'one' ? one : other

export const es: Messages = {
  header: {
    eyebrow: 'Con scroll · Virtualizado · Infinito',
    titleBefore: 'Carrusel ',
    titleAccent: 'infinito',
    titleAfter: '',
    lead: 'Se repite en ambas direcciones y solo renderiza lo que está en pantalla o cerca.',
  },
  language: {
    legend: 'Idioma',
    en: 'EN',
    es: 'ES',
  },
  playground: {
    label: 'Área de pruebas del carrusel',
    source: 'Fuente',
    picsum: 'Picsum',
    uploads: 'Tus fotos',
    photos: 'Fotos',
    addPhotos: 'Agregar fotos',
    adding: (count: number) => plural(count, 'Agregando 1 foto…', `Agregando ${count} fotos…`),
    clear: 'Limpiar',
    showStats: 'Mostrar estadísticas',
    uploadsEmpty: 'Agregá algunas fotos de cualquier tamaño para ver cómo se adapta el carrusel.',
    skipped: (count: number) =>
      plural(
        count,
        'Se salteó 1 archivo porque no es una imagen válida.',
        `Se saltearon ${count} archivos porque no son imágenes válidas.`,
      ),
  },
  gallery: {
    picsumLabel: 'Galería de fotos',
    uploadsLabel: 'Tus fotos',
    loading: 'Cargando fotos',
    errorTitle: 'No pudimos cargar las fotos',
    errorOffline: 'Parece que no tenés conexión. Revisala y probá de nuevo.',
    errorTimeout: 'El servicio de fotos está tardando demasiado en responder.',
    errorGeneric: 'Algo salió mal al cargar las fotos.',
    retry: 'Reintentar',
    photoBy: (author: string) => `Foto de ${author}`,
    failedToLoad: (alt: string) => `${alt}, no se pudo cargar`,
    unavailable: 'Imagen no disponible',
  },
  stats: {
    label: 'Estadísticas del carrusel',
    total: 'Fotos',
    rendered: 'Slides en el DOM',
    index: 'Foto en el borde',
    loops: 'Vueltas desde el inicio',
  },
  carousel: {
    carousel: 'carrusel',
    slide: 'diapositiva',
    slideLabel: (position: number, total: number) => `${position} de ${total}`,
  },
}
