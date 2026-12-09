import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";
import { fetchAllPages } from "../utils/fetchAllPages";

export const SEUIL_REUSSITE = 10; // sur 20, doit rester coherent avec l'API

export const demarrerTentative = async (tpId) => {
  try {
    const response = await apiClient.post("/tentative", { tpId });
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de demarrer cette tentative."));
  }
};

export const getMesTentatives = async ({ page = 1, limit = 50, tpId } = {}) => {
  try {
    const params = { page, limit };
    if (tpId) params.tpId = tpId;
    const response = await apiClient.get("/tentative/mes-tentatives", { params });
    return response.data; // { success, tentatives, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer vos tentatives."));
  }
};

// Récupère TOUTES les tentatives de l'étudiant connecté (toutes pages confondues)
export const getToutesMesTentatives = async () => {
  return fetchAllPages(async (page, limit) => {
    const res = await getMesTentatives({ page, limit });
    return { items: res.tentatives, totalPages: res.pagination.totalPages };
  });
};

// Valider une tentative soumise : elle devient la note officielle de l'étudiant pour ce TP.
// L'étudiant peut aussi ne pas valider et refaire une nouvelle tentative sans rien perdre.
export const validerTentative = async (id) => {
  try {
    const response = await apiClient.patch(`/tentative/${id}/valider`, {});
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la validation de la tentative."));
  }
};

export const getTentativeById = async (id) => {
  try {
    const response = await apiClient.get(`/tentative/${id}`);
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Cette tentative est introuvable."));
  }
};

export const choisirElements = async (id, { equipementIds = [], reactifIds = [] }) => {
  try {
    const response = await apiClient.patch(`/tentative/${id}/elements`, { equipementIds, reactifIds });
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'enregistrement du materiel choisi."));
  }
};

export const soumettreTentative = async (id) => {
  try {
    const response = await apiClient.put(`/tentative/${id}/soumettre`, {});
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la soumission de la tentative."));
  }
};

export const getTentativesByEtudiant = async (etudiantId, { page = 1, limit = 50, tpId } = {}) => {
  try {
    const params = { page, limit };
    if (tpId) params.tpId = tpId;
    const response = await apiClient.get(`/tentative/etudiant/${etudiantId}`, { params });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les tentatives de l'etudiant."));
  }
};

export const getTentativeReference = async (etudiantId, tpId) => {
  try {
    const response = await apiClient.get(`/tentative/etudiant/${etudiantId}/tp/${tpId}/reference`);
    return response.data.reference;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer la reference."));
  }
};

export const getEvolutionTentatives = async (etudiantId, tpId) => {
  try {
    const response = await apiClient.get(`/tentative/etudiant/${etudiantId}/tp/${tpId}/evolution`);
    return response.data.evolution;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer l'evolution."));
  }
};

export const getStatistiquesTP = async (tpId) => {
  try {
    const response = await apiClient.get(`/tentative/tp/${tpId}/statistiques`);
    return response.data.statistiques;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les statistiques."));
  }
};

export const enregistrerResultatSimulation = async (id, { score, essais, volumeMoyen, volumeTheorique, precision }) => {
  try {
    const response = await apiClient.patch(`/tentative/${id}/simulation`, {
      score,
      essais,
      volumeMoyen,
      volumeTheorique,
      precision,
    });
    return response.data.tentative;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'enregistrement des résultats de simulation."));
  }
};
