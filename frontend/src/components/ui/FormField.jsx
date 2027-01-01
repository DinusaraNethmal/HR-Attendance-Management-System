function FormField({
  id,
  label,
  icon,
  error,
  rightAction,
  className = '',
  ...inputProps
}) {
  const describedBy = error ? `${id}-error` : undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-text">
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`form-input ${icon ? 'pl-11' : ''} ${rightAction ? 'pr-11' : ''}`}
          {...inputProps}
        />
        {rightAction && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightAction}
          </div>
        )}
      </div>
      {error && (
        <p id={describedBy} className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField
