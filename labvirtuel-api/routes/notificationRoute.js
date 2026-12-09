const {
  addNotification,
  getNotificationByUserId,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");
const {
  authorizeAccess,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

const router = require("express").Router();

// Envoyer une notification à un utilisateur (Enseignant, Administrateur)
router.post(
  "/",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  addNotification,
);

// Récupérer ses propres notifications (tout utilisateur authentifié)
router.get("/", authorizeAccess, getNotificationByUserId);

// Tout marquer comme lu
router.patch("/read-all", authorizeAccess, markAllAsRead);

// Marquer une notification comme lue
router.patch("/:id/read", authorizeAccess, markAsRead);

module.exports = router;
