export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Fonction pour récupérer le token d'authentification
export const getToken = () => {
  try {
    return localStorage.getItem("token") || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du token:", error);
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  } catch (error) {
    console.error("Erreur lors de la sauvegarde du token:", error);
  }
};

// Fonction pour récupérer les données de l'utilisateur
export const getUser = () => {
  try {
    const userData = localStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des données utilisateur:",
      error,
    );
    return null;
  }
};

export const setUser = (user) => {
  try {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la sauvegarde des donnees utilisateur:",
      error,
    );
  }
};

// Fonction pour déconnecter l'utilisateur et nettoyer le stockage
export const clearToken = () => {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch (error) {
    console.error("Erreur lors du nettoyage du stockage:", error);
  }
};

// Vérifier si l'utilisateur est authentifié
export const isAuthenticated = () => {
  try {
    return !!localStorage.getItem("token");
  } catch (error) {
    console.error(
      "Erreur lors de la vérification de l'authentification:",
      error,
    );
    return false;
  }
};
