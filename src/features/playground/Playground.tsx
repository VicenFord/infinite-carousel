import { useState } from 'react'
import type { CarouselStats } from '@/components/InfiniteCarousel'
import { PhotoCarousel, PicsumGallery, useUploadedPhotos } from '@/features/gallery'
import { SegmentedControl } from './components/SegmentedControl'
import { StatsPanel } from './components/StatsPanel'
import styles from './Playground.module.css'

type Source = 'picsum' | 'uploads'

const SOURCE_OPTIONS = [
  { value: 'picsum', label: 'Picsum' },
  { value: 'uploads', label: 'Your photos' },
] as const

const COUNT_OPTIONS = [
  { value: 12, label: '12' },
  { value: 100, label: '100' },
  { value: 1000, label: '1,000' },
  { value: 5000, label: '5,000' },
] as const

type Count = (typeof COUNT_OPTIONS)[number]['value']

export function Playground() {
  const [source, setSource] = useState<Source>('picsum')
  const [count, setCount] = useState<Count>(100)
  const [showStats, setShowStats] = useState(false)
  const [stats, setStats] = useState<CarouselStats | null>(null)
  const uploads = useUploadedPhotos()

  const onStatsChange = showStats ? setStats : undefined

  return (
    <section className={styles.root} aria-label="Carousel playground">
      <div className={styles.toolbar}>
        <SegmentedControl legend="Source" options={SOURCE_OPTIONS} value={source} onChange={setSource} />

        {source === 'picsum' ? (
          <SegmentedControl legend="Photos" options={COUNT_OPTIONS} value={count} onChange={setCount} />
        ) : (
          <div className={styles.actions}>
            <label className={styles.button}>
              <input
                type="file"
                className={styles.fileInput}
                accept="image/*"
                multiple
                onChange={(event) => {
                  const { files } = event.currentTarget
                  if (files) void uploads.add(files)
                  event.currentTarget.value = ''
                }}
              />
              Add photos
            </label>
            {uploads.photos.length > 0 && (
              <button type="button" className={styles.button} onClick={uploads.clear}>
                Clear
              </button>
            )}
          </div>
        )}

        <label className={styles.switch}>
          <input
            type="checkbox"
            checked={showStats}
            onChange={(event) => setShowStats(event.currentTarget.checked)}
          />
          Show stats
        </label>
      </div>

      {source === 'picsum' ? (
        <PicsumGallery count={count} onStatsChange={onStatsChange} />
      ) : (
        <PhotoCarousel
          photos={uploads.photos}
          aria-label="Your photos"
          emptyState="Add a few photos of any size to see how the carousel adapts to them."
          onStatsChange={onStatsChange}
        />
      )}

      {source === 'uploads' && uploads.rejected > 0 && (
        <p className={styles.notice} role="status">
          {uploads.rejected === 1
            ? '1 file was skipped because it is not a readable image.'
            : `${uploads.rejected} files were skipped because they are not readable images.`}
        </p>
      )}

      {showStats && stats && <StatsPanel stats={stats} />}
    </section>
  )
}
