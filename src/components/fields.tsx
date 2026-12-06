import { useId, type ReactNode } from 'react'

interface BaseFieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  aside?: ReactNode
}

interface TextFieldProps extends BaseFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: 'text' | 'email' | 'url' | 'tel' | 'number' | 'datetime-local' | 'password'
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'url' | 'email'
  autoComplete?: string
  maxLength?: number
  min?: string
  step?: string
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  required,
  aside,
  type = 'text',
  inputMode,
  autoComplete,
  maxLength,
  min,
  step,
}: TextFieldProps) {
  const id = useId()
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <div className="field-label-row">
        <label className="field-label" htmlFor={id}>
          {label}
          {required ? <span className="required" aria-hidden="true">*</span> : null}
        </label>
        {aside}
      </div>
      <input
        id={id}
        className="field-input"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        min={min}
        step={step}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${id}-help` : undefined}
      />
      {error ? (
        <p className="field-help field-help--error" id={`${id}-help`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-help" id={`${id}-help`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

interface TextAreaFieldProps extends BaseFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  maxLength?: number
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  required,
  aside,
  rows = 3,
  maxLength,
}: TextAreaFieldProps) {
  const id = useId()
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <div className="field-label-row">
        <label className="field-label" htmlFor={id}>
          {label}
          {required ? <span className="required" aria-hidden="true">*</span> : null}
        </label>
        {aside}
      </div>
      <textarea
        id={id}
        className="field-input field-textarea"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${id}-help` : undefined}
      />
      {error ? (
        <p className="field-help field-help--error" id={`${id}-help`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-help" id={`${id}-help`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

interface SelectFieldProps extends BaseFieldProps {
  value: string
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
  error,
  required,
  aside,
}: SelectFieldProps) {
  const id = useId()
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <div className="field-label-row">
        <label className="field-label" htmlFor={id}>
          {label}
          {required ? <span className="required" aria-hidden="true">*</span> : null}
        </label>
        {aside}
      </div>
      <div className="select-wrap">
        <select
          id={id}
          className="field-input field-select"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p className="field-help field-help--error">{error}</p>
      ) : hint ? (
        <p className="field-help">{hint}</p>
      ) : null}
    </div>
  )
}

interface ToggleProps {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ label, description, checked, onChange }: ToggleProps) {
  const id = useId()
  return (
    <label className="toggle-row" htmlFor={id}>
      <span className="toggle-copy">
        <span className="field-label">{label}</span>
        {description ? <span className="toggle-description">{description}</span> : null}
      </span>
      <input
        id={id}
        className="toggle-input"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={`toggle-track ${checked ? 'is-on' : ''}`} aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
    </label>
  )
}

interface ColorFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export function ColorField({ label, value, onChange }: ColorFieldProps) {
  const id = useId()
  return (
    <div className="color-field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="color-control">
        <span className="color-swatch" style={{ backgroundColor: value }}>
          <input
            id={id}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label={`Choisir la couleur ${label.toLowerCase()}`}
          />
        </span>
        <span className="color-value">{value.toUpperCase()}</span>
      </div>
    </div>
  )
}

interface ChoiceOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
}

interface ChoiceGroupProps<T extends string> {
  label: string
  value: T
  options: Array<ChoiceOption<T>>
  onChange: (value: T) => void
  compact?: boolean
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  compact,
}: ChoiceGroupProps<T>) {
  return (
    <div className="choice-field">
      <span className="field-label">{label}</span>
      <div className={`choice-group ${compact ? 'choice-group--compact' : ''}`} role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`choice ${value === option.value ? 'is-active' : ''}`}
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
          >
            {option.icon ? <span className="choice-icon">{option.icon}</span> : null}
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
