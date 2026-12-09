import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

// Connexion d'un utilisateur -> { success, accessToken, user, message }
export const loginUser = async ({ email, motDePasse }) => {
  try {
    const response = await apiClient.post("/user/login", { email, motDePasse });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de connexion."));
  }
};

// Inscription d'un etudiant -> { success, user, message } (pas de token : l'utilisateur doit ensuite se connecter)
export const signUpEtudiant = async (payload) => {
  try {
    const response = await apiClient.post("/user/signup", payload);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'inscription."));
  }
};

// Creation d'un compte enseignant ou administrateur (reserve aux administrateurs connectes)
export const signUpEnseignantOuAdmin = async ({ nom, prenom, email, motDePasse, role }) => {
  try {
    const response = await apiClient.post("/user/admin/signup", {
      nom,
      prenom,
      email,
      motDePasse,
      role,
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation du compte."));
  }
};

// Liste paginee des utilisateurs, avec filtre optionnel par role (reserve aux administrateurs)
export const getAllUsers = async ({ page = 1, limit = 10, role } = {}) => {
  try {
    const params = { page, limit };
    if (role) params.role = role;
    const response = await apiClient.get("/user/all", { params });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les utilisateurs."));
  }
};

export const getUserById = async (id) => {
  try {
    const response = await apiClient.get(`/user/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Utilisateur introuvable."));
  }
};

export const deleteUser = async (id) => {
  try {
    const response = await apiClient.delete(`/user/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};

export const getMe = async () => {
  try {
    const response = await apiClient.get("/user/me");
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de récupérer votre profil."));
  }
};

export const changePassword = async ({ ancienMotDePasse, nouveauMotDePasse }) => {
  try {
    const response = await apiClient.put("/user/change-password", {
      ancienMotDePasse,
      nouveauMotDePasse,
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Échec du changement de mot de passe."));
  }
};
