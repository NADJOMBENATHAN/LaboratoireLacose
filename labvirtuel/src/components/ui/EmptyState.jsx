export default function EmptyState({ icon = 'fa-inbox', title, description, action }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-2xl text-brand-600">
        <i className={`fa-regular ${icon}`} aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-xl font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
