import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

/* ---------- Administrateur ---------- */
export const createGroupe = async ({ nom, niveauFormation, semestre, enseignantId }) => {
  try {
    const response = await apiClient.post("/groupe", { nom, niveauFormation, semestre, enseignantId });
    return response.data.groupe;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation du groupe."));
  }
};

export const getAllGroupes = async ({ page = 1, limit = 50 } = {}) => {
  try {
    const response = await apiClient.get("/groupe", { params: { page, limit } });
    return response.data; // { success, groupes, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les groupes."));
  }
};

export const updateGroupe = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/groupe/${id}`, donnees);
    return response.data.groupe;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification."));
  }
};

export const deleteGroupe = async (id) => {
  try {
    const response = await apiClient.delete(`/groupe/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};

export const assignerEnseignantResponsable = async (id, enseignantId) => {
  try {
    const response = await apiClient.patch(`/groupe/${id}/enseignant`, { enseignantId });
    return response.data.groupe;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'assignation."));
  }
};

/* ---------- Commun ---------- */
export const getGroupeById = async (id) => {
  try {
    const response = await apiClient.get(`/groupe/${id}`);
    return response.data.groupe;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Ce groupe est introuvable."));
  }
};

export const getEtudiantsDuGroupe = async (id, { page = 1, limit = 50 } = {}) => {
  try {
    const response = await apiClient.get(`/groupe/${id}/etudiants`, { params: { page, limit } });
    return response.data; // { success, etudiants, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les etudiants."));
  }
};

export const getStatistiquesGroupe = async (id) => {
  try {
    const response = await apiClient.get(`/groupe/${id}/statistiques`);
    return response.data.statistiques;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les statistiques."));
  }
};

export const retirerEtudiant = async (groupeId, etudiantId, motif) => {
  try {
    const response = await apiClient.delete(`/groupe/${groupeId}/etudiants/${etudiantId}`, {
      data: { motif },
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec du retrait de l'etudiant."));
  }
};

export const getGroupesDisponibles = async () => {
  try {
    const response = await apiClient.get('/groupe/disponibles');
    return response.data.groupes;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, 'Impossible de recuperer les groupes.'));
  }
};

/* ---------- Étudiant ---------- */
export const rejoindreGroupe = async (id) => {
  try {
    const response = await apiClient.post(`/groupe/${id}/rejoindre`, {});
    return response.data.groupe;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de rejoindre ce groupe."));
  }
};

export const quitterGroupe = async (id) => {
  try {
    const response = await apiClient.delete(`/groupe/${id}/quitter`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de quitter ce groupe."));
  }
};

/* ---------- Enseignant ---------- */
export const getMesGroupesGeres = async ({ page = 1, limit = 50 } = {}) => {
  try {
    const response = await apiClient.get("/groupe/enseignant/mes-groupes", { params: { page, limit } });
    return response.data; // { success, groupes, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer vos groupes."));
  }
};
