import { enumLabel } from '../../constants/enums';

export default function FormField({ field, value, error, onChange, disabled, options = [] }) {
  const common = {
    id: field.name,
    value: value ?? '',
    disabled: disabled || field.disabled,
    required: field.required,
    onChange: (event) => {
      const next = field.type === 'checkboxes'
        ? event.target.value
        : event.target.value;
      onChange(field.name, next, event);
    },
  };

  return (
    <label className={`field ${field.full ? 'wide-field' : ''}`}>
      <span>{field.label}</span>
      {field.type === 'textarea' ? (
        <textarea {...common} rows={4} maxLength={field.maxLength} />
      ) : field.type === 'select' ? (
        <select {...common}>
          <option value="">{field.placeholder || 'Selecteaza'}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : field.type === 'checkboxes' ? (
        <div className="check-grid">
          {options.map((option) => {
            const checked = Array.isArray(value) && value.includes(option.value);
            return (
              <label key={option.value} className="check-pill">
                <input
                  type="checkbox"
                  checked={checked}
                  value={option.value}
                  onChange={(event) => onChange(field.name, option.value, event)}
                />
                {option.label}
              </label>
            );
          })}
        </div>
      ) : (
        <input
          {...common}
          type={field.type || 'text'}
          min={field.min}
          max={field.max}
          step={field.step}
          maxLength={field.maxLength}
          autoComplete={field.autoComplete}
        />
      )}
      {field.help && <em>{field.help}</em>}
      {error && <small>{error}</small>}
    </label>
  );
}

export function enumOptions(values) {
  return values.map((value) => ({ value, label: enumLabel(value) }));
}
