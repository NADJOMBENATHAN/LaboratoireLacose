import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

export const getAllReactions = async ({ page = 1, limit = 50, typeReaction } = {}) => {
  try {
    const params = { page, limit };
    if (typeReaction) params.typeReaction = typeReaction;
    const response = await apiClient.get("/reaction", { params });
    return response.data; // { success, reactions, pagination, message }
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les reactions."));
  }
};

export const getReactionById = async (id) => {
  try {
    const response = await apiClient.get(`/reaction/${id}`);
    return response.data.reaction;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Cette reaction est introuvable."));
  }
};

export const createReaction = async ({ equation, typeReaction, effetVisuel }) => {
  try {
    const response = await apiClient.post("/reaction", { equation, typeReaction, effetVisuel });
    return response.data.reaction;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la creation."));
  }
};

export const updateReaction = async (id, donnees) => {
  try {
    const response = await apiClient.put(`/reaction/${id}`, donnees);
    return response.data.reaction;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la modification."));
  }
};

export const deleteReaction = async (id) => {
  try {
    const response = await apiClient.delete(`/reaction/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de la suppression."));
  }
};

export const associerReactifsReaction = async (id, ids) => {
  try {
    const response = await apiClient.patch(`/reaction/${id}/reactifs`, { ids });
    return response.data.reaction;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'association."));
  }
};
