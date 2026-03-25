export default function FormField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  as = "input",
  options = [],
  accept,
  placeholder,
  disabled = false
}) {
  const commonProps = {
    name,
    value,
    onChange,
    disabled,
    placeholder
  };

  return (
    <label className="form-field">
      <span>{label}</span>

      {as === "textarea" ? (
        <textarea {...commonProps} rows={4} />
      ) : as === "select" ? (
        <select {...commonProps}>
          <option value="">-- Selectionner --</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : type === "file" ? (
        <input name={name} type="file" accept={accept} onChange={onChange} disabled={disabled} />
      ) : (
        <input {...commonProps} type={type} />
      )}

      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}
