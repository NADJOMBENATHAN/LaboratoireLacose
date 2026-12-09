export default function SectionTitle({ eyebrow, title, description, align = 'center' }) {
  const centered = align === 'center';
  return (
    <div className={`max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
      {eyebrow && (
        <p
          className={`inline-flex items-center gap-2 text-sm font-semibold text-accent-700 ${
            centered ? 'justify-center' : ''
          }`}
        >
          <span className="h-px w-8 bg-accent-600" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-3xl font-semibold leading-tight text-brand-950 sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-slate-600">{description}</p>}
    </div>
  );
}
