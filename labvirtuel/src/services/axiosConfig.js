import axios from "axios";
import { API_URL, getToken, clearToken } from "./config";

const apiClient = axios.create({
  baseURL: API_URL || "http://localhost:3000",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur de requête : ajoute automatiquement le token d'authentification
// à chaque requête sortante si l'utilisateur est connecté.
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Intercepteur de réponse : gère globalement les erreurs HTTP
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      // Session invalide ou expirée : on déconnecte uniquement sur 401.
      // Un 403 signifie que l'utilisateur est bien authentifié mais n'a pas le droit
      // d'accéder à cette ressource (mauvais rôle) : ce n'est pas une raison de le déconnecter.
      if (status === 401) {
        // Nettoyage centralisé du stockage (token + user)
        clearToken();

        // Redirection vers la page de connexion (route réelle de l'app)
        if (window.location.pathname !== "/connexion") {
          window.location.href = "/connexion";
        }
      }

      // Gestion des erreurs serveur (500 et +)
      if (status >= 500) {
        console.error("Erreur serveur:", error);
      }
    } else if (error.request) {
      // La requête a été envoyée mais aucune réponse reçue (timeout, réseau, CORS...)
      console.error("Aucune réponse du serveur:", error.request);
    } else {
      // Erreur lors de la configuration de la requête (mauvaise URL, etc.)
      console.error(
        "Erreur lors de la configuration de la requête:",
        error.message,
      );
    }

    return Promise.reject(error);
  },
);

export default apiClient;
