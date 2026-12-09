import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

export const ajouterManipulation = async (tentativeId, typeAction) => {
  try {
    const response = await apiClient.post("/manipulation", { tentativeId, typeAction });
    return response.data.manipulation;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Echec de l'enregistrement de l'action."));
  }
};

export const getManipulationsByTentative = async (tentativeId) => {
  try {
    const response = await apiClient.get(`/manipulation/tentative/${tentativeId}`);
    return response.data.manipulations;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "Impossible de recuperer les manipulations."));
  }
};
