import { useId } from 'react'
import styles from './SegmentedControl.module.css'

type Option<T> = {
  value: T
  label: string
}

type Props<T extends string | number> = {
  legend: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  hideLegend?: boolean
}

export function SegmentedControl<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  hideLegend = false,
}: Props<T>) {
  const name = useId()

  return (
    <fieldset className={styles.root}>
      <legend className={hideLegend ? styles.visuallyHidden : styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={String(option.value)}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
