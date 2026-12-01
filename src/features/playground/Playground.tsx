import { useState } from 'react'
import type { CarouselStats } from '@/components/InfiniteCarousel'
import { SegmentedControl } from '@/components/SegmentedControl'
import { CarouselSkeleton, PhotoCarousel, PicsumGallery, useUploadedPhotos } from '@/features/gallery'
import { useI18n } from '@/i18n'
import { StatsPanel } from './components/StatsPanel'
import styles from './Playground.module.css'

type Source = 'picsum' | 'uploads'

const COUNTS = [12, 100, 1000, 5000] as const

type Count = (typeof COUNTS)[number]

export function Playground() {
  const { t, formatNumber } = useI18n()
  const [source, setSource] = useState<Source>('picsum')
  const [count, setCount] = useState<Count>(100)
  const [showStats, setShowStats] = useState(false)
  const [stats, setStats] = useState<CarouselStats | null>(null)
  const uploads = useUploadedPhotos()

  const sourceOptions = [
    { value: 'picsum', label: t.playground.picsum },
    { value: 'uploads', label: t.playground.uploads },
  ] as const
  const countOptions = COUNTS.map((value) => ({ value, label: formatNumber(value) }))
  const onStatsChange = showStats ? setStats : undefined

  return (
    <section className={styles.root} aria-label={t.playground.label}>
      <div className={styles.toolbar}>
        <SegmentedControl
          legend={t.playground.source}
          options={sourceOptions}
          value={source}
          onChange={setSource}
        />

        {source === 'picsum' ? (
          <SegmentedControl
            legend={t.playground.photos}
            options={countOptions}
            value={count}
            onChange={setCount}
          />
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
              {t.playground.addPhotos}
            </label>
            {uploads.photos.length > 0 && (
              <button type="button" className={styles.button} onClick={uploads.clear}>
                {t.playground.clear}
              </button>
            )}
            {uploads.pending > 0 && (
              <span className={styles.pending} role="status">
                <span className={styles.spinner} aria-hidden="true" />
                {t.playground.adding(uploads.pending)}
              </span>
            )}
          </div>
        )}

        <label className={styles.switch}>
          <input
            type="checkbox"
            checked={showStats}
            onChange={(event) => setShowStats(event.currentTarget.checked)}
          />
          {t.playground.showStats}
        </label>
      </div>

      {source === 'picsum' ? (
        <PicsumGallery count={count} onStatsChange={onStatsChange} />
      ) : uploads.photos.length === 0 && uploads.pending > 0 ? (
        <CarouselSkeleton label={t.playground.adding(uploads.pending)} />
      ) : (
        <PhotoCarousel
          photos={uploads.photos}
          aria-label={t.gallery.uploadsLabel}
          emptyState={t.playground.uploadsEmpty}
          onStatsChange={onStatsChange}
        />
      )}

      {source === 'uploads' && uploads.rejected > 0 && (
        <p className={styles.notice} role="status">
          {t.playground.skipped(uploads.rejected)}
        </p>
      )}

      {showStats && stats && <StatsPanel stats={stats} />}
    </section>
  )
}
