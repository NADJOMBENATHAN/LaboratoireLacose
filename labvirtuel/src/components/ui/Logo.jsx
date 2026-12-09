import { lab } from '../../config/site';

export default function Logo({ light = false, showName = true }) {
  return (
    <span className="flex items-center gap-3">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl shadow-md transition-colors ${
          light ? 'bg-white text-brand-800' : 'bg-gradient-to-br from-brand-600 to-brand-800 text-white'
        }`}
      >
        <i className="fa-solid fa-atom" aria-hidden="true" />
      </span>
      {showName && (
        <span className="text-left leading-tight">
          <span
            className={`block font-display text-xl font-bold tracking-wide transition-colors ${
              light ? 'text-white' : 'text-brand-900'
            }`}
          >
            {lab.acronym}
          </span>
          <span
            className={`hidden max-w-[16rem] text-xs transition-colors sm:block lg:hidden xl:block ${
              light ? 'text-white/75' : 'text-slate-500'
            }`}
          >
            {lab.name}
          </span>
        </span>
      )}
    </span>
  );
}
