import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";
import { fetchAllPages } from "../utils/fetchAllPages";

export const getAllTP = async ({ page = 1, limit = 20 } = {}) => {
  try {
    const response = await apiClient.get("/tp", { params: { page, limit } });
    return response.data; // { success, tps, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les TP."));
  }
};

// Récupère TOUS les TP, en parcourant automatiquement toutes les pages de l'API
// (celle-ci plafonne à 100 résultats par page).
export const getToutesLesTP = async () => {
  return fetchAllPages(async (page, limit) => {
    const res = await getAllTP({ page, limit });
    return { items: res.tps, totalPages: res.pagination.totalPages };
  });
};

export const getTPById = async (id) => {
  try {
    const response = await apiClient.get(`/tp/${id}`);
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Ce TP est introuvable."));
  }
};

export const createTP = async ({ titre, description }) => {
  try {
    const response = await apiClient.post("/tp", { titre, description });
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation du TP."));
  }
};

export const updateTP = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/tp/${id}`, donnees);
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification du TP."));
  }
};

export const deleteTP = async (id) => {
  try {
    const response = await apiClient.delete(`/tp/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression du TP."));
  }
};

export const associerEquipementsTP = async (id, ids) => {
  try {
    const response = await apiClient.patch(`/tp/${id}/equipements`, { ids });
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'association des equipements."));
  }
};

export const associerReactifsTP = async (id, ids) => {
  try {
    const response = await apiClient.patch(`/tp/${id}/reactifs`, { ids });
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'association des reactifs."));
  }
};

export const associerReactionsTP = async (id, ids) => {
  try {
    const response = await apiClient.patch(`/tp/${id}/reactions`, { ids });
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'association des reactions."));
  }
};

export const setEtapesAttenduesTP = async (id, etapes) => {
  try {
    const response = await apiClient.patch(`/tp/${id}/etapes`, { etapes });
    return response.data.tp;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'enregistrement de la procedure."));
  }
};
