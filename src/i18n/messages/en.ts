const plural = (count: number, one: string, other: string) =>
  new Intl.PluralRules('en-US').select(count) === 'one' ? one : other

export const en = {
  header: {
    eyebrow: 'Scroll-driven · Virtualized · Endless',
    titleBefore: '',
    titleAccent: 'Infinite',
    titleAfter: ' Carousel',
    lead: 'It loops in both directions and only renders what’s on or near the screen.',
  },
  language: {
    legend: 'Language',
    en: 'EN',
    es: 'ES',
  },
  playground: {
    label: 'Carousel playground',
    source: 'Source',
    picsum: 'Picsum',
    uploads: 'Your photos',
    photos: 'Photos',
    addPhotos: 'Add photos',
    adding: (count: number) => plural(count, 'Adding 1 photo…', `Adding ${count} photos…`),
    clear: 'Clear',
    showStats: 'Show stats',
    uploadsEmpty: 'Add a few photos of any size to see how the carousel adapts to them.',
    skipped: (count: number) =>
      plural(
        count,
        '1 file was skipped because it is not a readable image.',
        `${count} files were skipped because they are not readable images.`,
      ),
  },
  gallery: {
    picsumLabel: 'Photo gallery',
    uploadsLabel: 'Your photos',
    loading: 'Loading photos',
    errorTitle: "We couldn't load the photos",
    errorOffline: 'You seem to be offline. Check your connection and try again.',
    errorTimeout: 'The photo service is taking too long to respond.',
    errorGeneric: 'Something went wrong while loading the photos.',
    retry: 'Try again',
    photoBy: (author: string) => `Photo by ${author}`,
    failedToLoad: (alt: string) => `${alt}, failed to load`,
    unavailable: 'Image unavailable',
  },
  stats: {
    label: 'Carousel stats',
    total: 'Photos',
    rendered: 'Slides in the DOM',
    index: 'Photo at the edge',
    loops: 'Loops from start',
  },
  carousel: {
    carousel: 'carousel',
    slide: 'slide',
    slideLabel: (position: number, total: number) => `${position} of ${total}`,
  },
}

export type Messages = typeof en
