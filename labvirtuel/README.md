# LARSI — Site web d'un laboratoire de recherche

Site vitrine moderne en **React 18 + Vite + Tailwind CSS 3 + Font Awesome 6**, prêt à être branché sur une API.

## Démarrage

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de production dans /dist
```

> Pour un hébergement statique, configurez la redirection de toutes les URLs vers `index.html`
> (nécessaire pour React Router : `/publications`, `/connexion`, …).

## Structure

```
src/
├─ config/site.js            Infos du labo, navigation, réseaux sociaux (à personnaliser)
├─ data/                     Données fictives (news, publications, slides, projets…)
├─ services/api.js           ★ Seul point d'accès aux données (mock ↔ vraie API)
├─ hooks/                    usePaginatedResource, useActiveSection
├─ context/AuthContext.jsx   Session utilisateur (login / register / logout)
├─ routes/ProtectedRoute.jsx Protège les pages (connexion, rôle admin)
├─ utils/                    format.js (dates FR), validators.js (formulaires)
├─ components/
│  ├─ layout/    Header, Footer, ScrollManager
│  ├─ home/      HeroSlider
│  ├─ sections/  About, ResearchProjects, News, NewsCard, Publications,
│  │             PublicationCard, Contact, AuthForm
│  └─ ui/        Pagination, Reveal, SectionTitle, FormField, EmptyState,
│                ErrorState, CardSkeleton, SafeImage, Logo, ScrollToTop
└─ pages/        HomePage, PublicationsPage, NewsDetailPage, LoginPage,
                 RegisterPage, NotFoundPage, admin/AdminDashboard
```

## Brancher votre API

1. Copiez `.env.example` vers `.env`, puis mettez `VITE_USE_MOCK=false` et `VITE_API_URL=...`.
2. Adaptez les chemins dans `src/services/api.js` si besoin. Contrat attendu :

| Fonction | Requête | Réponse |
|---|---|---|
| `getNews({page, limit})` | `GET /news?page=1&limit=3` | `{ items, total, page, totalPages }` |
| `getNewsBySlug(slug)` | `GET /news/:slug` | objet actualité |
| `getPublications({page, limit})` | `GET /publications?page=1&limit=4` | `{ items, total, page, totalPages }` |
| `sendContactMessage(data)` | `POST /contact` | `200/204` |
| `login` / `register` | `POST /auth/login`, `/auth/register` | `{ token, user: { id, name, email, role } }` |

Champs d'une actualité : `id, slug, title, date (ISO), category, image, imageAlt, excerpt`.
Champs d'une publication : `id, title, authors[], date (ISO), domainId, journal, abstract, url`.
Si les noms de champs de votre API diffèrent, transformez-les dans `api.js` (une seule fonction à modifier).

Les composants `News` et `Publications` gèrent déjà les états **chargement**, **erreur** et **aucun résultat**.

## Extensions prévues

- **Authentification** : `AuthContext` + pages `/connexion` et `/inscription` fonctionnent en mode simulé
  (un e-mail commençant par `admin` obtient le rôle administrateur, ex. `admin@larsi.org` + mot de passe de 6 caractères).
- **Espace admin** : `/admin` est protégé par `ProtectedRoute role="admin"`. Ajoutez une page par module
  (actualités, publications, chercheurs, utilisateurs) dans `src/pages/admin/` puis une route dans `App.jsx`.
- **Images** : les visuels viennent d'Unsplash (`src/data/images.js`). Si une image ne charge pas,
  un repli graphique s'affiche. Remplacez-les par vos propres photos.
