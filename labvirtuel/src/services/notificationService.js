import apiClient from "./axiosConfig";
import { getErrorMessage } from "../utils/apiError";

// Récupérer les notifications de l'utilisateur connecté
export const getMesNotifications = async () => {
  try {
    const response = await apiClient.get("/notification");
    return response.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error?.response?.data, "Impossible de récupérer les notifications.")
    );
  }
};

// Marquer une notification comme lue
export const marquerNotificationLue = async (id) => {
  try {
    const response = await apiClient.patch(`/notification/${id}/read`);
    return response.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error?.response?.data, "Impossible de marquer la notification comme lue.")
    );
  }
};

// Marquer toutes les notifications comme lues
export const marquerToutesNotificationsLues = async () => {
  try {
    const response = await apiClient.patch("/notification/read-all");
    return response.data;
  } catch (error) {
    throw new Error(
      getErrorMessage(error?.response?.data, "Impossible de marquer toutes les notifications comme lues.")
    );
  }
};
