import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ScrollManager from './components/layout/ScrollManager';
import ScrollToTop from './components/ui/ScrollToTop';
import ProtectedRoute from './routes/ProtectedRoute';
import HomePage from './pages/HomePage';
import PublicationsPage from './pages/PublicationsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminActualitesPage from './pages/admin/AdminActualitesPage';
import AdminPublicationsPage from './pages/admin/AdminPublicationsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminLaboratoirePage from './pages/admin/AdminLaboratoirePage';
import AdminTPPage from './pages/admin/AdminTPPage';
import AdminTPEditor from './pages/admin/AdminTPEditor';
import AdminEquipementsPage from './pages/admin/AdminEquipementsPage';
import AdminReactifsPage from './pages/admin/AdminReactifsPage';
import AdminReactionsPage from './pages/admin/AdminReactionsPage';
import AdminGroupesPage from './pages/admin/AdminGroupesPage';

import TPCataloguePage from './pages/laboratoire/TPCataloguePage';
import TentativeWorkspace from './pages/laboratoire/TentativeWorkspace';
import MesTentativesPage from './pages/laboratoire/MesTentativesPage';
import GroupesPage from './pages/laboratoire/GroupesPage';
import LaboVirtuelPage from './pages/laboratoire/LaboVirtuelPage';

import EnseignantDashboard from './pages/enseignant/EnseignantDashboard';
import GroupeDetailPage from './pages/enseignant/GroupeDetailPage';

export default function App() {
  return (
    <AuthProvider>
      <ScrollManager />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            {/* Site public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/publications" element={<PublicationsPage />} />
            <Route path="/actualites/:id" element={<NewsDetailPage />} />

            {/* Authentification */}
            <Route path="/connexion" element={<LoginPage />} />
            <Route path="/inscription" element={<RegisterPage />} />

            {/* Laboratoire virtuel (tout utilisateur connecté : étudiant, enseignant ou administrateur) */}
            <Route
              path="/laboratoire"
              element={
                <ProtectedRoute role="etudiant">
                  <TPCataloguePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laboratoire/simulation"
              element={
                <ProtectedRoute role="etudiant">
                  <LaboVirtuelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laboratoire/simulation/:tentativeId"
              element={
                <ProtectedRoute role="etudiant">
                  <LaboVirtuelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laboratoire/mes-tentatives"
              element={
                <ProtectedRoute role="etudiant">
                  <MesTentativesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laboratoire/tentative/:tentativeId"
              element={
                <ProtectedRoute role="etudiant">
                  <TentativeWorkspace />
                </ProtectedRoute>
              }
            />

            {/* Groupes pédagogiques : un étudiant parcourt les groupes et les rejoint/quitte */}
            <Route
              path="/groupes"
              element={
                <ProtectedRoute role="etudiant">
                  <GroupesPage />
                </ProtectedRoute>
              }
            />

            {/* Espace enseignant */}
            <Route
              path="/enseignant"
              element={
                <ProtectedRoute role="enseignant">
                  <EnseignantDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/enseignant/groupes/:id"
              element={
                <ProtectedRoute role={['enseignant', 'administrateur']}>
                  <GroupeDetailPage />
                </ProtectedRoute>
              }
            />

            {/* Espace administrateur (protege, role = administrateur) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="administrateur">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/actualites"
              element={
                <ProtectedRoute role="administrateur">
                  <AdminActualitesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/publications"
              element={
                <ProtectedRoute role="administrateur">
                  <AdminPublicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/utilisateurs"
              element={
                <ProtectedRoute role="administrateur">
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/laboratoire"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminLaboratoirePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tp"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminTPPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tp/:id"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminTPEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/equipements"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminEquipementsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reactifs"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminReactifsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reactions"
              element={
                <ProtectedRoute role={['administrateur', 'enseignant']}>
                  <AdminReactionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/groupes"
              element={
                <ProtectedRoute role="administrateur">
                  <AdminGroupesPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <ScrollToTop />
    </AuthProvider>
  );
}
