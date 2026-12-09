
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "../ui/Logo";
import NotificationBell from "../ui/NotificationBell";
import { navLinks, sectionIds } from "../../config/site";
import { useActiveSection } from "../../hooks/useActiveSection";
import { useAuth } from "../../context/AuthContext";

function NavItem({ id, label, active, solid, onClick, mobile = false }) {
  const to = { pathname: "/", hash: `#${id}` };

  if (mobile) {
    return (
      <Link
        to={to}
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className={`flex items-center rounded-xl px-4 py-3 text-base font-medium transition-colors ${
          active
            ? "bg-brand-50 text-brand-800"
            : "text-slate-700 hover:bg-slate-50 hover:text-brand-700"
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={`group relative py-2 text-sm font-medium transition-colors ${
        solid
          ? "text-slate-600 hover:text-brand-700"
          : "text-white/85 hover:text-white"
      } ${active ? (solid ? "!text-brand-700" : "!text-white") : ""}`}
    >
      {label}
      <span
        aria-hidden="true"
        className={`absolute -bottom-0.5 left-0 h-0.5 w-full origin-left rounded bg-accent-500 transition-transform duration-300 ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </Link>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const activeId = useActiveSection(isHome ? sectionIds : []);
  const { user, isAdmin, isEnseignant, isEtudiant, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Transparent sur le hero, blanc dès que l'on défile (et sur les autres pages)
  const solid = scrolled || open || !isHome;
  const closeMenu = () => setOpen(false);

  const authButtons = (mobile) =>
    user ? (
      <>
        {isEtudiant && (
          <Link
            to="/laboratoire"
            onClick={closeMenu}
            className={`btn btn-sm ${mobile ? "btn-outline" : solid ? "btn-outline" : "btn-outline-light"}`}
          >
            <i className="fa-solid fa-flask" aria-hidden="true" />
            Laboratoire
          </Link>
        )}
        {isEtudiant && (
          <Link
            to="/groupes"
            onClick={closeMenu}
            className={`btn btn-sm ${mobile ? "btn-outline" : solid ? "btn-outline" : "btn-outline-light"}`}
          >
            <i className="fa-solid fa-people-group" aria-hidden="true" />
            Groupes
          </Link>
        )}
        {isEnseignant && (
          <Link
            to="/admin/laboratoire"
            onClick={closeMenu}
            className={`btn btn-sm ${mobile ? "btn-outline" : solid ? "btn-outline" : "btn-outline-light"}`}
          >
            <i className="fa-solid fa-flask" aria-hidden="true" />
            Laboratoire
          </Link>
        )}
        {isEnseignant && (
          <Link
            to="/enseignant"
            onClick={closeMenu}
            className={`btn btn-sm ${mobile ? "btn-outline" : solid ? "btn-outline" : "btn-outline-light"}`}
          >
            <i className="fa-solid fa-chalkboard-user" aria-hidden="true" />
            Mes groupes
          </Link>
        )}
        {isAdmin && (
          <Link
            to="/admin"
            onClick={closeMenu}
            className={`btn btn-sm ${mobile ? "btn-outline" : solid ? "btn-outline" : "btn-outline-light"}`}
          >
            <i className="fa-solid fa-gauge" aria-hidden="true" />
            Administration
          </Link>
        )}
        <NotificationBell solid={solid || mobile} />
        <button
          type="button"
          onClick={() => {
            logout();
            closeMenu();
          }}
          className={`btn btn-sm ${mobile ? "btn-primary" : "btn-accent"}`}
        >
          <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
          Déconnexion
        </button>
      </>
    ) : (
      <>
        <Link
          to="/connexion"
          onClick={closeMenu}
          className={`btn btn-sm ${mobile || solid ? "btn-outline" : "btn-outline-light"}`}
        >
          <i className="fa-regular fa-user" aria-hidden="true" />
          Se connecter
        </Link>
        <Link
          to="/inscription"
          onClick={closeMenu}
          className="btn btn-accent btn-sm"
        >
          S'inscrire
        </Link>
      </>
    );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-white/95 shadow-sm shadow-brand-900/5 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Link
          to={{ pathname: "/", hash: "#accueil" }}
          aria-label="LARSI — retour à l'accueil"
          className="rounded-xl"
        >
          <Logo light={!solid} />
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-8 lg:flex"
        >
          {navLinks.map((link) => (
            <NavItem
              key={link.id}
              {...link}
              active={isHome && activeId === link.id}
              solid={solid}
            />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {authButtons(false)}
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          title={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg transition-colors lg:hidden ${
            solid
              ? "text-brand-900 hover:bg-brand-50"
              : "text-white hover:bg-white/10"
          }`}
        >
          <i
            className={`fa-solid ${open ? "fa-xmark" : "fa-bars"}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Menu mobile */}
      <div
        id="mobile-menu"
        className={`overflow-hidden bg-white transition-all duration-300 lg:hidden ${
          open
            ? "visible max-h-[32rem] border-t border-slate-100 opacity-100"
            : "invisible max-h-0 opacity-0"
        }`}
      >
        <nav
          aria-label="Navigation mobile"
          className="container-x flex flex-col gap-1 py-4"
        >
          {navLinks.map((link) => (
            <NavItem
              key={link.id}
              {...link}
              mobile
              active={isHome && activeId === link.id}
              onClick={closeMenu}
            />
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
            {authButtons(true)}
          </div>
        </nav>
      </div>
    </header>
  );
}
