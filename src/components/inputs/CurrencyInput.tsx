import { useState, useCallback } from 'react'

interface CurrencyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  helpText?: string
}

export default function CurrencyInput({
  label,
  value,
  onChange,
  min,
  max,
  disabled = false,
  helpText,
}: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(value.toLocaleString('en-US'))
  const [focused, setFocused] = useState(false)

  const handleFocus = useCallback(() => {
    setFocused(true)
    setDisplayValue(value === 0 ? '' : String(value))
  }, [value])

  const handleBlur = useCallback(() => {
    setFocused(false)
    const parsed = parseFloat(displayValue.replace(/,/g, '')) || 0
    const clamped = Math.max(min ?? -Infinity, Math.min(max ?? Infinity, parsed))
    onChange(clamped)
    setDisplayValue(clamped.toLocaleString('en-US'))
  }, [displayValue, min, max, onChange])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.-]/g, '')
    setDisplayValue(raw)
  }, [])

  // Sync external value changes when not focused
  if (!focused && value.toLocaleString('en-US') !== displayValue) {
    setDisplayValue(value.toLocaleString('en-US'))
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          $
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-7 pr-3 text-sm text-gray-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />
      </div>
      {helpText && (
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{helpText}</p>
      )}
    </div>
  )
}
