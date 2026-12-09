import Reveal from '../ui/Reveal';
import SectionTitle from '../ui/SectionTitle';
import { projects } from '../../data/about';

export default function ResearchProjects() {
  return (
    <div id="projets" className="mt-24 scroll-mt-24">
      <SectionTitle
        title="Projets de recherche en cours"
        description="Quatre programmes qui illustrent la diversité de nos travaux et de nos financements."
      />
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={i * 80} className="h-full">
            <article className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/10">
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-700">
                  <i className={`fa-solid ${p.icon}`} aria-hidden="true" />
                </span>
                <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-800 ring-1 ring-inset ring-accent-200">
                  {p.status}
                </span>
              </div>
              <p className="mt-5 text-sm font-semibold text-accent-700">{p.acronym}</p>
              <h3 className="mt-1 text-xl font-semibold leading-snug text-slate-900">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{p.description}</p>

              <div className="mt-auto pt-6">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    <i className="fa-regular fa-calendar mr-1.5" aria-hidden="true" />
                    {p.period}
                  </span>
                  <span>{p.progress} % réalisé</span>
                </div>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={p.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Avancement du projet ${p.acronym}`}
                >
                  <div className="h-full rounded-full bg-brand-600" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
