export default function CardSkeleton({ variant = 'news' }) {
  if (variant === 'publication') {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6" aria-hidden="true">
        <div className="h-6 w-40 rounded-full bg-slate-100" />
        <div className="mt-5 h-5 w-full rounded bg-slate-100" />
        <div className="mt-2 h-5 w-2/3 rounded bg-slate-100" />
        <div className="mt-5 h-4 w-1/2 rounded bg-slate-100" />
        <div className="mt-4 h-4 w-full rounded bg-slate-100" />
        <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
        <div className="mt-6 h-9 w-36 rounded-xl bg-slate-100" />
      </div>
    );
  }
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white" aria-hidden="true">
      <div className="aspect-[16/10] bg-slate-100" />
      <div className="space-y-3 p-6">
        <div className="h-4 w-28 rounded bg-slate-100" />
        <div className="h-5 w-full rounded bg-slate-100" />
        <div className="h-5 w-3/4 rounded bg-slate-100" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
      </div>
    </div>
  );
}
