import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

export const getAllEquipements = async () => {
  try {
    const response = await apiClient.get("/equipement");
    return response.data.equipements;
  } catch (error) {
    if (error?.response?.status === 404) return []; // "Aucun équipement trouvé"
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les equipements."));
  }
};

export const getEquipementById = async (id) => {
  try {
    const response = await apiClient.get(`/equipement/${id}`);
    return response.data.equipement;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Cet equipement est introuvable."));
  }
};

export const createEquipement = async ({ nom, type, modele3D }) => {
  try {
    const response = await apiClient.post("/equipement", { nom, type, modele3D });
    return response.data.equipement;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation."));
  }
};

export const updateEquipement = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/equipement/${id}`, donnees);
    return response.data.equipement;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification."));
  }
};

export const deleteEquipement = async (id) => {
  try {
    const response = await apiClient.delete(`/equipement/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};
