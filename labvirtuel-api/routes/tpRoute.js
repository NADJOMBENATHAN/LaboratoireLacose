const {
  createTP,
  getTPById,
  getAllTP,
  updateTP,
  removeTP,
  associerEquipements,
  associerReactifs,
  associerReactions,
  setEtapesAttendues,
} = require("../controllers/tpController");

const {
  authorizeAccess,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

// La gestion du contenu pedagogique (TP, equipements, reactifs, reactions) est ouverte
// aux administrateurs ET aux enseignants.
const authorizeGestionLaboratoire = authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT");

const {
  validateTp,
  validateModifyTp,
  validateAssocierElements,
  validateEtapesAttendues,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Créer un TP (Administrateur)
router.post("/", authorizeAccess, authorizeGestionLaboratoire, validateTp, createTP);

// Lister les TP disponibles (tout utilisateur authentifié)
router.get("/", authorizeAccess, getAllTP);

// Consulter le détail d'un TP (tout utilisateur authentifié)
router.get("/:id", authorizeAccess, validateIdParam("id"), getTPById);

// Modifier un TP (Administrateur)
router.put(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateModifyTp,
  updateTP,
);

// Supprimer un TP (Administrateur)
router.delete(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  removeTP,
);

// Associer des équipements à un TP (Administrateur)
router.patch(
  "/:id/equipements",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateAssocierElements,
  associerEquipements,
);

// Associer des réactifs à un TP (Administrateur)
router.patch(
  "/:id/reactifs",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateAssocierElements,
  associerReactifs,
);

// Associer des réactions de référence à un TP (Administrateur)
router.patch(
  "/:id/reactions",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateAssocierElements,
  associerReactions,
);

// Définir la procédure de référence (étapes attendues, ordonnées) d'un TP (Administrateur)
router.patch(
  "/:id/etapes",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateEtapesAttendues,
  setEtapesAttendues,
);

module.exports = router;
