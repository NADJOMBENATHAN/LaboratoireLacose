const {
  createNotification,
  fetchNotificationByUserId,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require("../services/notificationService");
const { fetchUserById } = require("../services/userService");
const { BadRequest, NotFound } = require("../utils/appError");

// Envoyer une notification (Enseignant, Administrateur)
module.exports.addNotification = async (req, res, next) => {
  try {
    const { contenu, utilisateurId } = req.body;

    if (!contenu || !contenu.trim()) {
      throw new BadRequest("Le contenu de la notification est requis");
    }
    if (!utilisateurId) {
      throw new BadRequest("L'identifiant du destinataire est requis");
    }

    const destinataire = await fetchUserById(utilisateurId);
    if (!destinataire) {
      throw new NotFound("Destinataire introuvable");
    }

    const notification = await createNotification(contenu, utilisateurId);
    res.status(201).json({
      success: true,
      notification: notification,
      message: "Notification envoyée",
    });
  } catch (error) {
    next(error);
  }
};

// Récupérer les notifications de l'utilisateur connecté, les plus récentes en premier
module.exports.getNotificationByUserId = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await fetchNotificationByUserId(userId);
    res.status(200).json({
      success: true,
      notifications: notifications,
      message:
        notifications.length > 0
          ? "Voici les notifications"
          : "Aucune notification pour le moment",
    });
  } catch (error) {
    next(error);
  }
};

// Marquer une notification comme lue
module.exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    await markNotificationAsRead(id, userId);
    res.status(200).json({
      success: true,
      message: "Notification marquée comme lue",
    });
  } catch (error) {
    next(error);
  }
};

// Tout marquer comme lu
module.exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    await markAllNotificationsAsRead(userId);
    res.status(200).json({
      success: true,
      message: "Toutes les notifications ont été marquées comme lues",
    });
  } catch (error) {
    next(error);
  }
};
