/** Champ de formulaire accessible avec message d'erreur. `as` = 'input' | 'textarea'. */
export default function FormField({ label, name, error, as: Tag = 'input', className = '', ...props }) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Tag
        id={id}
        name={name}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        className={`input ${error ? 'input-error' : ''}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-rose-600">
          <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
