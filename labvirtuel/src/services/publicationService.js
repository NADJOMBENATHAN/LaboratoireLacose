import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

// Liste paginee des publications/actualites (accès public). type = "publication" | "actualite"
export const getPublications = async ({ page = 1, limit = 10, type } = {}) => {
  try {
    const params = { page, limit };
    if (type) params.type = type;
    const response = await apiClient.get("/publication", { params });
    return response.data; // { success, publications, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les publications."));
  }
};

export const getPublicationById = async (id) => {
  try {
    const response = await apiClient.get(`/publication/${id}`);
    return response.data.publication;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Cette publication est introuvable."));
  }
};

export const createPublication = async ({ titre, contenu, type }) => {
  try {
    const response = await apiClient.post("/publication", { titre, contenu, type });
    return response.data.publication;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation."));
  }
};

export const updatePublication = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/publication/${id}`, donnees);
    return response.data.publication;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification."));
  }
};

export const deletePublication = async (id) => {
  try {
    const response = await apiClient.delete(`/publication/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};
