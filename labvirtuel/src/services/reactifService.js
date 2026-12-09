import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

export const ETATS_REACTIF = ["SOLIDE", "LIQUIDE", "GAZ", "AQUEUX"];

export const getAllReactifs = async ({ page = 1, limit = 50, etat } = {}) => {
  try {
    const params = { page, limit };
    if (etat) params.etat = etat;
    const response = await apiClient.get("/reactif", { params });
    return response.data; // { success, reactifs, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les reactifs."));
  }
};

export const getReactifById = async (id) => {
  try {
    const response = await apiClient.get(`/reactif/${id}`);
    return response.data.reactif;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Ce reactif est introuvable."));
  }
};

export const createReactif = async ({ nom, formule, etat, couleur }) => {
  try {
    const response = await apiClient.post("/reactif", { nom, formule, etat, couleur });
    return response.data.reactif;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation."));
  }
};

export const updateReactif = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/reactif/${id}`, donnees);
    return response.data.reactif;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification."));
  }
};

export const deleteReactif = async (id) => {
  try {
    const response = await apiClient.delete(`/reactif/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};

export const associerReactionsReactif = async (id, ids) => {
  try {
    const response = await apiClient.patch(`/reactif/${id}/reactions`, { ids });
    return response.data.reactif;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'association."));
  }
};
