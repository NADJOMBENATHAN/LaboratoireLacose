import SectionTitle from "../ui/SectionTitle";
import Reveal from "../ui/Reveal";
import { aboutContent, domains } from "../../data/about.js";

const pillars = [
  { icon: "fa-bullseye", title: "Notre mission", text: aboutContent.mission },
  { icon: "fa-binoculars", title: "Notre vision", text: aboutContent.vision },
];

export default function About() {
  return (
    <section id="laboratoire" className="section bg-white">
      <div className="container-x">
        <Reveal className="mx-auto max-w-4xl text-center">
          <SectionTitle
            align="center"
            eyebrow="A propos de nous"
            title={aboutContent.title}
          />
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-slate-600">
            {aboutContent.intro}
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 100} className="h-full">
              <article className="h-full rounded-2xl border border-slate-100 bg-slate-50 p-8 text-center shadow-sm transition-all duration-300 hover:border-brand-200 hover:bg-white hover:shadow-lg hover:shadow-brand-900/5">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-xl text-brand-700">
                  <i className={`fa-solid ${p.icon}`} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-sans text-xl font-semibold text-slate-900">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {p.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mx-auto mt-16 max-w-6xl text-center">
          <h3 className="font-sans text-xl font-semibold text-slate-900">
            Domaines de recherche
          </h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {domains.map((d) => (
              <li
                key={d.id}
                className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm transition-all duration-200 hover:border-brand-200 hover:shadow-md"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <i className={`fa-solid ${d.icon}`} aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-slate-900">
                  {d.title}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {d.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
