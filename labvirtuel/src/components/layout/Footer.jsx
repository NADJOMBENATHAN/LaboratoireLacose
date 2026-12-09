import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';
import { footerLinks, lab, socials } from '../../config/site';

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-slate-300">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">{lab.description}</p>
        </div>

        <nav aria-label="Navigation du pied de page">
          <h2 className="font-sans text-base font-semibold text-white">Navigation</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {footerLinks.map((link) => (
              <li key={link.id}>
                <Link
                  to={{ pathname: '/', hash: `#${link.id}` }}
                  className="inline-block text-slate-400 transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-base font-semibold text-white">Contact</h2>
          <ul className="mt-5 space-y-4 text-sm text-slate-400">
            <li className="flex gap-3">
              <i className="fa-solid fa-location-dot mt-1 w-4 text-accent-400" aria-hidden="true" />
              <span>{lab.address}</span>
            </li>
            <li className="flex gap-3">
              <i className="fa-solid fa-phone mt-1 w-4 text-accent-400" aria-hidden="true" />
              <a href={`tel:${lab.phone.replace(/\s/g, '')}`} className="transition-colors hover:text-white">
                {lab.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <i className="fa-solid fa-envelope mt-1 w-4 text-accent-400" aria-hidden="true" />
              <a href={`mailto:${lab.email}`} className="break-all transition-colors hover:text-white">
                {lab.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-base font-semibold text-white">Suivez-nous</h2>
          <p className="mt-5 text-sm text-slate-400">Retrouvez nos actualités et nos événements sur les réseaux.</p>
          <ul className="mt-5 flex gap-3">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-all duration-200 hover:-translate-y-1 hover:bg-accent-600"
                >
                  <i className={s.icon} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-sm text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {lab.acronym} — {lab.name}. Tous droits réservés.
          </p>
          <ul className="flex gap-6">
            <li>
              <a href="#" className="transition-colors hover:text-white">
                Mentions légales
              </a>
            </li>
            <li>
              <a href="#" className="transition-colors hover:text-white">
                Politique de confidentialité
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
