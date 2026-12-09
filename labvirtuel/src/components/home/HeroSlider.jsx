import { useCallback, useEffect, useState } from 'react';
import SafeImage from '../ui/SafeImage';
import { slides } from '../../data/slides';
import { lab } from '../../config/site';

const INTERVAL = 6500;

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((i) => setIndex((i + slides.length) % slides.length), []);
  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), []);
  const prev = useCallback(() => setIndex((i) => (i - 1 + slides.length) % slides.length), []);

  // Défilement automatique (se relance à chaque changement de slide)
  useEffect(() => {
    if (paused) return undefined;
    const timer = setTimeout(next, INTERVAL);
    return () => clearTimeout(timer);
  }, [index, paused, next]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  };

  return (
    <section
      id="accueil"
      aria-roledescription="carrousel"
      aria-label="Présentation du laboratoire"
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-brand-950 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      <h1 className="sr-only">
        {lab.acronym} — {lab.name}
      </h1>

      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="diapositive"
            aria-label={`${i + 1} sur ${slides.length}`}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              active ? 'z-10 opacity-100' : 'z-0 opacity-0'
            }`}
          >
            <SafeImage
              src={slide.image}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-out motion-reduce:transition-none ${
                active ? 'scale-100' : 'scale-110'
              }`}
            />
            {/* Overlay pour garantir la lisibilité du texte */}
            <div className="absolute inset-0 bg-brand-950/70" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-transparent to-brand-950/40" />

            <div className="absolute inset-0 flex items-center">
              <div className="container-x pt-16">
                <div className="mx-auto max-w-3xl text-center">
                  <h2
                    className={`font-display text-4xl font-semibold leading-[1.1] text-white transition-all duration-700 delay-300 motion-reduce:transition-none sm:text-5xl lg:text-6xl ${
                      active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  <p
                    className={`mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-200 transition-all duration-700 delay-[450ms] motion-reduce:transition-none ${
                      active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                    }`}
                  >
                    {slide.description}
                  </p>
                  <div
                    className={`mt-9 transition-all duration-700 delay-[600ms] motion-reduce:transition-none ${
                      active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                    }`}
                  >
                    <a href={`#${slide.cta.target}`} tabIndex={active ? 0 : -1} className="btn btn-accent btn-lg">
                      {slide.cta.label}
                      <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Commandes : indicateurs + précédent / suivant */}
      <div className="absolute inset-x-0 bottom-8 z-20">
        <div className="container-x flex items-center justify-between">
          <div className="flex items-center gap-2" role="group" aria-label="Choisir une diapositive">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Aller à la diapositive ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className="group flex h-8 items-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === index ? 'w-10 bg-accent-400' : 'w-4 bg-white/40 group-hover:bg-white/70'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              title="Diapositive précédente"
              aria-label="Diapositive précédente"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-all duration-200 hover:bg-white hover:text-brand-900"
            >
              <i className="fa-solid fa-chevron-left" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              title="Diapositive suivante"
              aria-label="Diapositive suivante"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition-all duration-200 hover:bg-white hover:text-brand-900"
            >
              <i className="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
